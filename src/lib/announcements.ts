import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { AnnouncementRecord } from './types';

const announcementsCollection = collection(db, 'announcements');

export function createAnnouncementId() {
  return `announcement-${Date.now()}`;
}

export async function loadAnnouncements(): Promise<AnnouncementRecord[]> {
  const announcementsQuery = query(announcementsCollection, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(announcementsQuery);
  return snapshot.docs.map((docSnapshot) => ({ ...(docSnapshot.data() as AnnouncementRecord), announcementId: docSnapshot.id }));
}

export async function loadAnnouncementById(announcementId: string): Promise<AnnouncementRecord | null> {
  const snapshot = await getDoc(doc(db, 'announcements', announcementId));
  if (!snapshot.exists()) return null;
  return { ...(snapshot.data() as AnnouncementRecord), announcementId: snapshot.id };
}

export async function saveAnnouncement(announcement: AnnouncementRecord) {
  const announcementDoc = doc(db, 'announcements', announcement.announcementId);
  await setDoc(
    announcementDoc,
    {
      ...announcement,
      createdAt: announcement.createdAt ?? serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true },
  );
}

export async function deleteAnnouncement(announcementId: string) {
  await deleteDoc(doc(db, 'announcements', announcementId));
}
