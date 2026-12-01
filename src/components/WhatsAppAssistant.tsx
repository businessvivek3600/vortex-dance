import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Bot, X, Send, Sparkles, ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';

interface ChatMessage {
  id: number;
  sender: 'bot' | 'user';
  text: string;
}

interface BotSession {
  step: 'idle' | 'awaiting_style' | 'awaiting_name' | 'awaiting_phone' | 'awaiting_age';
  style?: string;
  name?: string;
  phone?: string;
}

const DEFAULT_QUICK_PROMPTS = [
  'What dance classes do you offer?',
  'Check monthly fees',
  'Show batch timings',
  'Tell me about instructors',
  'Book a free trial',
];

export function WhatsAppAssistant() {
  const { data, openTrialModal } = useSite();
  const settings = data?.settings;

  const enabled = settings?.ai_assistant_enabled !== 'false';
  const whatsappNumber = settings?.whatsapp_number || '919876543210';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [session, setSession] = useState<BotSession>({ step: 'idle' });
  const [quickReplies, setQuickReplies] = useState<string[]>(DEFAULT_QUICK_PROMPTS);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'bot',
      text:
        settings?.ai_assistant_greeting ||
        "Hey there! I'm the Vortex Studio Assistant. Ask me about our 8 dance styles, fees, batch timings, instructors, or book a free trial class right here!",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const handleSend = async (textToSend?: string) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || sending) return;

    const userMsg: ChatMessage = { id: Date.now(), sender: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setSending(true);

    try {
      const res = await fetch('/api/public/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: clean, session }),
      });
      const json = await res.json();
      const botMsg: ChatMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: json.reply || 'Sorry, I could not process that. Please try again.',
      };
      setMessages((prev) => [...prev, botMsg]);
      if (json.session) setSession(json.session);
      if (Array.isArray(json.quickReplies)) {
        setQuickReplies(json.quickReplies);
      } else {
        setQuickReplies([]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Network error. You can also reach us directly on WhatsApp below!',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend();
  };

  return (
    <>
      {/* Floating Action Buttons */}
      <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2.5 sm:gap-3">
        {enabled && (
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Open Studio Assistant"
            className="group flex items-center gap-2.5 p-2 sm:px-4 sm:py-3 rounded-full bg-[#121218]/95 backdrop-blur-xl border border-purple-500/40 text-white shadow-2xl shadow-purple-900/40 hover:border-purple-400 transition-all cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-600 to-orange-500 flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs font-semibold hidden sm:inline">Studio Assistant</span>
          </button>
        )}

        <a
          href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
            `Hi ${settings?.academy_name || 'Vortex Dance Academy'}, I'd like to enquire about dance classes & a free trial!`
          )}`}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white flex items-center justify-center shadow-2xl shadow-emerald-600/40 hover:scale-105 transition-all"
        >
          <MessageCircle className="w-5 h-5 sm:w-7 sm:h-7" />
        </a>
      </div>

      {/* Studio Assistant Drawer */}
      {open && enabled && (
        <div className="fixed bottom-24 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[390px] rounded-3xl bg-[#0d0d13]/95 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-purple-950/60 overflow-hidden flex flex-col max-h-[75vh]">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-purple-900/60 via-[#151221] to-orange-900/40 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-orange-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white">
                  Vortex Studio Assistant
                </h3>
                <p className="text-[10px] font-mono-label uppercase tracking-wider text-emerald-400">
                  ● Live Studio Bot • Instant Trial Booking
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close Assistant"
              className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-purple-600 text-white rounded-br-sm'
                      : 'bg-white/5 border border-white/10 text-zinc-200 rounded-bl-sm'
                  }`}
                >
                  {m.text.replace(/\*\*/g, '')}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-400">
                  Typing...
                </div>
              </div>
            )}

            {/* Quick Prompts */}
            {quickReplies.length > 0 && !sending && (
              <div className="pt-2 flex flex-wrap gap-1.5">
                {quickReplies.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => handleSend(q)}
                    className="text-[11px] px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-purple-600/30 border border-white/10 hover:border-purple-500/40 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="px-4 py-2 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openTrialModal();
              }}
              className="text-xs font-semibold text-orange-400 hover:text-orange-300 inline-flex items-center gap-1 cursor-pointer"
            >
              Open Full Form
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <a
              href={`https://wa.me/${whatsappNumber}`}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
            >
              Live WhatsApp
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                session.step === 'idle'
                  ? 'Ask about classes, fees, timings, or book...'
                  : 'Type your answer (or "cancel")...'
              }
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={sending}
              aria-label="Send message"
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
