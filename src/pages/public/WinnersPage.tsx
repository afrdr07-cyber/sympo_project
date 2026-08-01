import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { loadAllWinnerRecords } from '../../lib/winners';
import { loadAllEventsFromFirestore } from '../../lib/events';
import type { EventCard, WinnerRecord, WinnerPlacement } from '../../lib/types';

export default function WinnersPage() {
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState<WinnerRecord[]>([]);
  const [events, setEvents] = useState<Record<string, EventCard>>({});

  useEffect(() => {
    setLoading(true);
    Promise.all([loadAllWinnerRecords(), loadAllEventsFromFirestore()])
      .then(([winnerRecords, eventList]) => {
        setRecords(winnerRecords.filter((r) => r.published));
        const map: Record<string, EventCard> = {};
        eventList.forEach((e) => (map[e.id] = e));
        setEvents(map);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center py-12">Loading winners…</div>;

  if (!records.length) return <section className="mx-auto max-w-4xl py-12"><SectionTitle title="Winners" subtitle="Published winners" /><Card className="p-8">No published winners yet.</Card></section>;

  return (
    <section className="mx-auto max-w-4xl py-12 space-y-6">
      <SectionTitle title="Winners" subtitle="Published winners" />

      {records.map((record) => {
        const event = events[record.eventId];
        return (
          <Card key={record.eventId} className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold">{event?.title ?? record.eventId}</h3>
                <p className="text-sm text-slate-500">{event?.venue ?? event?.location}</p>
              </div>
              <div className="text-sm text-slate-500">Published: {record.published ? 'Yes' : 'No'}</div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(['first', 'second', 'third'] as const).map((pos) => {
                              const placement = record[pos as keyof WinnerRecord] as WinnerPlacement | undefined;
                if (!placement) return <div key={pos} className="rounded-2xl border border-slate-200 p-4">—</div>;
                return (
                  <div key={pos} className="rounded-2xl border border-slate-200 p-4">
                    <div className="font-semibold">{placement.participantName}</div>
                    <div className="text-sm text-slate-500">{placement.position}</div>
                    {placement.certificateId ? (
                      <Link to={`/verify/${placement.certificateId}`} className="mt-2 inline-block text-sm text-sky-600">Verify / Download</Link>
                    ) : (
                      <div className="mt-2 text-sm text-slate-500">Certificate not generated</div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 text-right">
              <Link to={`/winners/${record.eventId}`} className="text-sm font-medium text-sky-600">View details</Link>
            </div>
          </Card>
        );
      })}
    </section>
  );
}
