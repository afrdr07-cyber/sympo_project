import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from './firebase';

export async function logAdminAction(adminId: string, action: string, details: Record<string, unknown> = {}) {
  const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  await setDoc(doc(db, 'adminLogs', logId), {
    adminId,
    action,
    details,
    createdAt: serverTimestamp(),
  });
}
