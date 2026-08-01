import React, { useEffect, useState } from 'react';
import { createContest, loadContests, updateContest, deleteContest } from '../../lib/contestService';
import { Contest } from '../../lib/contestService';

const defaultLanguages = ['javascript', 'python', 'cpp', 'java', 'c'];

const ContestManagerPage: React.FC = () => {
  const [contests, setContests] = useState<Contest[]>([]);
  const [editing, setEditing] = useState<Contest | null>(null);

  useEffect(() => {
    (async () => {
      const c = await loadContests();
      setContests(c);
    })();
  }, []);

  const newContest = () => {
    setEditing({ title: '', description: '', languages: defaultLanguages, published: false, registrationOpen: false, marks: 100, timeLimitSeconds: 3600, memoryLimitMB: 256 } as Contest);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.id) {
      await createContest(editing);
    } else {
      await updateContest(editing.id, editing);
    }
    const c = await loadContests();
    setContests(c);
    setEditing(null);
  };

  const remove = async (id?: string) => {
    if (!id) return;
    if (!confirm('Delete contest?')) return;
    await deleteContest(id);
    setContests(await loadContests());
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Contest Management</h2>
        <button onClick={newContest} className="rounded bg-sky-600 px-4 py-2 text-white">Create Contest</button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="font-semibold">Existing Contests</h3>
          <ul>
            {contests.map((c) => (
              <li key={c.id} className="p-2 border rounded mb-2">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">{c.title}</div>
                    <div className="text-sm text-slate-500">{c.difficulty} • {c.languages?.join(', ')}</div>
                  </div>
                  <div className="space-x-2">
                    <button onClick={() => setEditing(c)} className="px-3 py-1 bg-amber-300 rounded">Edit</button>
                    <button onClick={() => remove(c.id)} className="px-3 py-1 bg-rose-300 rounded">Delete</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">Editor</h3>
          {editing ? (
            <div className="space-y-2">
              <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full border px-3 py-2 rounded" placeholder="Title" />
              <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full border px-3 py-2 rounded" placeholder="Description" />
              <div>
                <label className="block">Languages</label>
                <div className="flex gap-2 flex-wrap">
                  {defaultLanguages.map((l) => (
                    <label key={l} className="inline-flex items-center gap-2">
                      <input type="checkbox" checked={editing.languages?.includes(l)} onChange={() => {
                        const next = editing.languages?.includes(l) ? (editing.languages || []).filter(x => x !== l) : [...(editing.languages || []), l];
                        setEditing({ ...editing, languages: next });
                      }} />
                      <span className="capitalize">{l}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input type="number" value={editing.timeLimitSeconds} onChange={(e) => setEditing({ ...editing, timeLimitSeconds: Number(e.target.value) })} className="border px-2 py-1 rounded" />
                <input type="number" value={editing.memoryLimitMB} onChange={(e) => setEditing({ ...editing, memoryLimitMB: Number(e.target.value) })} className="border px-2 py-1 rounded" />
              </div>
              <div className="flex gap-2">
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!editing.registrationOpen} onChange={(e) => setEditing({ ...editing, registrationOpen: e.target.checked })} /> Registration Open</label>
                <label className="inline-flex items-center gap-2"><input type="checkbox" checked={!!editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} /> Published</label>
              </div>
              <div className="flex gap-2">
                <button onClick={save} className="rounded bg-sky-600 px-4 py-2 text-white">Save</button>
                <button onClick={() => setEditing(null)} className="rounded border px-4 py-2">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500">Select a contest to edit or create a new one.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContestManagerPage;