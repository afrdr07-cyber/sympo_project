import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { AttendanceRecord, AttendanceEntry } from './types';

const attendanceCollection = collection(db, 'attendance');

export async function loadAttendanceByEvent(eventId: string): Promise<AttendanceRecord[]> {
  const attendanceQuery = query(attendanceCollection, where('eventId', '==', eventId), orderBy('eventDate', 'desc'));
  const snapshot = await getDocs(attendanceQuery);
  return snapshot.docs.map((docSnapshot) => ({ ...(docSnapshot.data() as AttendanceRecord), attendanceId: docSnapshot.id }));
}

export async function loadAttendanceById(attendanceId: string): Promise<AttendanceRecord | null> {
  const snapshot = await getDoc(doc(db, 'attendance', attendanceId));
  if (!snapshot.exists()) return null;
  return { ...(snapshot.data() as AttendanceRecord), attendanceId: snapshot.id };
}

export async function saveAttendance(record: AttendanceRecord) {
  const attendanceDoc = doc(db, 'attendance', record.attendanceId);
  await setDoc(
    attendanceDoc,
    {
      ...record,
      createdAt: record.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function deleteAttendance(attendanceId: string) {
  await updateDoc(doc(db, 'attendance', attendanceId), {
    archived: true,
    updatedAt: serverTimestamp(),
  } as Partial<AttendanceRecord>);
}

// Helper: add or update a single attendance entry for an event/date
export async function addOrUpdateAttendanceEntry(eventId: string, eventDate: string, entry: AttendanceEntry) {
  const attendanceId = `attendance-${eventId}-${eventDate}`;
  const docRef = doc(db, 'attendance', attendanceId);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) {
    const record: AttendanceRecord = {
      attendanceId,
      eventId,
      eventTitle: '',
      eventDate,
      entries: [entry],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(docRef, record, { merge: true });
    return { status: 'created' as const, record };
  }

  const existing = snapshot.data() as AttendanceRecord;
  const entries = Array.isArray(existing.entries) ? existing.entries.slice() : [];
  const idx = entries.findIndex((e) => e.registrationId === entry.registrationId);
  if (idx >= 0) {
    const current = entries[idx];
    if (current.status === entry.status) {
      // already checked in with same status
      return { status: 'no-change' as const, record: existing };
    }
    entries[idx] = { ...current, ...entry, updatedAt: serverTimestamp() };
  } else {
    entries.push(entry);
  }

  const updated = { ...existing, entries, updatedAt: serverTimestamp() } as AttendanceRecord;
  await setDoc(docRef, updated, { merge: true });
  return { status: 'updated' as const, record: updated };
}

// Load attendance history for a user by scanning recent attendance records (client-side filter)
export async function loadAttendanceHistoryForUser(userId: string): Promise<AttendanceEntry[]> {
  const snapshot = await getDocs(query(attendanceCollection, orderBy('eventDate', 'desc')));
  const results: AttendanceEntry[] = [];
  snapshot.docs.forEach((d) => {
    const data = d.data() as AttendanceRecord;
    if (Array.isArray(data.entries)) {
      data.entries.forEach((entry) => {
        if (entry.userId === userId) results.push({ ...entry, eventId: data.eventId, eventDate: data.eventDate });
      });
    }
  });
  return results;
}
