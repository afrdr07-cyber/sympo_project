import React, { useEffect, useState } from 'react';
import Button from './ui/button';
import Input from './ui/input';
import Textarea from './ui/textarea';
import Card from './ui/card';
import { createTemplateId, uploadTemplateBackground, saveTemplate, loadTemplateById } from '../lib/certificates';
import type { CertificateFieldConfig, CertificateTemplate } from '../lib/certificates';

export default function CertificateEditor({ templateId, onSaved }: { templateId?: string; onSaved?: () => void }) {
  const [title, setTitle] = useState('');
  const [bgFile, setBgFile] = useState<File | null>(null);
  const [bgPreview, setBgPreview] = useState<string | undefined>(undefined);
  const [fieldsJson, setFieldsJson] = useState('[]');
  const [logoUrl, setLogoUrl] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (templateId) {
      loadTemplateById(templateId).then((t) => {
        if (t) {
          setTitle(t.title ?? '');
          setFieldsJson(JSON.stringify(t.fields ?? [], null, 2));
          setLogoUrl(t.logoUrl ?? '');
          setSignatureUrl(t.signatureImageUrl ?? '');
          setBgPreview(t.backgroundUrl ?? undefined);
        }
      });
    }
  }, [templateId]);

  useEffect(() => {
    if (!bgFile) return;
    const url = URL.createObjectURL(bgFile);
    setBgPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [bgFile]);

  const createNewTemplate = async () => {
    setSaving(true);
    try {
      const id = createTemplateId();
      let backgroundUrl;
      if (bgFile) {
        backgroundUrl = await uploadTemplateBackground(id, bgFile);
      }
      const fields = JSON.parse(fieldsJson) as CertificateFieldConfig[];
      const template: CertificateTemplate = { templateId: id, title, backgroundUrl, fields, logoUrl, signatureImageUrl: signatureUrl } as CertificateTemplate;
      await saveTemplate(template);
      setSaving(false);
      onSaved?.();
      alert('Template created');
    } catch (err) {
      setSaving(false);
      console.error(err);
      alert('Unable to save template');
    }
  };

  const updateTemplate = async () => {
    if (!templateId) return;
    setSaving(true);
    try {
      let backgroundUrl = bgPreview;
      if (bgFile) {
        backgroundUrl = await uploadTemplateBackground(templateId, bgFile);
      }
      const fields = JSON.parse(fieldsJson) as CertificateFieldConfig[];
      const template: CertificateTemplate = { templateId, title, backgroundUrl, fields, logoUrl, signatureImageUrl: signatureUrl } as CertificateTemplate;
      await saveTemplate(template);
      setSaving(false);
      onSaved?.();
      alert('Template updated');
    } catch (err) {
      setSaving(false);
      console.error(err);
      alert('Unable to update template');
    }
  };

  return (
    <Card className="space-y-4 p-4">
      <div>
        <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Certificate template</p>
        <h2 className="text-lg font-semibold">{templateId ? 'Edit template' : 'Create new template'}</h2>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Title" value={title} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)} />
        <label className="space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
          <span>Background image</span>
          <input type="file" accept="image/*" onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBgFile(e.target.files?.[0] ?? null)} className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900" />
        </label>
        <Input label="Logo URL" value={logoUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLogoUrl(e.target.value)} />
        <Input label="Signature image URL" value={signatureUrl} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSignatureUrl(e.target.value)} />
      </div>

      <div>
        <p className="text-sm font-medium">Fields (JSON)</p>
        <Textarea value={fieldsJson} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFieldsJson(e.target.value)} />
        <p className="text-xs text-slate-500 mt-2">Example:
          <pre className="mt-2 text-xs bg-slate-50 p-2 rounded">{`[\n  {"key":"participantName","x":560,"y":240,"fontSize":36,"align":"center"},\n  {"key":"eventName","x":560,"y":300,"fontSize":20,"align":"center"}\n]`}</pre>
        </p>
      </div>

      <div className="flex gap-3">
        {templateId ? (
          <Button onClick={updateTemplate} disabled={saving}>{saving ? 'Saving…' : 'Update template'}</Button>
        ) : (
          <Button onClick={createNewTemplate} disabled={saving}>{saving ? 'Creating…' : 'Create template'}</Button>
        )}
        <Button variant="secondary" onClick={() => { setTitle(''); setFieldsJson('[]'); setBgFile(null); setBgPreview(undefined); setLogoUrl(''); setSignatureUrl(''); }}>Reset</Button>
      </div>

      {bgPreview ? (
        <div className="mt-4">
          <p className="text-sm font-medium">Live preview</p>
          <div className="mt-2 rounded border bg-white p-2">
            <img src={bgPreview} alt="background preview" className="w-full h-auto" />
          </div>
        </div>
      ) : null}
    </Card>
  );
}
