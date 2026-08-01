import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import Card from '../../components/ui/card';
import SectionTitle from '../../components/ui/section-title';
import Button from '../../components/ui/button';
import { loadAISettings, listKnowledge } from '../../lib/ai';
import type { AISettings, AIKnowledgeEntry } from '../../lib/ai-types';
import { Link } from 'react-router-dom';

export default function AIDashboardPage() {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [kb, setKb] = useState<AIKnowledgeEntry[]>([]);

  useEffect(() => {
    loadAISettings().then(setSettings);
    listKnowledge().then(setKb);
  }, []);

  if (!settings) return null;

  return (
    <AdminLayout>
      <section className="py-8">
        <SectionTitle title="AI Assistant" subtitle="Manage AI settings, knowledge base and prompts" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6">
            <p className="font-semibold">AI settings</p>
            <div className="mt-4 space-y-3">
              <div>Enabled: {settings.enabled ? 'Yes' : 'No'}</div>
              <div>Provider: {settings.provider}</div>
              <div>System prompt: <div className="text-sm text-slate-500">{settings.systemPrompt}</div></div>
              <div className="flex gap-2 mt-3">
                <Link to="/admin/ai/settings"><Button>Edit settings</Button></Link>
                <Link to="/admin/ai/knowledge"><Button variant="secondary">Manage knowledge</Button></Link>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2 p-6">
            <p className="font-semibold">Quick knowledge preview</p>
            <div className="mt-4 space-y-3">
              {kb.slice(0, 6).map((k) => (
                <div key={k.id} className="border-b py-3">
                  <div className="font-semibold">{k.title}</div>
                  <div className="text-sm text-slate-500">{k.content.slice(0, 160)}{k.content.length > 160 ? '...' : ''}</div>
                </div>
              ))}
              {kb.length === 0 ? <div className="text-sm text-slate-500">No knowledge added yet.</div> : null}
            </div>
          </Card>
        </div>
      </section>
    </AdminLayout>
  );
}
