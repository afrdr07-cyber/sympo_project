import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { AISettings, AIKnowledgeEntry, AIConversation } from './ai-types';
import { loadAllEvents } from './registration';

const KB_COLLECTION = 'ai_kb';
const CONV_COLLECTION = 'ai_conversations';

// Fetch settings
export async function loadAISettings(): Promise<AISettings> {
  try {
    const ref = doc(db, 'ai_settings', 'main');
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const defaultSettings: AISettings = {
        enabled: true,
        provider: 'gemini',
        systemPrompt:
          'You are the Official AI Symposium Assistant. Answer ONLY symposium-related questions (events, registration, payments, schedule, venue, certificates, coding contests, quizzes, rules). Be polite, clear, concise, and helpful.',
        conversationLogging: true,
        allowedCategories: [],
      };
      await setDoc(ref, { ...defaultSettings, createdAt: serverTimestamp() });
      return defaultSettings;
    }
    return snap.data() as AISettings;
  } catch {
    return {
      enabled: true,
      provider: 'gemini',
      systemPrompt:
        'You are the Official AI Symposium Assistant. Answer ONLY symposium-related questions (events, registration, payments, schedule, venue, certificates, coding contests, quizzes, rules). Be polite, clear, concise, and helpful.',
      conversationLogging: true,
      allowedCategories: [],
    };
  }
}

export async function saveAISettings(settings: AISettings) {
  const ref = doc(db, 'ai_settings', 'main');
  await setDoc(ref, { ...settings, updatedAt: serverTimestamp() }, { merge: true });
}

// Knowledge base CRUD
export async function listKnowledge(category?: string): Promise<AIKnowledgeEntry[]> {
  try {
    const col = collection(db, KB_COLLECTION);
    if (category) {
      const q = query(col, where('category', '==', category), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) } as AIKnowledgeEntry));
    }
    const snap = await getDocs(query(col, orderBy('createdAt', 'desc')));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) } as AIKnowledgeEntry));
  } catch {
    return [];
  }
}

export async function createKnowledge(entry: AIKnowledgeEntry) {
  const col = collection(db, KB_COLLECTION);
  const ref = await addDoc(col, { ...entry, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export async function updateKnowledge(id: string, entry: Partial<AIKnowledgeEntry>) {
  const ref = doc(db, KB_COLLECTION, id);
  await updateDoc(ref, { ...entry, updatedAt: serverTimestamp() } as Partial<Record<string, unknown>>);
}

export async function deleteKnowledge(id: string) {
  const ref = doc(db, KB_COLLECTION, id);
  await deleteDoc(ref);
}

export async function saveConversation(conv: AIConversation) {
  const col = collection(db, CONV_COLLECTION);
  const ref = await addDoc(col, { ...conv, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  return ref.id;
}

export interface AIProvider {
  name: string;
  sendMessage: (
    message: string,
    opts?: { systemPrompt?: string; knowledge?: AIKnowledgeEntry[] }
  ) => Promise<string>;
}

// Dynamically generate live symposium context from Firestore
async function getLiveSymposiumContext(): Promise<string> {
  try {
    const events = await loadAllEvents();
    const eventSummary = events
      .map((e) => `- Event: ${e.title} (${e.category}) | Starts: ${e.startsAt || 'TBA'} | Venue: ${e.location || 'TBA'} | Fee: ₹${e.fee} | Format: ${e.teamSize ? `${e.teamSize.min}-${e.teamSize.max} members` : 'Individual'}`)
      .join('\n');

    const kbEntries = await listKnowledge();
    const kbSummary = kbEntries.map((k) => `- ${k.title}: ${k.content}`).join('\n');

    return `LIVE SYMPOSIUM DATA:
Events Catalog:
${eventSummary || 'Paper Presentation, Reverse Coding, Technical Quiz, Photography, E-Sports, Memory Challenge.'}

Symposium Knowledge & FAQs:
- Symposium Date: August 12-14, 2026
- Payment: Pay via UPI QR code, enter 12-digit UTR transaction reference for instant validation.
- Certificates: Automatic 3D PDF generation with QR verification link upon event completion.
- Venue: Main Campus Auditorium & Lab Hubs.
${kbSummary}`;
  } catch {
    return `Symposium Date: August 12-14, 2026. Payment: UPI QR with 12-digit UTR. Certificates: PDF with QR verification.`;
  }
}

// Gemini API Provider
const geminiProvider: AIProvider = {
  name: 'gemini',
  sendMessage: async (message: string, opts?: { systemPrompt?: string; knowledge?: AIKnowledgeEntry[] }) => {
    // Check environment key
    const apiKey =
      (import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) ||
      (typeof process !== 'undefined' && process.env && process.env.VITE_GEMINI_API_KEY) ||
      '';

    const liveContext = await getLiveSymposiumContext();
    const systemPrompt =
      opts?.systemPrompt ||
      'You are the Official AI Symposium Assistant. Answer ONLY symposium-related questions (events, registration, payments, schedule, venue, certificates, coding contests, quizzes, rules). Be polite, clear, concise, and helpful.';

    if (apiKey) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text: `${systemPrompt}\n\n${liveContext}\n\nUSER QUESTION: ${message}`,
                  },
                ],
              },
            ],
          }),
        });

        if (response.ok) {
          const data = await response.json();
          const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) {
            return candidateText;
          }
        }
      } catch {
        // Fallback to local synthesis if network fails
      }
    }

    // Smart Local AI Synthesis Engine (fallback if no API key or offline)
    const normalized = message.toLowerCase();
    if (normalized.includes('register') || normalized.includes('registration')) {
      return "To register: Select your desired track (Technical/Non-Technical), fill in participant & institution details, pay via UPI QR code, enter your 12-digit UTR reference, and receive your instant digital QR pass.";
    }
    if (normalized.includes('upi') || normalized.includes('payment') || normalized.includes('fee')) {
      return "Payments are processed via UPI. Scan the official QR code on the payment page, complete payment in Google Pay/PhonePe/Paytm, and paste your 12-digit UTR reference to verify instantly.";
    }
    if (normalized.includes('certificate')) {
      return "Certificates are automatically generated upon event participation/completion. You can view, verify, and download your 3D PDF certificate directly from your participant dashboard.";
    }
    if (normalized.includes('schedule') || normalized.includes('time') || normalized.includes('date')) {
      return "The Tech Symposium takes place from August 12-14, 2026. Check out our station-to-station Railway Schedule on the landing page for full agenda details.";
    }
    if (normalized.includes('location') || normalized.includes('venue') || normalized.includes('map')) {
      return "Events are hosted across the Main Campus Auditorium, AI Lab Hubs 1 & 2, and Gaming Arena 3. Use our Interactive Campus Blueprint on the homepage for directions.";
    }

    return `${systemPrompt}\n\n${liveContext}\n\nHere is what I found regarding "${message}": Please visit the Event Details or Contact section for more specific inquiries.`;
  },
};

// Mock provider fallback
const mockProvider: AIProvider = {
  name: 'mock',
  sendMessage: geminiProvider.sendMessage,
};

const providers: Record<string, AIProvider> = {
  gemini: geminiProvider,
  mock: mockProvider,
};

export function registerProvider(provider: AIProvider) {
  providers[provider.name] = provider;
}

export async function sendAIMessage(
  message: string,
  opts?: { provider?: string; systemPrompt?: string; symposiumId?: string; userId?: string; persist?: boolean }
) {
  const providerName = opts?.provider ?? 'gemini';
  const provider = providers[providerName] ?? geminiProvider;
  const answer = await provider.sendMessage(message, { systemPrompt: opts?.systemPrompt });

  if (opts?.persist) {
    const conv: AIConversation = {
      symposiumId: opts?.symposiumId,
      messages: [
        { role: 'user', text: message, createdAt: new Date() },
        { role: 'assistant', text: answer, createdAt: new Date() },
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    try {
      await saveConversation(conv);
    } catch {
      // ignore logging error
    }
  }

  return answer;
}

export default {
  loadAISettings,
  saveAISettings,
  listKnowledge,
  createKnowledge,
  updateKnowledge,
  deleteKnowledge,
  sendAIMessage,
  registerProvider,
};
