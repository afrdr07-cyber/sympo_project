import React, { useEffect, useState } from 'react';
import { createProblem, loadProblemsForContest, updateProblem, deleteProblem } from '../../lib/contestService';
import { Problem } from '../../lib/contestService';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const ProblemManagerPage: React.FC<{ contestId?: string }> = ({ contestId }) => {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [editing, setEditing] = useState<Problem | null>(null);

  useEffect(() => {
    if (!contestId) return;
    (async () => {
      setProblems(await loadProblemsForContest(contestId));
    })();
  }, [contestId]);

  const startNew = () => {
    if (!contestId) return;
    setEditing({ contestId, title: '', statementHtml: '', samples: [], publicTests: [], hiddenTests: [], tags: [], marks: 0 } as Problem);
  };

  const save = async () => {
    if (!editing) return;
    if (!editing.id) {
      await createProblem(editing);
    } else {
      await updateProblem(editing.id, editing);
    }
    setProblems(await loadProblemsForContest(editing.contestId));
    setEditing(null);
  };

  const remove = async (id?: string) => {
    if (!id) return;
    if (!confirm('Delete problem?')) return;
    await deleteProblem(id);
    if (editing?.contestId) setProblems(await loadProblemsForContest(editing.contestId));
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Problem Management</h2>
        <button onClick={startNew} disabled={!contestId} className="rounded bg-sky-600 px-4 py-2 text-white">Add Problem</button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <h3 className="font-semibold">Problems</h3>
          <ul>
            {problems.map((p) => (
              <li key={p.id} className="p-2 border rounded mb-2">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-sm text-slate-500">{p.difficulty} • {p.tags?.join(', ')}</div>
                  </div>
                  <div className="space-x-2">
                    <button onClick={() => setEditing(p)} className="px-3 py-1 bg-amber-300 rounded">Edit</button>
                    <button onClick={() => remove(p.id)} className="px-3 py-1 bg-rose-300 rounded">Delete</button>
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
              <label className="block">Statement</label>
              <ReactQuill theme="snow" value={editing.statementHtml} onChange={(v) => setEditing({ ...editing, statementHtml: v })} />

              <label>Samples (one per line: input|||output)</label>
              <textarea value={(editing.samples || []).map(s=>`${s.input}|||${s.output}`).join('\n')} onChange={(e)=>{
                const lines = e.target.value.split('\n').filter(Boolean);
                const samples = lines.map(l=>{const [input,output] = l.split('|||'); return { input: input||'', output: output||'' };});
                setEditing({ ...editing, samples });
              }} className="w-full border px-3 py-2 rounded" />

              <label>Hidden tests (one per line: input|||output)</label>
              <textarea value={(editing.hiddenTests || []).map(s=>`${s.input}|||${s.output}`).join('\n')} onChange={(e)=>{
                const lines = e.target.value.split('\n').filter(Boolean);
                const tests = lines.map(l=>{const [input,output] = l.split('|||'); return { input: input||'', output: output||'' };});
                setEditing({ ...editing, hiddenTests: tests });
              }} className="w-full border px-3 py-2 rounded" />

              <div className="grid grid-cols-2 gap-2">
                <input placeholder="Tags (comma)" value={(editing.tags || []).join(',')} onChange={(e)=> setEditing({ ...editing, tags: e.target.value.split(',').map(s=>s.trim()).filter(Boolean) })} className="border px-2 py-1 rounded" />
                <input placeholder="Marks" type="number" value={editing.marks} onChange={(e)=> setEditing({ ...editing, marks: Number(e.target.value) })} className="border px-2 py-1 rounded" />
              </div>

              <div className="flex gap-2">
                <button onClick={save} className="rounded bg-sky-600 px-4 py-2 text-white">Save</button>
                <button onClick={()=>setEditing(null)} className="rounded border px-4 py-2">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-500">Select a problem to edit or add a new one.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProblemManagerPage;