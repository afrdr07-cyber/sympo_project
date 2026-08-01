import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { EventCard, PlatformSettings, RegistrationRecord } from './types';

const defaultEventCatalog: EventCard[] = [
  {
    id: 'paper-presentation',
    title: 'Paper Presentation',
    category: 'technical',
    startsAt: '12 Aug 2026 10:00 AM',
    location: 'Auditorium A',
    capacity: 80,
    fee: 150,
    status: 'open',
    description: 'Submit your technical research and present to a panel of judges.',
    teamSize: { min: 1, max: 3 },
    registrationOpen: true,
  },
  {
    id: 'reverse-coding',
    title: 'Reverse Coding Challenge',
    category: 'technical',
    startsAt: '13 Aug 2026 11:00 AM',
    location: 'Computer Lab 2',
    capacity: 50,
    fee: 200,
    status: 'open',
    description: 'Solve algorithm puzzles by reading partially reversed problem statements.',
    teamSize: { min: 1, max: 2 },
    registrationOpen: true,
  },
  {
    id: 'technical-quiz',
    title: 'Technical Quiz',
    category: 'technical',
    startsAt: '14 Aug 2026 2:00 PM',
    location: 'Lecture Hall 3',
    capacity: 120,
    fee: 100,
    status: 'open',
    description: 'A fast-paced quiz covering programming, AI, and emerging technologies.',
    teamSize: { min: 1, max: 1 },
    registrationOpen: true,
  },
  {
    id: 'photography',
    title: 'Photography Contest',
    category: 'non-technical',
    startsAt: '12 Aug 2026 1:00 PM',
    location: 'Campus Grounds',
    capacity: 60,
    fee: 100,
    status: 'open',
    description: 'Capture the theme through compelling visual storytelling.',
    teamSize: { min: 1, max: 1 },
    registrationOpen: true,
  },
  {
    id: 'e-sports',
    title: 'E-Sports Tournament',
    category: 'non-technical',
    startsAt: '13 Aug 2026 4:00 PM',
    location: 'Gaming Arena',
    capacity: 40,
    fee: 250,
    status: 'open',
    description: 'Compete in a thrilling team-based e-sports challenge.',
    teamSize: { min: 1, max: 3 },
    registrationOpen: true,
  },
  {
    id: 'memory-challenge',
    title: 'Memory Challenge',
    category: 'non-technical',
    startsAt: '14 Aug 2026 12:00 PM',
    location: 'Activity Zone',
    capacity: 70,
    fee: 80,
    status: 'open',
    description: 'Test your recall with a timed memory and speed rounds.',
    teamSize: { min: 1, max: 1 },
    registrationOpen: true,
  },
];

const settingsDocument = doc(db, 'settings', 'platform');
const registrationCollection = collection(db, 'registrations');
const eventsCollection = collection(db, 'events');

let cachedEvents: EventCard[] | null = null;

export async function loadAllEvents(): Promise<EventCard[]> {
  try {
    const snapshot = await getDocs(query(eventsCollection));
    if (snapshot.empty) {
      // Seed default catalog to Firestore if empty
      for (const event of defaultEventCatalog) {
        await setDoc(doc(db, 'events', event.id), {
          ...event,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      cachedEvents = defaultEventCatalog;
      return defaultEventCatalog;
    }

    const events = snapshot.docs.map((docSnapshot) => ({
      ...(docSnapshot.data() as EventCard),
      id: docSnapshot.id,
    }));
    cachedEvents = events;
    return events;
  } catch {
    return defaultEventCatalog;
  }
}

export function getAllEvents(): EventCard[] {
  return cachedEvents ?? defaultEventCatalog;
}

export async function getEventByIdAsync(eventId: string): Promise<EventCard | undefined> {
  const events = await loadAllEvents();
  return events.find((e) => e.id === eventId);
}

export function getEventById(eventId: string): EventCard | undefined {
  return (cachedEvents ?? defaultEventCatalog).find((event) => event.id === eventId);
}

export function getEventsByCategory(category: EventCard['category']) {
  return (cachedEvents ?? defaultEventCatalog).filter((event) => event.category === category);
}

export function getEventCategories() {
  return Array.from(new Set((cachedEvents ?? defaultEventCatalog).map((event) => event.category)));
}

export function isTeamRequiredForSelection(selectedEventIds: string[]) {
  return selectedEventIds.some((eventId) => (getEventById(eventId)?.teamSize?.max ?? 0) > 1);
}

export function createRegistrationId(userId: string) {
  return `SYM-${userId.slice(0, 6).toUpperCase()}-${Date.now().toString().slice(-5)}`;
}

export async function loadPlatformSettings(): Promise<PlatformSettings> {
  try {
    const snapshot = await getDoc(settingsDocument);
    if (snapshot.exists()) {
      return snapshot.data() as PlatformSettings;
    }
  } catch {
    // fallback
  }

  return {
    maxEventsPerParticipant: 2,
    paymentEnabled: true,
    defaultFee: 0,
    upiId: 'symposium2026@upi',
    paymentInstructions: 'Please pay using UPI and submit your 12-digit UTR transaction reference.',
    eventFeeOverrides: {},
  };
}

export async function savePlatformSettings(settings: PlatformSettings) {
  await setDoc(settingsDocument, settings, { merge: true });
}

export function getEventFee(eventId: string, settings: PlatformSettings) {
  const event = getEventById(eventId);
  if (!event) return settings.defaultFee;
  return settings.eventFeeOverrides?.[eventId] ?? event.fee ?? settings.defaultFee;
}

export function calculateRegistrationAmount(selectedEventIds: string[], settings: PlatformSettings) {
  return selectedEventIds.reduce((sum, eventId) => sum + getEventFee(eventId, settings), 0);
}

export async function loadRegistrationForUser(userId: string): Promise<RegistrationRecord | null> {
  try {
    const snapshot = await getDoc(doc(db, 'registrations', userId));
    if (!snapshot.exists()) {
      return null;
    }
    return snapshot.data() as RegistrationRecord;
  } catch {
    return null;
  }
}

export async function loadRegistrationByRegistrationId(registrationId: string): Promise<RegistrationRecord | null> {
  try {
    const snapshot = await getDocs(query(registrationCollection));
    const docs = snapshot.docs.map((d) => d.data() as RegistrationRecord);
    return docs.find((r) => r.registrationId === registrationId) ?? null;
  } catch {
    return null;
  }
}

export async function saveRegistrationForUser(userId: string, registration: RegistrationRecord) {
  await setDoc(doc(db, 'registrations', userId), registration, { merge: true });
  
  // Sync registration status and registered event IDs to user profile doc
  try {
    const userDocRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userDocRef);
    const existingEvents: string[] = userSnap.exists() ? (userSnap.data().registeredEvents || []) : [];
    const mergedEvents = Array.from(new Set([...existingEvents, ...registration.selectedEventIds]));
    
    await setDoc(userDocRef, {
      registeredEvents: mergedEvents,
      paymentStatus: registration.paymentStatus,
      updatedAt: serverTimestamp(),
    }, { merge: true });

    // Decrement availableSeats on event docs if applicable
    for (const eventId of registration.selectedEventIds) {
      const eventRef = doc(db, 'events', eventId);
      const eventSnap = await getDoc(eventRef);
      if (eventSnap.exists()) {
        const data = eventSnap.data() as EventCard;
        const currentSeats = data.availableSeats ?? data.capacity ?? 100;
        if (currentSeats > 0) {
          await setDoc(eventRef, { availableSeats: currentSeats - 1 }, { merge: true });
        }
      }
    }
  } catch (err) {
    console.warn('Non-fatal error updating user profile/event seat counts:', err);
  }
}

export async function deleteRegistrationForUser(userId: string) {
  await deleteDoc(doc(db, 'registrations', userId));
}

export async function loadAllRegistrations(): Promise<RegistrationRecord[]> {
  try {
    const snapshot = await getDocs(query(registrationCollection));
    return snapshot.docs.map((doc) => doc.data() as RegistrationRecord);
  } catch {
    return [];
  }
}
