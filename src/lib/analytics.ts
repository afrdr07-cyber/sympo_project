import { getDocs, collection, query } from 'firebase/firestore';
import { db } from './firebase';
import { loadAllRegistrations } from './registration';
import { loadAllPayments } from './payments';
import { loadAllEventsFromFirestore } from './events';
import { loadAllWinnerRecords } from './winners';
import { loadAttendanceByEvent } from './attendance';

const certificatesCollection = collection(db, 'certificates');
const aiConvCollection = collection(db, 'ai_conversations');

export async function loadDashboardKPIs() {
  const [registrations, payments, events, winners] = await Promise.all([
    loadAllRegistrations(),
    loadAllPayments(),
    loadAllEventsFromFirestore(),
    loadAllWinnerRecords(),
  ]);

  const totalRegistrations = registrations.length;
  const totalParticipants = new Set(registrations.map((r) => r.userId)).size;

  const totalRevenue = payments.reduce((s, p) => s + (p.amount || 0), 0);
  const totalPaymentsPending = payments.filter((p) => p.status === 'pending').length;
  const totalPaymentsVerified = payments.filter((p) => p.status === 'verified').length;

  const totalEvents = events.length;
  const technicalEvents = events.filter((e) => e.category === 'technical').length;
  const nonTechnicalEvents = events.filter((e) => e.category === 'non-technical').length;
  const codingEvents = events.filter((e) => e.category === 'competition').length;
  const quizEvents = events.filter((e) => e.category === 'quiz').length;

  const winnersPublished = winners.filter((w) => w.published).length;

  // certificates count
  const certSnap = await getDocs(query(certificatesCollection));
  const certificatesGenerated = certSnap.size;

  // attendance percentage: aggregate across attendance docs
  // load attendance per event and compute present vs total scanned
  let totalPresent = 0;
  let totalEntries = 0;
  for (const ev of events) {
    const attendanceRecords = await loadAttendanceByEvent(ev.id);
    attendanceRecords.forEach((ar) => {
      const entries = ar.entries ?? [];
      totalEntries += entries.length;
      totalPresent += entries.filter((en) => en.status === 'present').length;
    });
  }

  const attendancePercentage = totalEntries ? Math.round((totalPresent / totalEntries) * 100) : 0;

  // AI usage (conversation count)
  const aiSnap = await getDocs(query(aiConvCollection));
  const aiConversations = aiSnap.size;

  // today's registrations & revenue
  const today = new Date().toISOString().slice(0, 10);
  const todaysRegistrations = registrations.filter((r) => {
      const dt: unknown = (r as unknown as Record<string, unknown>).createdAt ?? null;
    if (!dt) return false;
    let d = '';
    if (dt instanceof Date) d = dt.toISOString().slice(0, 10);
    else if (typeof dt === 'string') d = dt.slice(0, 10);
    return d === today;
  }).length;

  const todaysRevenue = payments.filter((p) => {
      const dt: unknown = (p as unknown as Record<string, unknown>).createdAt ?? null;
    if (!dt) return false;
    let d = '';
    if (dt instanceof Date) d = dt.toISOString().slice(0, 10);
    else if (typeof dt === 'string') d = dt.slice(0, 10);
    return d === today;
  }).reduce((s, p) => s + (p.amount || 0), 0);

  return {
    totalParticipants,
    totalRegistrations,
    totalRevenue,
    totalPaymentsPending,
    totalPaymentsVerified,
    attendancePercentage,
    certificatesGenerated,
    winnersPublished,
    technicalEvents,
    nonTechnicalEvents,
    codingEvents,
    quizEvents,
    aiConversations,
    todaysRegistrations,
    todaysRevenue,
    totalEvents,
  };
}

export async function loadRegistrationTrend(days = 14) {
  const regs = await loadAllRegistrations();
  const now = new Date();
  const dayMap: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    dayMap[d.toISOString().slice(0, 10)] = 0;
  }
  regs.forEach((r) => {
    const dt = (r as unknown as Record<string, unknown>).createdAt ?? null;
    let key = '';
    if (!dt) return;
    if (dt instanceof Date) key = dt.toISOString().slice(0, 10);
    else if (typeof dt === 'string') key = dt.slice(0, 10);
    if (key && dayMap[key] !== undefined) dayMap[key]++;
  });
  return Object.keys(dayMap).map((k) => ({ date: k, registrations: dayMap[k] }));
}

export async function loadRevenueTrend(days = 14) {
  const payments = await loadAllPayments();
  const now = new Date();
  const dayMap: Record<string, number> = {};
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    dayMap[d.toISOString().slice(0, 10)] = 0;
  }
  payments.forEach((p) => {
    const dt = (p as unknown as Record<string, unknown>).createdAt ?? null;
    let key = '';
    if (!dt) return;
    if (dt instanceof Date) key = dt.toISOString().slice(0, 10);
    else if (typeof dt === 'string') key = dt.slice(0, 10);
    if (key && dayMap[key] !== undefined) dayMap[key] += (p.amount || 0);
  });
  return Object.keys(dayMap).map((k) => ({ date: k, revenue: dayMap[k] }));
}

export async function loadEventPopularity() {
  const events = await loadAllEventsFromFirestore();
  const regs = await loadAllRegistrations();
  const map: Record<string, number> = {};
  events.forEach((e) => { map[e.id] = 0; });
  regs.forEach((r) => {
    (r.selectedEventIds || []).forEach((eid) => { if (map[eid] !== undefined) map[eid]++; });
  });
  return events.map((e) => ({ eventId: e.id, title: e.title, registrations: map[e.id] || 0 }));
}

// simple CSV exporter
export function exportCsv(filename: string, header: string[], rows: Array<string[]>) {
  const csv = [header.join(','), ...rows.map((r) => r.map((c) => '"' + String(c ?? '') + '"').join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default {
  loadDashboardKPIs,
  loadRegistrationTrend,
  loadRevenueTrend,
  loadEventPopularity,
  exportCsv,
};
