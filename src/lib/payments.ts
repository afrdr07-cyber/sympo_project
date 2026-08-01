import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from './firebase';
import { uploadFileToStorage } from './storageService';
import type { PaymentRecord } from './types';

const paymentsCollection = collection(db, 'payments');

export async function uploadPaymentScreenshot(paymentId: string, file: File) {
  const result = await uploadFileToStorage({
    path: `payment-screenshots/${paymentId}/${file.name}`,
    file,
    contentType: file.type || 'image/png',
  });
  return result.downloadUrl;
}

export async function savePayment(payment: PaymentRecord) {
  await setDoc(doc(db, 'payments', payment.paymentId), payment, { merge: true });
}

export async function loadPaymentByRegistrationId(registrationId: string): Promise<PaymentRecord | null> {
  const snapshot = await getDoc(doc(db, 'payments', registrationId));
  if (!snapshot.exists()) return null;
  return snapshot.data() as PaymentRecord;
}

export async function loadPaymentsByUserId(userId: string): Promise<PaymentRecord[]> {
  const paymentsQuery = query(paymentsCollection, where('userId', '==', userId));
  const snapshot = await getDocs(paymentsQuery);
  return snapshot.docs.map((doc) => doc.data() as PaymentRecord);
}

export async function loadAllPayments(): Promise<PaymentRecord[]> {
  const snapshot = await getDocs(query(paymentsCollection));
  return snapshot.docs.map((doc) => doc.data() as PaymentRecord);
}

export async function verifyPayment(paymentId: string) {
  await updateDoc(doc(db, 'payments', paymentId), {
    status: 'verified',
    updatedAt: serverTimestamp(),
  });
}

export async function rejectPayment(paymentId: string, rejectionReason: string) {
  await updateDoc(doc(db, 'payments', paymentId), {
    status: 'rejected',
    rejectionReason,
    updatedAt: serverTimestamp(),
  });
}

export async function findPaymentByTransactionId(transactionId: string): Promise<PaymentRecord | null> {
  const transactionQuery = query(paymentsCollection, where('transactionId', '==', transactionId));
  const snapshot = await getDocs(transactionQuery);
  if (snapshot.empty) return null;
  return snapshot.docs[0].data() as PaymentRecord;
}
