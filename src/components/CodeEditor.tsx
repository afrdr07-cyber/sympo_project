import React, { useRef, useEffect } from 'react';
import Editor, { OnChange, OnMount } from '@monaco-editor/react';

type Props = {
  language: string;
  value: string;
  onChange: (v: string) => void;
  readOnly?: boolean;
  theme?: 'light' | 'dark' | string;
};

const CodeEditor: React.FC<Props> = ({ language, value, onChange, readOnly, theme = 'vs-dark' }) => {
  type EditorInstance = Parameters<OnMount>[0] | null;
  const editorRef = useRef<EditorInstance>(null);

  const handleEditorDidMount: OnMount = (editor) => {
    editorRef.current = editor;
    editor.getModel()?.updateOptions({ tabSize: 2, insertSpaces: true });
  };

  const handleChange: OnChange = (val) => {
    onChange(val ?? '');
  };

  useEffect(() => {
    // auto save every 10s if needed can be setup externally by parent reading value
    const t = setInterval(() => {
      // nothing internal — parent handles autosave
    }, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{ height: '100%', width: '100%' }}>
      <Editor
        height="60vh"
        defaultLanguage={language}
        language={language}
        value={value}
        onChange={handleChange}
        onMount={handleEditorDidMount}
        theme={theme}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          automaticLayout: true,
          readOnly: !!readOnly,
          lineNumbers: 'on',
          glyphMargin: true,
        }}
      />
    </div>
  );
};

export default CodeEditor;