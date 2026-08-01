import { useEffect, useState } from 'react';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { useAuthContext } from '../../lib/AuthProvider';
import { loadAttendanceHistoryForUser } from '../../lib/attendance';
import type { AttendanceEntry } from '../../lib/types';

export default function ParticipantAttendancePage() {
  const { user, loading } = useAuthContext();
  const [entries, setEntries] = useState<AttendanceEntry[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    setBusy(true);
    loadAttendanceHistoryForUser(user.uid)
      .then((r) => setEntries(r))
      .catch(() => setEntries([]))
      .finally(() => setBusy(false));
  }, [loading, user]);

  if (loading || busy) return <div className="py-12">Loading…</div>;

  return (
    <section className="py-12 mx-auto max-w-4xl space-y-6">
      <SectionTitle title="My attendance" subtitle="Your check-in history and statuses" />
      {entries.length === 0 ? (
        <Card className="p-6">No attendance records found.</Card>
      ) : (
        <div className="space-y-3">
          {entries.map((e, idx) => (
            <Card key={idx} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Event: {e.eventId}</div>
                  <div className="text-sm text-slate-500">Date: {e.eventDate}</div>
                </div>
                <div className={e.status === 'present' ? 'text-emerald-700' : e.status === 'late' ? 'text-amber-600' : 'text-rose-600'}>
                  {e.status}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
