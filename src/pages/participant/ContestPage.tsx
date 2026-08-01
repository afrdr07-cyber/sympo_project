import React, { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { loadContestById, loadProblemsForContest } from '../../lib/contestService';
import { Problem } from '../../lib/contestService';
import CodeEditor from '../../components/CodeEditor';

declare global {
  interface Window {
    loadPyodide?: (opts?: { indexURL?: string }) => Promise<{ runPythonAsync: (code: string) => Promise<unknown> }>;
    pyodide?: { runPythonAsync: (code: string) => Promise<unknown> };
  }
}

const languagesMap = {
  javascript: 'javascript',
  python: 'python',
  cpp: 'cpp',
  java: 'java',
  c: 'c'
};

const ContestPage: React.FC = () => {
  // note: using react-router useParams; adjust if project uses different routing hook
  const params = useParams<{ contestId?: string }>();
  const contestId = params?.contestId;
  const [problems, setProblems] = useState<Problem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [language, setLanguage] = useState<string>('javascript');
  const [code, setCode] = useState<string>('// write your solution here');
  const [output, setOutput] = useState<string>('');
  const [running, setRunning] = useState(false);
  const autosaveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!contestId) return;
    (async () => {
      await loadContestById(contestId);
      setProblems(await loadProblemsForContest(contestId));
    })();
  }, [contestId]);

  useEffect(() => {
    // simple autosave
    if (autosaveTimer.current) window.clearTimeout(autosaveTimer.current);
    autosaveTimer.current = window.setTimeout(()=>{
      // store to localStorage per contest/problem
      if (!contestId || !selectedProblem) return;
      localStorage.setItem(`autosave:${contestId}:${selectedProblem.id}:${language}`, code);
    }, 2000);
  }, [code, language, contestId, selectedProblem]);

  useEffect(()=>{
    // load autosave
    if (!contestId || !selectedProblem) return;
    const saved = localStorage.getItem(`autosave:${contestId}:${selectedProblem.id}:${language}`);
    if (saved) setCode(saved);
  }, [selectedProblem, language, contestId]);

  const runCode = async () => {
    setRunning(true);
    setOutput('');
    try {
      if (language === 'javascript') {
        // sandboxed execution via Function (note: limited security)
        try {
          // execute user code and capture console.log output by wrapping into a function that returns logs
          const logsCaptureWrapper = `(function(){\n  const __logs = [];\n  const console = { log: (...args) => __logs.push(args.map(a=>String(a)).join(' ')) };\n  try {\n    ${code}\n  } catch (err) {\n    throw err;\n  }\n  return __logs.join('\\n');\n})();`;
          try {
            const wrappedFn = new Function(logsCaptureWrapper);
            const res = wrappedFn();
            setOutput(String(res ?? ''));
          } catch (err) {
            setOutput(String(err));
          }
        } catch (err: unknown) {
          setOutput(String(err));
        }
      } else if (language === 'python') {
        // load pyodide dynamically and run (if available)
        if (!window.loadPyodide) {
          setOutput('Python execution not initialized. Attempting to load Pyodide...');
          // load pyodide script from CDN
          await new Promise<void>((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js';
            s.onload = async () => {
              try {
                const pyodide = await window.loadPyodide!({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.23.4/full/' });
                window.pyodide = pyodide;
                resolve();
              } catch (e) { reject(e); }
            };
            s.onerror = (e) => reject(e);
            document.head.appendChild(s);
          });
        }
        const pyodide = window.pyodide;
        if (!pyodide) {
          setOutput('Failed to initialize Pyodide');
        } else {
          try {
            const result = await pyodide.runPythonAsync(code);
            setOutput(String(result));
          } catch (err) {
            setOutput(String(err));
          }
        }
      } else {
        setOutput('Execution for this language is not supported in the browser. Please use Submit to run on judge (server-side).');
      }
    } finally {
      setRunning(false);
    }
  };

  const submitCode = async () => {
    // placeholder: in a real production system, this would POST to judge service which compiles/runs tests.
    alert('Submit action: currently this client only supports local execution for JS/Python. Server-side judge integration is required for full evaluation.');
  };

  return (
    <div className="p-6">
      <div className="flex gap-4">
        <div className="w-1/4 border rounded p-2">
          <h3 className="font-semibold">Problems</h3>
          <ul>
            {problems.map(p => (
              <li key={p.id} className={`p-2 cursor-pointer ${selectedProblem?.id===p.id?'bg-sky-100':''}`} onClick={()=>setSelectedProblem(p)}>
                <div className="font-medium">{p.title}</div>
                <div className="text-sm text-slate-500">{p.difficulty} • {p.marks} pts</div>
              </li>
            ))}
          </ul>
        </div>
        <div className="w-3/4">
          {!selectedProblem ? (
            <div>Select a problem to start</div>
          ) : (
            <>
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">{selectedProblem.title}</h2>
                  <div dangerouslySetInnerHTML={{ __html: selectedProblem.statementHtml }} className="prose max-w-none" />
                </div>
                <div className="w-1/3">
                  <div className="mb-2">Language</div>
                  <select value={language} onChange={(e)=>setLanguage(e.target.value)} className="w-full border rounded px-2 py-1">
                    {Object.keys(languagesMap).map(k=> <option key={k} value={k}>{k}</option>)}
                  </select>
                  <div className="mt-4">
                    <div className="flex gap-2">
                      <button onClick={runCode} disabled={running} className="rounded bg-sky-600 px-3 py-1 text-white">Run</button>
                      <button onClick={submitCode} className="rounded border px-3 py-1">Submit</button>
                    </div>
                    <div className="mt-3">
                      <div className="text-sm font-medium">Output</div>
                      <pre className="bg-slate-100 p-2 rounded max-h-40 overflow-auto">{output}</pre>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <CodeEditor language={language==='cpp'?'cpp':language} value={code} onChange={setCode} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContestPage;