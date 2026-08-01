import { collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { uploadFileToStorage } from './storageService';

export type Contest = {
  id?: string;
  title: string;
  description?: string;
  languages: string[]; // e.g. ['javascript','python','cpp','java','c']
  difficulty?: string;
  marks?: number;
  timeLimitSeconds?: number;
  memoryLimitMB?: number;
  registrationOpen?: boolean;
  published?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
};

export type Problem = {
  id?: string;
  contestId: string;
  title: string;
  statementHtml: string; // rich text
  constraints?: string;
  samples?: { input: string; output: string }[];
  publicTests?: { input: string; output: string }[];
  hiddenTests?: { input: string; output: string }[]; // hidden
  difficulty?: string;
  tags?: string[];
  marks?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
};

const contestsCol = collection(db, 'contests');
const problemsCol = collection(db, 'problems');

export async function createContest(c: Contest) {
  const docRef = await addDoc(contestsCol, { ...c, createdAt: new Date(), updatedAt: new Date() });
  return { id: docRef.id, ...c } as Contest;
}

export async function updateContest(id: string, patch: Partial<Contest>) {
  const d = doc(db, 'contests', id);
  await updateDoc(d, { ...patch, updatedAt: new Date() } as Partial<Contest & { updatedAt: Date }>);
}

export async function loadContests(): Promise<Contest[]> {
  const snap = await getDocs(query(contestsCol, orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Contest) } as Contest));
}

export async function loadContestById(id: string): Promise<Contest | null> {
  const d = doc(db, 'contests', id);
  const snap = await getDoc(d);
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Contest) } as Contest;
}

export async function deleteContest(id: string) {
  await deleteDoc(doc(db, 'contests', id));
}

// Problem operations
export async function createProblem(p: Problem) {
  const docRef = await addDoc(problemsCol, { ...p, createdAt: new Date(), updatedAt: new Date() });
  return { id: docRef.id, ...p } as Problem;
}

export async function updateProblem(id: string, patch: Partial<Problem>) {
  await updateDoc(doc(db, 'problems', id), { ...patch, updatedAt: new Date() } as Partial<Problem & { updatedAt: Date }>);
}

export async function loadProblemsForContest(contestId: string) {
  const q = query(problemsCol, where('contestId', '==', contestId), orderBy('createdAt', 'asc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Problem) } as Problem));
}

export async function loadProblemById(id: string) {
  const snap = await getDoc(doc(db, 'problems', id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Problem) } as Problem;
}

export async function deleteProblem(id: string) {
  await deleteDoc(doc(db, 'problems', id));
}

// Upload helper for any assets related to contests/problems
export async function uploadAsset(path: string, bytes: Uint8Array, contentType = 'application/octet-stream') {
  const result = await uploadFileToStorage({
    path,
    file: bytes,
    contentType,
  });
  return result.downloadUrl;
}
