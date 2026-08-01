import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuthContext } from '../../lib/AuthProvider';
import {
  createQuizAttempt,
  generateAttemptTemplate,
  loadLatestAttemptForUser,
  loadQuestionsForQuiz,
  loadQuizEventById,
  saveQuizAttempt,
  submitQuizAttempt,
} from '../../lib/quizService';
import type { QuizAttempt, QuizEvent, QuizQuestion } from '../../lib/types';
import Button from '../../components/ui/button';
import Badge from '../../components/ui/badge';
import Card from '../../components/ui/card';

function getDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const timestamp = value as { toDate?: () => Date };
  if (typeof value === 'object' && value !== null && typeof timestamp.toDate === 'function') {
    return timestamp.toDate();
  }
  return null;
}

export default function QuizPage() {
  const params = useParams<{ eventId?: string }>();
  const eventId = params?.eventId;
  const { user } = useAuthContext();
  const [quizEvent, setQuizEvent] = useState<QuizEvent | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [attempt, setAttempt] = useState<QuizAttempt | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const autosaveTimer = useRef<number | null>(null);
  const intervalTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!eventId || !user) return;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const event = await loadQuizEventById(eventId);
        if (!event) {
          setError('Quiz event not found.');
          return;
        }
        const questionList = await loadQuestionsForQuiz(eventId);
        const existingAttempt = await loadLatestAttemptForUser(user.uid, eventId);
        let activeAttempt: QuizAttempt | null = null;
        if (existingAttempt && existingAttempt.status === 'in-progress') {
          activeAttempt = existingAttempt;
        } else {
          activeAttempt = await createQuizAttempt(generateAttemptTemplate(user.uid, user.displayName ?? user.email ?? 'Participant', event, questionList));
        }
        const stored = localStorage.getItem(`quiz:${user.uid}:${eventId}`);
        if (stored && activeAttempt?.status === 'in-progress') {
          try {
            const localData = JSON.parse(stored) as { answers: Array<{ questionId: string; response: string }> };
            if (localData?.answers) {
              const updatedAnswers = activeAttempt.answers.map((answer) => {
                const saved = localData.answers.find((item) => item.questionId === answer.questionId);
                return saved ? { ...answer, response: saved.response } : answer;
              });
              activeAttempt = { ...activeAttempt, answers: updatedAnswers };
              await saveQuizAttempt(activeAttempt.id!, { answers: updatedAnswers });
            }
          } catch {
            // ignore stored data parse errors
          }
        }
        setQuizEvent(event);
        setQuestions(questionList);
        setAttempt(activeAttempt);
      } catch {
        setError('Unable to load quiz event.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [eventId, user]);

  useEffect(() => {
    if (!attempt || attempt.status !== 'in-progress') return;
    if (autosaveTimer.current) {
      window.clearTimeout(autosaveTimer.current);
    }
    autosaveTimer.current = window.setTimeout(() => {
      localStorage.setItem(`quiz:${user?.uid}:${eventId}`, JSON.stringify({ answers: attempt.answers }));
      if (attempt.id) {
        saveQuizAttempt(attempt.id, { answers: attempt.answers });
      }
    }, 3000);
    return () => {
      if (autosaveTimer.current) {
        window.clearTimeout(autosaveTimer.current);
      }
    };
  }, [attempt, eventId, user?.uid]);

  const activeQuestion = useMemo(() => {
    if (!attempt || !questions.length) return null;
    const questionId = attempt.questionOrder[currentIndex];
    return questions.find((question) => question.id === questionId) ?? null;
  }, [attempt, questions, currentIndex]);

  const currentResponse = useMemo(() => {
    if (!attempt || !activeQuestion) return '';
    const answer = attempt.answers.find((a) => a.questionId === activeQuestion.id);
    return answer?.response ?? '';
  }, [attempt, activeQuestion]);

  const optionList = useMemo(() => {
    if (!activeQuestion) return [];
    if (attempt?.optionOrder && activeQuestion.id && attempt.optionOrder[activeQuestion.id]) {
      return attempt.optionOrder[activeQuestion.id];
    }
    return activeQuestion.options ?? [];
  }, [activeQuestion, attempt]);

  const handleAnswer = (response: string) => {
    if (!attempt || !activeQuestion) return;
    const answers = attempt.answers.map((answer) => (answer.questionId === activeQuestion.id ? { ...answer, response } : answer));
    setAttempt({ ...attempt, answers });
  };

  const handleFlag = () => {
    if (!attempt || !activeQuestion) return;
    const answers = attempt.answers.map((answer) => (answer.questionId === activeQuestion.id ? { ...answer, flagged: !answer.flagged } : answer));
    setAttempt({ ...attempt, answers });
  };

  const handleSubmit = useCallback(async () => {
    if (!attempt || !quizEvent) return;
    if (!attempt.id) {
      setError('Attempt is not saved yet.');
      return;
    }
    setSubmitting(true);
    setError('');
    setMessage('');
    try {
      const result = await submitQuizAttempt(attempt.id, attempt, quizEvent, questions);
      setAttempt(result as QuizAttempt);
      localStorage.removeItem(`quiz:${user?.uid}:${eventId}`);
      setMessage('Quiz submitted successfully.');
    } catch {
      setError('Unable to submit your quiz.');
    } finally {
      setSubmitting(false);
    }
  }, [attempt, eventId, questions, quizEvent, user?.uid]);

  useEffect(() => {
    if (!attempt || !quizEvent || attempt.status !== 'in-progress') return;
    const startDate = getDate(attempt.startedAt) ?? new Date();
    const updateTimer = () => {
      const elapsed = Math.floor((new Date().getTime() - startDate.getTime()) / 1000);
      const remaining = Math.max(0, (quizEvent.timerSeconds ?? 0) - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0 && quizEvent.autoSubmitOnTimeout) {
        handleSubmit();
      }
    };
    updateTimer();
    intervalTimer.current = window.setInterval(updateTimer, 1000);
    return () => {
      if (intervalTimer.current) {
        window.clearInterval(intervalTimer.current);
      }
    };
  }, [attempt, quizEvent, handleSubmit]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center">Loading quiz…</div>;
  }

  if (error) {
    return <div className="mx-auto max-w-4xl p-6 text-center text-rose-600">{error}</div>;
  }

  if (!quizEvent || !attempt) {
    return <div className="mx-auto max-w-4xl p-6 text-center">Quiz is unavailable.</div>;
  }

  const total = attempt.totalQuestions;
  const progress = total ? ((currentIndex + 1) / total) * 100 : 0;
  const isSubmitted = attempt.status !== 'in-progress';

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="space-y-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold">{quizEvent.title}</h1>
            <p className="text-sm text-slate-500">{quizEvent.description}</p>
          </div>
          <div className="space-y-2 text-right">
            <p className="text-sm text-slate-500">Remaining time</p>
            <p className="text-2xl font-semibold text-slate-900">{new Date(timeLeft * 1000).toISOString().substr(14, 5)}</p>
          </div>
        </div>
        <div className="rounded-full bg-slate-100 h-2 overflow-hidden">
          <div className="h-2 bg-sky-600" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
        <Card className="space-y-6 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">Question {currentIndex + 1} of {total}</p>
              <h2 className="text-xl font-semibold">{activeQuestion?.prompt}</h2>
            </div>
            <Button variant="secondary" onClick={handleFlag}>{activeQuestion && attempt.answers.find((a) => a.questionId === activeQuestion.id)?.flagged ? 'Unflag' : 'Flag'}</Button>
          </div>

          {activeQuestion?.type === 'mcq' || activeQuestion?.type === 'true-false' ? (
            <div className="space-y-3">
              {optionList.map((option) => (
                <label key={option} className="flex cursor-pointer items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 hover:border-sky-400">
                  <input type="radio" name="quiz-option" checked={currentResponse === option} onChange={() => handleAnswer(option)} className="h-4 w-4 text-sky-600" />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700">Your answer</label>
              <textarea value={currentResponse} onChange={(event) => handleAnswer(event.target.value)} className="min-h-[180px] w-full rounded-3xl border border-slate-300 bg-white p-4 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200" />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="secondary" disabled={currentIndex === 0} onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))}>Previous</Button>
            <Button type="button" variant="secondary" disabled={currentIndex === total - 1} onClick={() => setCurrentIndex((index) => Math.min(total - 1, index + 1))}>Next</Button>
            <Button type="button" onClick={handleSubmit} disabled={submitting || isSubmitted}>{isSubmitted ? 'Quiz completed' : 'Submit quiz'}</Button>
          </div>

          {message ? <p className="text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </Card>

        <Card className="space-y-4 p-6">
          <div className="space-y-2">
            <h2 className="text-lg font-semibold">Review</h2>
            <p className="text-sm text-slate-500">Track question progress, answers, and final score.</p>
          </div>
          <div className="grid gap-2">
            {attempt.answers.map((answer, index) => {
              const question = questions.find((item) => item.id === answer.questionId);
              return (
                <button key={answer.questionId} type="button" onClick={() => setCurrentIndex(index)} className={`w-full rounded-3xl border px-4 py-3 text-left transition ${index === currentIndex ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white hover:border-slate-400'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">Q{index + 1} • {question?.type}</p>
                    {answer.flagged ? <Badge variant="warning">Flagged</Badge> : null}
                  </div>
                  <p className="text-sm text-slate-500">Answer: {answer.response || 'Not answered'}</p>
                </button>
              );
            })}
          </div>
          {isSubmitted && (
            <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold">Final Results</p>
              <p>Score: {attempt.score}</p>
              <p>Percentage: {attempt.percentage.toFixed(1)}%</p>
              <p>Status: {attempt.passed ? 'Pass' : 'Fail'}</p>
              {attempt.timeTakenSeconds !== undefined ? <p>Time taken: {attempt.timeTakenSeconds}s</p> : null}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
