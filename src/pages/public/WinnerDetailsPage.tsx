import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { loadWinnerByEvent } from '../../lib/winners';
import { loadEventById } from '../../lib/events';
import type { WinnerRecord, WinnerPlacement } from '../../lib/types';

export default function WinnerDetailsPage() {
  const { eventId } = useParams<{ eventId?: string }>();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<WinnerRecord | null>(null);
  const [eventTitle, setEventTitle] = useState('');

  useEffect(() => {
    if (!eventId) return;
    setLoading(true);
    Promise.all([loadWinnerByEvent(eventId), loadEventById(eventId).catch(() => null)])
      .then(([r, e]) => {
        setRecord(r);
        setEventTitle(e?.title ?? 'Event');
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [eventId]);

  if (loading) return <div className="py-12">Loading…</div>;

  if (!record) return <section className="mx-auto max-w-3xl py-12"><SectionTitle title="Winners" subtitle="Details" /><Card className="p-8">No winners for this event.</Card></section>;

  return (
    <section className="mx-auto max-w-3xl py-12 space-y-6">
      <SectionTitle title={`Winners — ${eventTitle}`} subtitle="Detailed winner placements" />
      <Card className="p-6">
        <div className="grid gap-4">
          {(['first', 'second', 'third'] as const).map((pos) => {
                      const placement = (record as WinnerRecord)[pos as keyof WinnerRecord] as WinnerPlacement | undefined;
            if (!placement) return null;
            return (
              <div key={pos} className="flex items-center justify-between rounded-2xl border p-4">
                <div>
                  <div className="font-semibold">{placement.participantName}</div>
                  <div className="text-sm text-slate-500">Registration: {placement.registrationId ?? 'N/A'}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">{placement.position}</div>
                  {placement.certificateId ? (
                    <Link to={`/verify/${placement.certificateId}`} className="text-sm text-sky-600">Verify</Link>
                  ) : (
                    <div className="text-sm text-slate-500">Certificate not generated</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      <div>
        <Link to="/winners" className="text-sm text-sky-600">Back to winners</Link>
      </div>
    </section>
  );
}
