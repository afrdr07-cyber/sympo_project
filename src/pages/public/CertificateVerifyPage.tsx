import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import { loadCertificateById } from '../../lib/certificates';
import type { CertificateRecord } from '../../lib/certificates';

export default function CertificateVerifyPage() {
  const { certificateId } = useParams();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<CertificateRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!certificateId) return;
    setLoading(true);
    loadCertificateById(certificateId)
      .then((r) => {
        if (!r) {
          setError('Certificate not found');
        } else {
          setRecord(r);
        }
      })
      .catch(() => setError('Unable to load certificate'))
      .finally(() => setLoading(false));
  }, [certificateId]);

  return (
    <section className="mx-auto max-w-3xl py-12">
      <SectionTitle title="Certificate verification" subtitle="Verify certificate authenticity using QR codes and verification hashes." />
      <Card className="p-8">
        {loading ? (
          <div>Loading…</div>
        ) : error ? (
          <div className="text-rose-600">{error}</div>
        ) : record ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Certificate ID: <span className="font-mono">{record.certificateId}</span></p>
            <p className="text-lg font-semibold">{record.participantName}</p>
            <p className="text-sm text-slate-500">Event: {record.eventName}</p>
            {record.position ? <p className="text-sm">Position: {record.position}</p> : null}
            <p>Status: <span className={record.status === 'revoked' ? 'text-rose-600' : 'text-emerald-700'}>{record.status}</span></p>
            <div className="mt-4">
              {record.storageUrl ? (
                <a href={record.storageUrl} target="_blank" rel="noreferrer" className="rounded-full bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">Download PDF</a>
              ) : (
                <p className="text-sm text-slate-500">PDF not available.</p>
              )}
            </div>
            <div className="mt-6 text-xs text-slate-500">
              <p>Verification hash: <span className="font-mono break-all">{record.verificationHash}</span></p>
              <p className="mt-2">If the certificate has been revoked, this page will display the revoked status.</p>
            </div>
          </div>
        ) : null}
      </Card>
      <p className="mt-6 text-sm text-slate-600">Return to <Link to="/">home</Link>.</p>
    </section>
  );
}
