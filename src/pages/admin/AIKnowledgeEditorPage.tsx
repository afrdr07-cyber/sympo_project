import { useEffect, useState } from 'react';
import AdminLayout from '../../components/AdminLayout';
import SectionTitle from '../../components/ui/section-title';
import Card from '../../components/ui/card';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Textarea from '../../components/ui/textarea';
import { listKnowledge, createKnowledge, updateKnowledge, deleteKnowledge } from '../../lib/ai';
import type { AIKnowledgeEntry } from '../../lib/ai-types';

export default function AIKnowledgeEditorPage() {
  const [kb, setKb] = useState<AIKnowledgeEntry[]>([]);
  const [editing, setEditing] = useState<AIKnowledgeEntry | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('general');

  useEffect(() => {
    listKnowledge().then(setKb);
  }, []);

  const startEdit = (k: AIKnowledgeEntry) => {
    setEditing(k);
    setTitle(k.title);
    setContent(k.content);
    setCategory(k.category ?? 'general');
  };

  const resetForm = () => {
    setEditing(null);
    setTitle('');
    setContent('');
    setCategory('general');
  };

  const save = async () => {
    if (!title || !content) return;
    if (editing?.id) {
      await updateKnowledge(editing.id, { title, content, category });
    } else {
      await createKnowledge({ title, content, category });
    }
    const fresh = await listKnowledge();
    setKb(fresh);
    resetForm();
  };

  const remove = async (id?: string) => {
    if (!id) return;
    await deleteKnowledge(id);
    setKb(await listKnowledge());
  };

  return (
    <AdminLayout>
      <section className="py-8">
        <SectionTitle title="AI Knowledge Base" subtitle="Create and manage knowledge articles used by the assistant" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="p-6">
            <p className="font-semibold">Editor</p>
            <div className="mt-4 space-y-3">
              <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <Input label="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
              <Textarea label="Content" value={content} onChange={(e) => setContent(e.target.value)} />
              <div className="flex gap-2">
                <Button onClick={save}>{editing ? 'Update' : 'Create'}</Button>
                <Button variant="secondary" onClick={resetForm}>Clear</Button>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2 p-6">
            <p className="font-semibold">Articles</p>
            <div className="mt-4 space-y-3">
              {kb.map((k) => (
                <div key={k.id} className="border-b py-3 flex items-start justify-between">
                  <div>
                    <div className="font-semibold">{k.title}</div>
                    <div className="text-sm text-slate-500">{k.category}</div>
                    <div className="text-sm mt-1">{k.content.slice(0, 220)}{k.content.length>220?'...':''}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => startEdit(k)}>Edit</Button>
                    <Button variant="secondary" onClick={() => remove(k.id)}>Delete</Button>
                  </div>
                </div>
              ))}
              {kb.length === 0 ? <div className="text-sm text-slate-500">No articles yet.</div> : null}
            </div>
          </Card>
        </div>
      </section>
    </AdminLayout>
  );
}
