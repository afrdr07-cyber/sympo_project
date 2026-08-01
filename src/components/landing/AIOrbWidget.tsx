import { useState } from 'react';
import { Bot, Mic, Send, X, Sparkles } from 'lucide-react';
import { soundEngine } from '../../lib/soundEngine';

const quickPrompts = [
  'How do I register for events?',
  'What is the UPI payment verification?',
  'Where can I download my certificate?',
  'Who are the event coordinators?',
];

export default function AIOrbWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Hello! I am your AI Symposium Assistant. Ask me anything about registration, tracks, UPI passes, or certificates!' },
  ]);
  const [isListening, setIsListening] = useState(false);

  const toggleWidget = () => {
    soundEngine.playClick();
    setIsOpen(!isOpen);
  };

  const handleSend = (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim()) return;

    soundEngine.playClick();
    const userMsg = { sender: 'user' as const, text: query };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');

    // Generate AI response
    setTimeout(() => {
      let reply = "I can assist you with that! Select an event from our catalog or head over to the Registration tab to complete your pass.";
      const lower = query.toLowerCase();

      if (lower.includes('register') || lower.includes('registration')) {
        reply = "Registration takes 2 minutes! Choose your track (Technical or Non-Technical), fill in team details, complete the UPI QR payment, and receive your instant QR pass.";
      } else if (lower.includes('upi') || lower.includes('payment') || lower.includes('pass')) {
        reply = "Scan the UPI QR code on the Registration page, enter your 12-digit UTR transaction reference, and your registration badge will be verified instantly!";
      } else if (lower.includes('certificate')) {
        reply = "Certificates are automatically generated upon event completion! You can preview your 3D certificate and download the verified PDF directly from your dashboard.";
      } else if (lower.includes('coordinator') || lower.includes('contact')) {
        reply = "You can reach out to student coordinators at sympo2026@college.edu or use the Contact section at the bottom of the page.";
      }

      setMessages((prev) => [...prev, { sender: 'ai', text: reply }]);
      soundEngine.speak(reply);
    }, 600);
  };

  const handleVoiceListen = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any;
    const SpeechRecognitionClass = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionClass) {
      alert('Speech recognition is not supported in this browser. Please type your message.');
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.lang = 'en-US';
      setIsListening(true);
      soundEngine.playLaserScan();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery(transcript);
        setIsListening(false);
        handleSend(transcript);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Glowing AI Orb Button */}
      {!isOpen && (
        <button
          onClick={toggleWidget}
          onMouseEnter={() => soundEngine.playHover()}
          className="relative group flex items-center justify-center h-14 w-14 rounded-full bg-gradient-to-tr from-sky-500 via-blue-600 to-purple-600 text-white shadow-2xl shadow-sky-500/40 hover:scale-110 transition-transform"
        >
          {/* Animated Energy Rings */}
          <span className="absolute -inset-2 rounded-full bg-sky-400/40 blur-md group-hover:opacity-100 animate-pulse" />
          <Bot size={28} className="relative z-10 animate-bounce" />
          <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-400 border-2 border-slate-900" />
        </button>
      )}

      {/* Floating AI Orb Assistant Modal Window */}
      {isOpen && (
        <div className="relative w-80 sm:w-96 overflow-hidden rounded-[2.5rem] border border-sky-400/40 bg-slate-900/95 backdrop-blur-2xl p-5 text-white shadow-2xl shadow-sky-500/30 animate-fadeIn">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-sky-500 to-purple-500 text-white">
                <Bot size={20} />
              </div>
              <div>
                <h4 className="text-sm font-extrabold flex items-center gap-1.5">
                  AI Symposium Orb
                  <Sparkles size={12} className="text-sky-400 animate-spin" />
                </h4>
                <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Voice Enabled AI Active
                </p>
              </div>
            </div>
            <button
              onClick={toggleWidget}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X size={16} />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="my-4 h-64 overflow-y-auto space-y-3 pr-1 text-xs scrollbar-thin">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'ai' && (
                  <div className="h-6 w-6 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                    <Bot size={14} />
                  </div>
                )}
                <div
                  className={`rounded-2xl p-3 max-w-[80%] leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-sky-500 text-white font-medium'
                      : 'bg-slate-800/90 text-slate-200 border border-white/10'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Prompts */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => handleSend(prompt)}
                className="text-[10px] bg-slate-800 hover:bg-sky-500/20 border border-white/10 text-sky-300 rounded-full px-2.5 py-1 text-left transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="flex items-center gap-2 pt-2 border-t border-white/10">
            <button
              onClick={handleVoiceListen}
              className={`flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                isListening
                  ? 'bg-rose-500 text-white border-rose-400 animate-pulse'
                  : 'bg-slate-800 text-slate-400 hover:text-white border-white/10'
              }`}
              title="Voice Input"
            >
              <Mic size={16} />
            </button>
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask AI assistant..."
              className="flex-1 rounded-xl bg-slate-800 px-3 py-2 text-xs text-white border border-white/10 focus:outline-none focus:border-sky-400"
            />
            <button
              onClick={() => handleSend()}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white hover:bg-sky-600 transition"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
