import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import { loadAllRegistrations } from './registration';
import { loadQuizAttemptsForEvent, loadQuizEventById } from './quizService';
import type { WinnerPlacement, WinnerRecord } from './types';

const winnersCollection = collection(db, 'winners');

export async function loadWinnerByEvent(eventId: string): Promise<WinnerRecord | null> {
  const snapshot = await getDoc(doc(db, 'winners', eventId));
  if (!snapshot.exists()) return null;
  return { eventId: snapshot.id, ...(snapshot.data() as Omit<WinnerRecord, 'eventId'>) };
}

export async function loadAllWinnerRecords(): Promise<WinnerRecord[]> {
  const snapshot = await getDocs(query(winnersCollection, orderBy('generatedAt', 'desc')));
  return snapshot.docs.map((docSnapshot) => ({ eventId: docSnapshot.id, ...(docSnapshot.data() as Omit<WinnerRecord, 'eventId'>) }));
}

export async function saveWinnerRecord(record: WinnerRecord) {
  const winnerDoc = doc(db, 'winners', record.eventId);
  await setDoc(
    winnerDoc,
    {
      ...record,
      published: record.published ?? false,
      generatedAt: record.generatedAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function publishWinnerRecord(eventId: string) {
  await updateDoc(doc(db, 'winners', eventId), {
    published: true,
    generatedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function unpublishWinnerRecord(eventId: string) {
  await updateDoc(doc(db, 'winners', eventId), {
    published: false,
    updatedAt: serverTimestamp(),
  });
}

export interface WinnerCandidate {
  userId: string;
  participantName: string;
  registrationId?: string;
  score?: number;
  source: 'registration' | 'quiz';
  submittedAt?: unknown;
}

export async function loadWinnerCandidatesForEvent(eventId: string): Promise<WinnerCandidate[]> {
  const registrations = await loadAllRegistrations();
  const quizEvent = await loadQuizEventById(eventId);
  const participants = registrations.filter((registration) => registration.selectedEventIds.includes(eventId));

  const candidateMap = new Map<string, WinnerCandidate>();
  participants.forEach((registration) => {
    candidateMap.set(registration.userId, {
      userId: registration.userId,
      participantName: registration.participantName,
      registrationId: registration.registrationId,
      score: undefined,
      source: 'registration',
    });
  });

  if (quizEvent) {
    const attempts = await loadQuizAttemptsForEvent(eventId);
    const bestAttempts = new Map<string, { score: number; attempt: { userName: string; userId: string; submittedAt?: unknown } }>();

    attempts
      .filter((attempt) => attempt.status === 'graded')
      .forEach((attempt) => {
        const current = bestAttempts.get(attempt.userId);
        if (!current || attempt.score > current.score || (attempt.score === current.score && compareTimestamps(attempt.submittedAt, current.attempt.submittedAt) < 0)) {
          bestAttempts.set(attempt.userId, {
            score: attempt.score,
            attempt: {
              userName: attempt.userName,
              userId: attempt.userId,
              submittedAt: attempt.submittedAt,
            },
          });
        }
      });

    bestAttempts.forEach((item, userId) => {
      const existing = candidateMap.get(userId);
      candidateMap.set(userId, {
        userId,
        participantName: existing?.participantName ?? item.attempt.userName,
        registrationId: existing?.registrationId,
        score: item.score,
        source: 'quiz',
        submittedAt: item.attempt.submittedAt,
      });
    });
  }

  const candidates = Array.from(candidateMap.values());
  if (quizEvent) {
    candidates.sort((a, b) => {
      const aScore = a.score ?? 0;
      const bScore = b.score ?? 0;
      if (aScore !== bScore) return bScore - aScore;
      return a.participantName.localeCompare(b.participantName);
    });
  } else {
    candidates.sort((a, b) => a.participantName.localeCompare(b.participantName));
  }

  return candidates;
}

export function buildWinnerPlacements(candidates: WinnerCandidate[]) {
  const placements: Record<'first' | 'second' | 'third', WinnerPlacement | undefined> = {
    first: undefined,
    second: undefined,
    third: undefined,
  };

  if (!candidates.length) {
    return placements;
  }

  placements.first = createPlacement(candidates[0], 'first');
  if (candidates.length > 1) placements.second = createPlacement(candidates[1], 'second');
  if (candidates.length > 2) placements.third = createPlacement(candidates[2], 'third');

  return placements;
}

function createPlacement(candidate: WinnerCandidate, position: 'first' | 'second' | 'third'): WinnerPlacement {
  return {
    userId: candidate.userId,
    participantName: candidate.participantName,
    registrationId: candidate.registrationId,
    position,
    score: candidate.score,
  };
}

function compareTimestamps(a?: unknown, b?: unknown) {
  const aDate = getDate(a)?.getTime() ?? 0;
  const bDate = getDate(b)?.getTime() ?? 0;
  return aDate - bDate;
}

function getDate(value: unknown): Date | null {
  if (!value) return null;
  if (value instanceof Date) return value;
  const asTimestamp = value as { toDate?: () => Date };
  if (typeof asTimestamp === 'object' && asTimestamp !== null && typeof asTimestamp.toDate === 'function') {
    return asTimestamp.toDate();
  }
  return null;
}
