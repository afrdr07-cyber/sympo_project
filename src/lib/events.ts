import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { uploadFileToStorage } from './storageService';
import type { EventCard } from './types';

const eventsCollection = collection(db, 'events');

export async function loadAllEventsFromFirestore(): Promise<EventCard[]> {
  const eventsQuery = query(eventsCollection, orderBy('startsAt', 'asc'));
  const snapshot = await getDocs(eventsQuery);
  return snapshot.docs.map((docSnapshot) => ({
    ...(docSnapshot.data() as EventCard),
    id: docSnapshot.id,
  }));
}

export async function loadEventById(eventId: string): Promise<EventCard | null> {
  const snapshot = await getDoc(doc(db, 'events', eventId));
  if (!snapshot.exists()) {
    return null;
  }
  return { ...(snapshot.data() as EventCard), id: snapshot.id };
}

export function createEventId() {
  return `event-${Date.now()}`;
}

export async function saveEvent(event: EventCard) {
  const eventDoc = doc(db, 'events', event.id);
  await setDoc(
    eventDoc,
    {
      ...event,
      registrationOpen: event.registrationOpen ?? true,
      waitingListEnabled: event.waitingListEnabled ?? false,
      archived: event.archived ?? false,
      createdAt: event.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function deleteEvent(eventId: string) {
  await deleteDoc(doc(db, 'events', eventId));
}

export async function toggleEventStatus(eventId: string, updates: Partial<EventCard>) {
  await updateDoc(doc(db, 'events', eventId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function duplicateEvent(existingEvent: EventCard): Promise<void> {
  const newEvent: EventCard = {
    ...existingEvent,
    id: createEventId(),
    title: `${existingEvent.title} (Copy)`,
    status: 'open',
    archived: false,
    registrationOpen: existingEvent.registrationOpen ?? true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await saveEvent(newEvent);
}

export async function uploadEventImage(eventId: string, file: File) {
  const result = await uploadFileToStorage({
    path: `event-images/${eventId}/${file.name}`,
    file,
    contentType: file.type || 'image/png',
  });
  return result.downloadUrl;
}

export async function loadEventsByCategory(category: string): Promise<EventCard[]> {
  const eventsQuery = query(eventsCollection, where('category', '==', category));
  const snapshot = await getDocs(eventsQuery);
  return snapshot.docs.map((docSnapshot) => ({ ...(docSnapshot.data() as EventCard), id: docSnapshot.id }));
}
