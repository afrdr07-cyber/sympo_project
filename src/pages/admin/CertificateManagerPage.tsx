import React, { useEffect, useState } from 'react';
import Button from '../../components/ui/button';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import CertificateEditor from '../../components/CertificateEditor';
import JSZip from 'jszip';
import type { CertificateTemplate, CertificateRecord } from '../../lib/certificates';
import { loadTemplates, generateAndSaveCertificate, loadCertificatesByUserId, revokeCertificate, regenerateCertificate } from '../../lib/certificates';

export default function CertificateManagerPage() {
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>(undefined);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [singleForm, setSingleForm] = useState({ templateId: '', userId: '', participantName: '', eventName: '', registrationId: '', position: '' });
  const [bulkInput, setBulkInput] = useState('');

  useEffect(() => {
    setLoading(true);
    loadTemplates()
      .then((t) => setTemplates(t))
      .finally(() => setLoading(false));
    // load recent certificates (admin can use search later)
  }, []);

  const refreshCertificatesForUser = async (userId: string) => {
    const items = await loadCertificatesByUserId(userId);
    setCertificates(items);
  };

  const handleCreateOrUpdateTemplateSaved = async () => {
    const t = await loadTemplates();
    setTemplates(t);
    setSelectedTemplateId(undefined);
  };

  const handleGenerateSingle = async () => {
    try {
      if (!singleForm.templateId) {
        alert('Select a template');
        return;
      }
      const record: CertificateRecord = {
        certificateId: '', // will be generated
        templateId: singleForm.templateId,
        userId: singleForm.userId,
        registrationId: singleForm.registrationId || undefined,
        participantName: singleForm.participantName,
        eventName: singleForm.eventName,
        position: singleForm.position || undefined,
        status: 'issued',
      } as CertificateRecord;
      setLoading(true);
      const result = await generateAndSaveCertificate(singleForm.templateId, record);
      alert('Certificate issued: ' + result.certificateId);
      await refreshCertificatesForUser(singleForm.userId);
    } catch (err) {
      console.error(err);
      alert('Unable to generate certificate');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkGenerate = async () => {
    // Bulk input expects JSON lines like {"templateId":"template-...","userId":"uid","participantName":"Name","eventName":"Event","registrationId":"...","position":""}
    const lines = bulkInput.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) {
      alert('Provide one JSON object per line for bulk generation');
      return;
    }
    setLoading(true);
    let success = 0;
    for (const line of lines) {
      try {
        const obj = JSON.parse(line) as unknown as { templateId: string; userId: string; participantName: string; eventName: string; registrationId?: string; position?: string };
        const record = {
          certificateId: '',
          templateId: obj.templateId,
          userId: obj.userId,
          registrationId: obj.registrationId || undefined,
          participantName: obj.participantName,
          eventName: obj.eventName,
          position: obj.position || undefined,
          status: 'issued',
        } as CertificateRecord;
        await generateAndSaveCertificate(obj.templateId, record);
        success++;
      } catch (err) {
        console.error('bulk line failed', line, err);
      }
    }
    setLoading(false);
    alert(`Bulk generation complete. ${success}/${lines.length} succeeded.`);
  };

  const handleRevoke = async (certificateId: string) => {
    if (!confirm('Revoke certificate ' + certificateId + '?')) return;
    await revokeCertificate(certificateId);
    alert('Certificate revoked');
  };

  const handleRegenerate = async (certificateId: string) => {
    if (!confirm('Regenerate certificate PDF for ' + certificateId + '?')) return;
    await regenerateCertificate(certificateId);
    alert('Regenerated');
  };

  const handleDownloadZipForUser = async (userId: string) => {
    const items = await loadCertificatesByUserId(userId);
    if (!items.length) {
      alert('No certificates found for user');
      return;
    }
    const zip = new JSZip();
    const folder = zip.folder(userId) as JSZip;
    let added = 0;
    for (const c of items) {
      if (!c.storageUrl) continue;
      try {
        const res = await fetch(c.storageUrl);
        const blob = await res.blob();
        folder.file(`${c.certificateId}.pdf`, blob);
        added++;
      } catch (err) {
        console.warn('fetch failed for', c.storageUrl, err);
      }
    }
    if (!added) {
      alert('No downloadable PDFs found');
      return;
    }

    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${userId}-certificates.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-10 py-10">
      <SectionTitle title="Certificate manager" subtitle="Upload templates, issue participation and winner certificates, and manage issuance." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Templates</p>
          <div className="mt-4 space-y-2">
            {templates.map((t) => (
              <div key={t.templateId} className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{t.title}</p>
                  <p className="text-xs text-slate-500">{t.templateId}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setSelectedTemplateId(t.templateId)}>Edit</Button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4">
            <Button onClick={() => setSelectedTemplateId(undefined)}>Create new template</Button>
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Issue certificate (single)</p>
          <div className="mt-4 grid gap-2">
            <label className="text-xs">Template</label>
            <select className="rounded border px-3 py-2" value={singleForm.templateId} onChange={(e) => setSingleForm({...singleForm, templateId: e.target.value})}>
              <option value="">Select template</option>
              {templates.map((t) => <option key={t.templateId} value={t.templateId}>{t.title}</option>)}
            </select>
            <input className="rounded border px-3 py-2" placeholder="User ID (uid)" value={singleForm.userId} onChange={(e) => setSingleForm({...singleForm, userId: e.target.value})} />
            <input className="rounded border px-3 py-2" placeholder="Participant name" value={singleForm.participantName} onChange={(e) => setSingleForm({...singleForm, participantName: e.target.value})} />
            <input className="rounded border px-3 py-2" placeholder="Event name" value={singleForm.eventName} onChange={(e) => setSingleForm({...singleForm, eventName: e.target.value})} />
            <input className="rounded border px-3 py-2" placeholder="Registration ID (optional)" value={singleForm.registrationId} onChange={(e) => setSingleForm({...singleForm, registrationId: e.target.value})} />
            <input className="rounded border px-3 py-2" placeholder="Position (e.g., 1st Place)" value={singleForm.position} onChange={(e) => setSingleForm({...singleForm, position: e.target.value})} />
            <div className="flex gap-2">
              <Button onClick={handleGenerateSingle} disabled={loading}>{loading ? 'Issuing…' : 'Issue certificate'}</Button>
              <Button variant="secondary" onClick={() => { setSingleForm({ templateId: '', userId: '', participantName: '', eventName: '', registrationId: '', position: '' }); }}>Clear</Button>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Bulk issuance</p>
          <p className="text-xs text-slate-500">Provide one JSON object per line. Required: templateId,userId,participantName,eventName</p>
          <textarea className="w-full h-40 rounded border p-2 mt-2" value={bulkInput} onChange={(e) => setBulkInput(e.target.value)} />
          <div className="mt-2 flex gap-2">
            <Button onClick={handleBulkGenerate} disabled={loading}>{loading ? 'Processing…' : 'Generate bulk'}</Button>
          </div>
        </Card>
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Template editor</p>
        <div className="mt-4">
          <CertificateEditor templateId={selectedTemplateId} onSaved={handleCreateOrUpdateTemplateSaved} />
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Certificates (search)</p>
        <div className="mt-4 grid gap-2">
          <input placeholder="Enter user ID to load certificates" className="rounded border px-3 py-2" onKeyDown={async (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { await refreshCertificatesForUser(e.currentTarget.value); } }} />
          <div className="mt-4 space-y-4">
            {certificates.map((c) => (
              <Card key={c.certificateId} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{c.participantName} — {c.eventName}</p>
                  <p className="text-xs text-slate-500">{c.certificateId} • {c.status}</p>
                </div>
                <div className="flex gap-2">
                  {c.storageUrl ? <a href={c.storageUrl} target="_blank" rel="noreferrer"><Button variant="secondary">Open PDF</Button></a> : null}
                  <Button variant="ghost" onClick={() => handleRegenerate(c.certificateId)}>Regenerate</Button>
                  <Button variant="secondary" onClick={() => handleRevoke(c.certificateId)}>Revoke</Button>
                </div>
              </Card>
            ))}
          </div>
          <div className="mt-4">
            <Button onClick={async () => { const uid = prompt('Enter user id to download ZIP for'); if (uid) await handleDownloadZipForUser(uid); }}>Download ZIP for user</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
