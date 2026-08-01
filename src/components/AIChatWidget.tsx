import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/button';
import Card from './ui/card';
import Input from './ui/input';
import { sendAIMessage, loadAISettings } from '../lib/ai';
import type { AIMessage, AISettings } from '../lib/ai-types';
import { soundEngine } from '../lib/soundEngine';
import { Bot, Sparkles, X, Send } from 'lucide-react';

const HIDE_PATHS = ['/quiz', '/contest', '/evaluation'];

export default function AIChatWidget() {
  const loc = useLocation();
  const [visible, setVisible] = useState(false);
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [messages, setMessages] = useState<AIMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let mounted = true;
    loadAISettings().then((s) => {
      if (mounted) setSettings(s);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!messagesRef.current) return;
    messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  }, [messages, loading]);

  const shouldHide = useMemo(() => {
    const path = loc.pathname;
    return HIDE_PATHS.some((p) => path.startsWith(p));
  }, [loc.pathname]);

  const suggested = useMemo(
    () => [
      'How do I register for events?',
      'What is the UPI payment verification?',
      'How do I download my certificate?',
      'Where is the event venue?',
    ],
    []
  );

  const handleSend = async (text?: string) => {
    const msg = text ?? input;
    if (!msg || !settings?.enabled) return;

    soundEngine.playClick();
    const userMessage: AIMessage = { role: 'user', text: msg, createdAt: new Date() };
    setMessages((m) => [...m, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const reply = await sendAIMessage(msg, {
        provider: settings.provider ?? 'gemini',
        systemPrompt: settings.systemPrompt,
        persist: settings.conversationLogging,
      });
      const assistantMsg: AIMessage = { role: 'assistant', text: reply, createdAt: new Date() };
      setMessages((m) => [...m, assistantMsg]);
      soundEngine.speak(reply);
    } catch {
      const errMsg: AIMessage = {
        role: 'assistant',
        text: 'Sorry, the AI assistant encountered an issue. Please try again.',
        createdAt: new Date(),
      };
      setMessages((m) => [...m, errMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Hide AI completely on contest, quiz, or evaluation routes
  if (shouldHide) return null;
  if (!settings || !settings.enabled) return null;

  return (
    <div className="fixed z-50 bottom-6 right-6">
      <AnimatePresence>
        {visible ? (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            className="w-[340px] md:w-[420px]"
          >
            <Card className="p-0 overflow-hidden border border-sky-400/40 shadow-2xl shadow-sky-500/20 rounded-[2rem] bg-slate-900/95 backdrop-blur-2xl text-white">
              {/* Header */}
              <div className="bg-gradient-to-r from-sky-500/20 via-purple-500/20 to-transparent p-4 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-purple-600 text-white">
                    <Bot size={20} />
                  </div>
                  <div>
                    <div className="font-extrabold text-sm flex items-center gap-1.5">
                      Symposium AI Assistant
                      <Sparkles size={12} className="text-sky-400 animate-spin" />
                    </div>
                    <div className="text-[10px] text-emerald-400 font-mono">Real-Time Data Engine Active</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    soundEngine.playClick();
                    setVisible(false);
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Message List */}
              <div ref={messagesRef} className="max-h-72 overflow-y-auto px-4 py-3 space-y-3 text-xs">
                {messages.length === 0 ? (
                  <div className="text-center py-6 text-slate-400">
                    Ask any question regarding event rules, UPI verification, certificates, or schedules.
                  </div>
                ) : null}
                {messages.map((m, i) => (
                  <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {m.role === 'assistant' && (
                      <div className="h-6 w-6 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                        <Bot size={14} />
                      </div>
                    )}
                    <div
                      className={`rounded-2xl p-3 max-w-[80%] leading-relaxed ${
                        m.role === 'user'
                          ? 'bg-sky-500 text-white font-medium'
                          : 'bg-slate-800/90 text-slate-200 border border-white/10'
                      }`}
                    >
                      <div style={{ whiteSpace: 'pre-wrap' }}>{m.text}</div>
                    </div>
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-2 justify-start">
                    <div className="h-6 w-6 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                      <Bot size={14} />
                    </div>
                    <div className="rounded-2xl p-3 bg-slate-800/90 text-slate-400 font-mono animate-pulse">
                      AI is generating response...
                    </div>
                  </div>
                )}
              </div>

              {/* Input & Suggested Prompts */}
              <div className="p-3 border-t border-white/10 bg-slate-950/80 space-y-2">
                <div className="flex flex-wrap gap-1">
                  {suggested.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSend(s)}
                      className="text-[10px] bg-slate-800 hover:bg-sky-500/20 border border-white/10 text-sky-300 rounded-full px-2.5 py-1 text-left transition"
                    >
                      {s}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask AI assistant..."
                    className="flex-1 text-xs bg-slate-900 border-white/10 text-white"
                  />
                  <Button onClick={() => handleSend()} className="px-3 bg-sky-500 hover:bg-sky-600">
                    <Send size={16} />
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            onClick={() => {
              soundEngine.playClick();
              setVisible(true);
            }}
            onMouseEnter={() => soundEngine.playHover()}
            className="relative flex items-center justify-center h-14 w-14 rounded-full bg-gradient-to-tr from-sky-500 via-blue-600 to-purple-600 text-white shadow-2xl shadow-sky-500/40 hover:scale-110 transition-transform"
          >
            <span className="absolute -inset-1 rounded-full bg-sky-400/40 blur-md animate-pulse" />
            <Bot size={28} className="relative z-10 animate-bounce" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
