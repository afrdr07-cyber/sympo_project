import { collection, doc, getDocs, query, serverTimestamp, setDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { NotificationRecord } from './types';

const notificationsCollection = collection(db, 'notifications');

export function createNotificationId() {
  return `notification-${Date.now()}`;
}

export async function loadNotifications(): Promise<NotificationRecord[]> {
  const notificationsQuery = query(notificationsCollection, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(notificationsQuery);
  return snapshot.docs.map((docSnapshot) => ({ ...(docSnapshot.data() as NotificationRecord), notificationId: docSnapshot.id }));
}

export async function saveNotification(notification: NotificationRecord) {
  const notificationDoc = doc(db, 'notifications', notification.notificationId);
  await setDoc(
    notificationDoc,
    {
      ...notification,
      createdAt: notification.createdAt ?? serverTimestamp(),
      sentAt: notification.sentAt ?? null,
    },
    { merge: true },
  );
}

export async function deleteNotification(notificationId: string) {
  await deleteDoc(doc(db, 'notifications', notificationId));
}
