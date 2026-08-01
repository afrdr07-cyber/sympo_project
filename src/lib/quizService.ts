import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  limit,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  QuizEvent,
  QuizQuestion,
  QuizQuestionType,
  QuizAttempt,
  QuizAnswerRecord,
} from './types';

const quizEventsCollection = collection(db, 'quizEvents');
const quizQuestionsCollection = collection(db, 'quizQuestions');
const quizAttemptsCollection = collection(db, 'quizAttempts');

export async function createQuizEvent(event: QuizEvent) {
  const docRef = await addDoc(quizEventsCollection, {
    ...event,
    registrationOpen: event.registrationOpen ?? true,
    shuffleQuestions: event.shuffleQuestions ?? true,
    shuffleOptions: event.shuffleOptions ?? true,
    autoSubmitOnTimeout: event.autoSubmitOnTimeout ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, ...event } as QuizEvent;
}

export async function updateQuizEvent(eventId: string, patch: Partial<QuizEvent>) {
  await updateDoc(doc(db, 'quizEvents', eventId), {
    ...patch,
    updatedAt: serverTimestamp(),
  } as Partial<QuizEvent>);
}

export async function loadQuizEvents(): Promise<QuizEvent[]> {
  const snapshot = await getDocs(query(quizEventsCollection, orderBy('createdAt', 'desc')));
  return snapshot.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...(docSnapshot.data() as QuizEvent) }));
}

export async function loadQuizEventById(eventId: string): Promise<QuizEvent | null> {
  const snapshot = await getDoc(doc(db, 'quizEvents', eventId));
  if (!snapshot.exists()) {
    return null;
  }
  return { id: snapshot.id, ...(snapshot.data() as QuizEvent) };
}

export async function deleteQuizEvent(eventId: string) {
  const questions = await loadQuestionsForQuiz(eventId);
  const attempts = await loadQuizAttemptsForEvent(eventId);
  await Promise.all(questions.map((question) => deleteDoc(doc(db, 'quizQuestions', question.id!))));
  await Promise.all(attempts.map((attempt) => deleteDoc(doc(db, 'quizAttempts', attempt.id!))));
  await deleteDoc(doc(db, 'quizEvents', eventId));
}

export async function createQuizQuestion(question: QuizQuestion) {
  const docRef = await addDoc(quizQuestionsCollection, {
    ...question,
    aiGenerated: question.aiGenerated ?? false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, ...question } as QuizQuestion;
}

export async function updateQuizQuestion(questionId: string, patch: Partial<QuizQuestion>) {
  await updateDoc(doc(db, 'quizQuestions', questionId), {
    ...patch,
    updatedAt: serverTimestamp(),
  } as Partial<QuizQuestion>);
}

export async function loadQuestionsForQuiz(eventId: string): Promise<QuizQuestion[]> {
  const snapshot = await getDocs(query(quizQuestionsCollection, where('eventId', '==', eventId), orderBy('createdAt', 'asc')));
  return snapshot.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...(docSnapshot.data() as QuizQuestion) }));
}

export async function loadQuizQuestionById(questionId: string): Promise<QuizQuestion | null> {
  const snapshot = await getDoc(doc(db, 'quizQuestions', questionId));
  if (!snapshot.exists()) {
    return null;
  }
  return { id: snapshot.id, ...(snapshot.data() as QuizQuestion) };
}

export async function deleteQuizQuestion(questionId: string) {
  await deleteDoc(doc(db, 'quizQuestions', questionId));
}

export async function loadQuizAttemptsForEvent(eventId: string): Promise<QuizAttempt[]> {
  const snapshot = await getDocs(query(quizAttemptsCollection, where('eventId', '==', eventId), orderBy('createdAt', 'asc')));
  return snapshot.docs.map((docSnapshot) => ({ id: docSnapshot.id, ...(docSnapshot.data() as QuizAttempt) }));
}

export async function loadLatestAttemptForUser(userId: string, eventId: string): Promise<QuizAttempt | null> {
  const snapshot = await getDocs(query(quizAttemptsCollection, where('eventId', '==', eventId), where('userId', '==', userId), orderBy('createdAt', 'desc'), limit(1)));
  const docSnapshot = snapshot.docs[0];
  if (!docSnapshot) {
    return null;
  }
  return { id: docSnapshot.id, ...(docSnapshot.data() as QuizAttempt) };
}

export async function saveQuizAttempt(attemptId: string, patch: Partial<QuizAttempt>) {
  await updateDoc(doc(db, 'quizAttempts', attemptId), {
    ...patch,
    updatedAt: serverTimestamp(),
  } as Partial<QuizAttempt>);
}

export async function createQuizAttempt(attempt: Omit<QuizAttempt, 'id' | 'createdAt' | 'updatedAt'>) {
  const docRef = await addDoc(quizAttemptsCollection, {
    ...attempt,
    createdAt: attempt.startedAt instanceof Date ? attempt.startedAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { id: docRef.id, ...attempt } as QuizAttempt;
}

export async function submitQuizAttempt(attemptId: string, attempt: QuizAttempt, event: QuizEvent, questions: QuizQuestion[]) {
  const evaluation = evaluateAttempt(attempt, event, questions);
  await updateDoc(doc(db, 'quizAttempts', attemptId), {
    ...evaluation,
    status: 'graded',
    submittedAt: serverTimestamp(),
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  } as Partial<QuizAttempt>);
  return evaluation;
}

export function evaluateAttempt(attempt: QuizAttempt, event: QuizEvent, questions: QuizQuestion[]) {
  const questionMap = new Map(questions.map((q) => [q.id, q]));
  let totalScore = 0;
  const answers = attempt.answers.map((answer) => {
    const question = questionMap.get(answer.questionId);
    if (!question) {
      return { ...answer, score: 0, correct: false };
    }
    const normalizedResponse = answer.response.trim().toLowerCase();
    const normalizedAnswer = question.answer.trim().toLowerCase();
    let correct = false;
    if (question.type === 'mcq' || question.type === 'true-false') {
      correct = normalizedResponse === normalizedAnswer;
    } else if (question.type === 'fill-in') {
      correct = normalizedResponse === normalizedAnswer;
    } else {
      correct = normalizedResponse === normalizedAnswer || normalizedResponse.includes(normalizedAnswer);
    }
    const score = correct ? question.marks : event.negativeMark ? -Math.abs(event.negativeMark) : 0;
    totalScore += score;
    return { ...answer, score, correct };
  });

  const maxPossible = questions.reduce((sum, q) => sum + q.marks, 0);
  const percentage = maxPossible > 0 ? Math.max(0, Math.min(100, (totalScore / maxPossible) * 100)) : 0;
  const passed = totalScore >= event.passingMarks;
  const timeTakenSeconds = attempt.startedAt && attempt.completedAt ? calculateTimeTaken(attempt.startedAt, attempt.completedAt) : undefined;

  return {
    ...attempt,
    answers,
    score: totalScore,
    percentage,
    passed,
    timeTakenSeconds,
    status: 'graded' as const,
  };
}

function getDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const asTimestamp = value as { toDate?: () => Date };
  if (typeof value === 'object' && value !== null && typeof asTimestamp.toDate === 'function') {
    return asTimestamp.toDate();
  }
  return null;
}

function calculateTimeTaken(startedAt: unknown, completedAt: unknown) {
  const startedDate = getDate(startedAt);
  const completedDate = getDate(completedAt);
  if (startedDate && completedDate) {
    return Math.max(0, Math.floor((completedDate.getTime() - startedDate.getTime()) / 1000));
  }
  return undefined;
}

export async function exportQuizResultsCsv(eventId: string) {
  const attempts = await loadQuizAttemptsForEvent(eventId);
  const rows = attempts.map((attempt) => {
    const answers = attempt.answers.map((answer) => `${answer.questionId}:${answer.response}`).join('|');
    return {
      userId: attempt.userId,
      userName: attempt.userName,
      score: attempt.score,
      percentage: attempt.percentage,
      passed: attempt.passed,
      status: attempt.status,
      answers,
      submittedAt: attempt.submittedAt ? String(attempt.submittedAt) : '',
    };
  });
  const header = Object.keys(rows[0] ?? {}).join(',');
  const csv = [header, ...rows.map((row) => Object.values(row).map((value) => JSON.stringify(value ?? '')).join(','))].join('\n');
  return csv;
}

export function generateAiQuestions(params: {
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  count: number;
  type: QuizQuestionType;
  eventId: string;
}): QuizQuestion[] {
  return Array.from({ length: params.count }, (_, index) => generateAiQuestion(params.topic, params.difficulty, params.type, index + 1, params.eventId));
}

function generateAiQuestion(topic: string, difficulty: 'easy' | 'medium' | 'hard', type: QuizQuestionType, index: number, eventId: string): QuizQuestion {
  const normalizedTopic = topic.trim() || 'general programming';
  let prompt = '';
  let options: string[] | undefined;
  let answer = '';

  switch (type) {
    case 'mcq': {
      const subjects = [
        `Which statement is correct about ${normalizedTopic}?`,
        `What is the best practice when working with ${normalizedTopic}?`,
        `Which of the following is a valid use case for ${normalizedTopic}?`,
      ];
      prompt = subjects[index % subjects.length];
      options = [`A safe choice`, `A wrong assumption`, `A common error`, `A recommended pattern`];
      answer = options[0];
      if (difficulty === 'hard') {
        options = [`A recommended pattern`, `A common error`, `A misleading option`, `An invalid assumption`];
        answer = options[0];
      }
      break;
    }
    case 'true-false': {
      prompt = `True or False: ${normalizedTopic} can always be safely applied without testing.`;
      options = ['True', 'False'];
      answer = 'False';
      if (difficulty === 'easy') {
        prompt = `True or False: ${normalizedTopic} is part of software development.`;
        answer = 'True';
      }
      break;
    }
    case 'fill-in': {
      prompt = `Complete the sentence: ${normalizedTopic} is often used to ______.`;
      answer = 'solve problems';
      if (difficulty === 'easy') {
        answer = 'solve problems';
      }
      break;
    }
    case 'short-answer': {
      prompt = `Briefly explain the role of ${normalizedTopic} in modern software development.`;
      answer = `It helps teams solve domain-specific challenges with repeatable patterns.`;
      if (difficulty === 'hard') {
        answer = `It provides a structured approach to solve complex engineering problems by applying best practices.`;
      }
      break;
    }
    default: {
      prompt = `Describe a key concept in ${normalizedTopic}.`;
      answer = `A concept explanation.`;
    }
  }

  return {
    eventId,
    prompt,
    type,
    options,
    answer,
    difficulty,
    tags: [normalizedTopic],
    marks: difficulty === 'hard' ? 5 : difficulty === 'medium' ? 3 : 2,
    aiGenerated: true,
  };
}

function randomValue(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h *= 16777619;
  }
  return (h >>> 0) / 4294967295;
}

export function shuffleArray<T>(items: T[], seed = `${Date.now()}`): T[] {
  const array = [...items];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const rnd = randomValue(`${seed}-${i}`);
    const j = Math.floor(rnd * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function generateAttemptTemplate(userId: string, userName: string, event: QuizEvent, questions: QuizQuestion[], startedAt = new Date()): Omit<QuizAttempt, 'id' | 'createdAt' | 'updatedAt'> {
  const selectedQuestions = event.totalQuestions > 0 && event.totalQuestions < questions.length ? questions.slice(0, event.totalQuestions) : [...questions];
  const seed = `${userId}-${event.id}-${Date.now()}`;
  const orderedQuestions = event.shuffleQuestions ? shuffleArray(selectedQuestions, seed) : selectedQuestions;
  const questionOrder = orderedQuestions.map((q) => q.id!).filter(Boolean);
  const optionOrder: Record<string, string[]> = {};
  orderedQuestions.forEach((question) => {
    if (event.shuffleOptions && question.options?.length) {
      optionOrder[question.id!] = shuffleArray(question.options, `${seed}-${question.id}`);
    }
  });
  const answers: QuizAnswerRecord[] = questionOrder.map((questionId) => ({ questionId, response: '', score: 0, correct: false, flagged: false }));

  return {
    eventId: event.id!,
    userId,
    userName,
    questionOrder,
    optionOrder: Object.keys(optionOrder).length ? optionOrder : undefined,
    answers,
    startedAt,
    status: 'in-progress',
    score: 0,
    percentage: 0,
    passed: false,
    totalQuestions: questionOrder.length,
    questionSeed: seed,
  };
}
