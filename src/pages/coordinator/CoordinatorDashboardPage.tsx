import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Button from '../../components/ui/button';
import { useAuthContext } from '../../lib/AuthProvider';
import { loadAllEventsFromFirestore } from '../../lib/events';
import { loadAttendanceByEvent } from '../../lib/attendance';
import type { EventCard, AttendanceRecord } from '../../lib/types';

export default function CoordinatorDashboardPage() {
  const { user } = useAuthContext();
  const [events, setEvents] = useState<EventCard[]>([]);
  const [stats, setStats] = useState<Record<string, { present:number; absent:number; late:number }>>({});

  useEffect(() => {
    loadAllEventsFromFirestore().then(setEvents).catch(() => setEvents([]));
  }, []);

  useEffect(() => {
    if (!user) return;
    const assigned = user.allowedEventIds ?? [];
    assigned.forEach(async (eventId) => {
      const records: AttendanceRecord[] = await loadAttendanceByEvent(eventId);
      const latest = records[0];
      const present = latest ? (latest.entries?.filter((e)=>e.status==='present').length ?? 0) : 0;
      const absent = latest ? (latest.entries?.filter((e)=>e.status==='absent').length ?? 0) : 0;
      const late = latest ? (latest.entries?.filter((e)=>e.status==='late').length ?? 0) : 0;
      setStats((s)=>({ ...s, [eventId]: { present, absent, late } }));
    });
  }, [user]);

  if (!user) return null;

  return (
    <section className="py-10">
      <SectionTitle title="Coordinator dashboard" subtitle="Quick access to your assigned events and scanning tools" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <p className="text-sm text-slate-500">Assigned events</p>
          {(user.allowedEventIds ?? []).length === 0 ? <p className="mt-4">No events assigned.</p> : (
            <div className="mt-4 space-y-3">
              {(user.allowedEventIds ?? []).map((eid) => {
                const ev = events.find((e)=>e.id===eid);
                const st = stats[eid] ?? { present:0, absent:0, late:0 };
                return (
                  <div key={eid} className="flex items-center justify-between border-b py-3">
                    <div>
                      <div className="font-semibold">{ev?.title ?? eid}</div>
                      <div className="text-sm text-slate-500">Present: {st.present} • Late: {st.late} • Absent: {st.absent}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/coordinator/scan/${eid}`} className="text-sm"><Button>Scan</Button></Link>
                      <Link to={`/admin/attendance?event=${eid}`} className="text-sm"><Button variant="secondary">Attendance</Button></Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2 p-6">
          <p className="text-sm text-slate-500">Quick actions</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link to="/coordinator/scan"><Button>Open scanner</Button></Link>
            <Link to="/admin/attendance"><Button variant="secondary">Open attendance manager</Button></Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
