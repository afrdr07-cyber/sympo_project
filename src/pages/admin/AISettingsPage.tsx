import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import { loadAISettings, saveAISettings } from '../../lib/ai';
import type { AISettings } from '../../lib/ai-types';

export default function AISettingsPage() {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [enabled, setEnabled] = useState(true);
  const [systemPrompt, setSystemPrompt] = useState('');
  const [provider, setProvider] = useState('mock');
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    loadAISettings().then((s) => {
      setSettings(s);
      setEnabled(s.enabled);
      setSystemPrompt(s.systemPrompt ?? '');
      setProvider(s.provider ?? 'mock');
      setLogging(!!s.conversationLogging);
    });
  }, []);

  const save = async () => {
    if (!settings) return;
    const updated: AISettings = { ...settings, enabled, systemPrompt, provider, conversationLogging: logging };
    await saveAISettings(updated);
    setSettings(updated);
  };

  if (!settings) return null;

  return (
    <AdminLayout>
      <section className="py-8">
        <SectionTitle title="AI Settings" subtitle="Configure the Symposium Assistant" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <p className="font-semibold">General</p>
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>AI Enabled</div>
                <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
              </div>

              <div>
                <div className="text-sm font-medium">Provider</div>
                <Input value={provider} onChange={(e) => setProvider(e.target.value)} />
              </div>

              <div>
                <div className="text-sm font-medium">Conversation Logging</div>
                <input type="checkbox" checked={logging} onChange={(e) => setLogging(e.target.checked)} />
              </div>

              <div>
                <div className="text-sm font-medium">System Prompt</div>
                <Textarea value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} />
              </div>

              <div className="flex gap-2">
                <Button onClick={save}>Save</Button>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <p className="font-semibold">Notes</p>
            <div className="mt-4 text-sm text-slate-500">The AI assistant is provider-agnostic. Add provider configuration by registering a provider in the code or via extensions. Conversation logs are optional. Ensure privacy settings before enabling logging.</div>
          </Card>
        </div>
      </section>
    </AdminLayout>
  );
}
