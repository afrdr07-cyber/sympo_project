import { useEffect, useState } from 'react';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { useAuthContext } from '../../lib/AuthProvider';
import { loadAllWinnerRecords } from '../../lib/winners';
import type { WinnerPlacement, WinnerPosition } from '../../lib/types';

type MyResult = { eventId: string; position: WinnerPosition | 'participant'; placement?: WinnerPlacement };

export default function ParticipantResultsPage() {
  const { user, loading } = useAuthContext();
  const [records, setRecords] = useState<MyResult[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    setBusy(true);
    loadAllWinnerRecords()
      .then((all) => {
        const mine = all
          .filter((r) => r.published)
          .map((r) => ({ eventId: r.eventId, first: r.first, second: r.second, third: r.third }))
          .filter((r) => [r.first, r.second, r.third].some((p) => p && p.userId === user?.uid))
          .map((r) => {
            const first = r.first as WinnerPlacement | undefined;
            const second = r.second as WinnerPlacement | undefined;
            const third = r.third as WinnerPlacement | undefined;
            let pos: WinnerPosition | 'participant' = 'participant';
            let placement: WinnerPlacement | undefined = undefined;
            if (first && first.userId === user?.uid) {
              pos = 'first';
              placement = first;
            } else if (second && second.userId === user?.uid) {
              pos = 'second';
              placement = second;
            } else if (third && third.userId === user?.uid) {
              pos = 'third';
              placement = third;
            }
            return { eventId: r.eventId, position: pos, placement } as MyResult;
          });
        setRecords(mine);
      })
      .catch(() => {})
      .finally(() => setBusy(false));
  }, [loading, user]);

  if (loading || busy) return <div className="py-12">Loading…</div>;

  return (
    <section className="mx-auto max-w-3xl py-12 space-y-6">
      <SectionTitle title="My Results" subtitle="Published winner placements you are part of" />
      {records.length === 0 ? (
        <Card className="p-6">You are not listed as a winner in any published results yet.</Card>
      ) : (
        <div className="space-y-4">
          {records.map((r) => (
            <Card key={r.eventId} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Event: {r.eventId}</div>
                  <div className="text-sm text-slate-500">Position: {r.position}</div>
                </div>
                <div>
                  {r.placement?.certificateId ? (
                    <a href={`/verify/${r.placement.certificateId}`} className="text-sm text-sky-600">Verify / Download</a>
                  ) : (
                    <div className="text-sm text-slate-500">Certificate not generated</div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
