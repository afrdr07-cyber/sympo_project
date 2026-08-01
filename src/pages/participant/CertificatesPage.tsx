import { useEffect, useState } from 'react';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { useAuthContext } from '../../lib/AuthProvider';
import { loadCertificatesByUserId } from '../../lib/certificates';
import type { CertificateRecord } from '../../lib/certificates';

export default function CertificatesPage() {
  const { user, loading } = useAuthContext();
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    loadCertificatesByUserId(user.uid)
      .then((items) => setCertificates(items))
      .catch(() => setError('Unable to load certificates'));
  }, [user]);

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center">Loading…</div>;

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Certificates" subtitle="Download your participation and winner certificates." />
      {error ? <p className="text-sm text-rose-600">{error}</p> : null}
      <div className="grid gap-6 md:grid-cols-2">
        {certificates.length === 0 ? (
          <Card className="p-6">No certificates available yet.</Card>
        ) : null}

        {certificates.map((c) => (
          <Card key={c.certificateId} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.participantName}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{c.eventName}</p>
              </div>
              <div>
                {c.storageUrl ? (
                  <a href={c.storageUrl} target="_blank" rel="noreferrer" className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">Download</a>
                ) : (
                  <span className="text-sm text-slate-500">Processing</span>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">Status: {c.status}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
