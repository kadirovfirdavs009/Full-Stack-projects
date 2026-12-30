import { useEffect, useRef, useState } from 'react';
import {
  Bot,
  CalendarDays,
  Code2,
  Lightbulb,
  Loader2,
  MessageSquareText,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Language } from '../types/app';
import { SafeMarkdownText } from './SafeMarkdownText';

export type CopilotAgentMode = 'mentor' | 'plan' | 'hint' | 'interview';

export interface CopilotSeedPrompt {
  id: number;
  text: string;
  mode: CopilotAgentMode;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode: CopilotAgentMode;
}

interface GeminiCopilotProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  language: Language;
  pathLabel: string;
  pendingPrompt: CopilotSeedPrompt | null;
  onConsumePendingPrompt: () => void;
}

const AGENT_MODES: {
  id: CopilotAgentMode;
  label: string;
  icon: typeof Code2;
  placeholder: string;
  starter: string;
}[] = [
  {
    id: 'mentor',
    label: 'Mentor',
    icon: Code2,
    placeholder: 'Ask about architecture, bugs, APIs, React, or C++...',
    starter: 'Explain the most important concept I should master next for my track.',
  },
  {
    id: 'plan',
    label: 'Study Plan',
    icon: CalendarDays,
    placeholder: 'Ask for a daily schedule, weekly roadmap, or project plan...',
    starter: 'Build me a focused 7-day study plan with 45 minutes a day and 2 mini-projects.',
  },
  {
    id: 'hint',
    label: 'Hint',
    icon: Lightbulb,
    placeholder: 'Describe a coding challenge or bug for step-by-step hints...',
    starter: 'How should I approach optimizing an O(n^2) loop down to O(n) or O(n log n)?',
  },
  {
    id: 'interview',
    label: 'Interview',
    icon: MessageSquareText,
    placeholder: 'Reply to the interviewer or request a topic...',
    starter: 'Start a realistic junior-to-mid technical mock interview for my current track.',
  },
];

export function GeminiCopilot({
  open,
  onOpenChange,
  language,
  pathLabel,
  pendingPrompt,
  onConsumePendingPrompt,
}: GeminiCopilotProps) {
  const [mode, setMode] = useState<CopilotAgentMode>('mentor');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const lastSeedIdRef = useRef<number | null>(null);

  const activeMeta = AGENT_MODES.find((m) => m.id === mode) ?? AGENT_MODES[0];

  const sendMessage = async (rawText: string, overrideMode?: CopilotAgentMode) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const usedMode = overrideMode ?? mode;
    if (overrideMode && overrideMode !== mode) {
      setMode(overrideMode);
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text,
      mode: usedMode,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const resp = await fetch('/api/gemini/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          agentMode: usedMode,
          language,
          pathLabel,
          history: messages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || 'AI Copilot could not respond right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          text: data.reply!,
          mode: usedMode,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error reaching AI Copilot.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!pendingPrompt || pendingPrompt.id === lastSeedIdRef.current) return;
    lastSeedIdRef.current = pendingPrompt.id;
    onOpenChange(true);
    void sendMessage(pendingPrompt.text, pendingPrompt.mode);
    onConsumePendingPrompt();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, loading, open]);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open AI Copilot"
          className="fixed bottom-20 right-4 z-30 inline-flex items-center gap-2 rounded-2xl border border-orange-500/45 bg-[#191512]/95 px-4 py-3 text-xs font-semibold text-[#f4efe8] shadow-2xl backdrop-blur-md transition-all hover:scale-[1.03] hover:border-orange-400 hover:bg-[#221c17] md:bottom-6 md:right-6"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-orange-500 text-[#0c0b0a]">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>AI Copilot</span>
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
          <button
            type="button"
            aria-label="Close AI Copilot backdrop"
            onClick={() => onOpenChange(false)}
            className="flex-1 cursor-default"
          />
          <aside
            role="dialog"
            aria-label="ITGuide AI Copilot"
            className="flex h-full w-full max-w-md flex-col border-l border-[#2a241f] bg-[#110f0d] shadow-2xl anim-view-in"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-[#241f1b] px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-[#f4efe8]">
                    AI Copilot
                  </div>
                  <div className="truncate text-[11px] text-[#8c8277]">
                    {pathLabel} · Gemini Agent
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setError(null);
                    }}
                    title="Clear conversation"
                    className="rounded-lg p-2 text-[#8c8277] transition-colors hover:bg-[#1e1a16] hover:text-[#f4efe8]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close AI Copilot"
                  className="rounded-lg p-2 text-[#8c8277] transition-colors hover:bg-[#1e1a16] hover:text-[#f4efe8]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Agent Mode Tabs */}
            <div className="grid grid-cols-4 gap-1.5 border-b border-[#241f1b] bg-[#141210] p-2.5">
              {AGENT_MODES.map((m) => {
                const Icon = m.icon;
                const active = m.id === mode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-orange-500/60 bg-orange-500/15 text-orange-200'
                        : 'border-transparent bg-transparent text-[#8c8277] hover:bg-[#1d1915] hover:text-[#f4efe8]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="truncate max-w-full">{m.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {messages.length === 0 && !loading && (
                <div className="space-y-4 pt-4">
                  <div className="rounded-2xl border border-[#241f1b] bg-[#161311] p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-orange-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {activeMeta.label} Agent Ready
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#a69c91]">
                      Get instant engineering guidance, daily study plans, competitive C++ hints, or
                      live mock interviews tailored to your active roadmap.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="text-[11px] font-medium text-[#736a60]">Quick prompt</div>
                    <button
                      type="button"
                      onClick={() => void sendMessage(activeMeta.starter)}
                      className="w-full rounded-xl border border-[#2a241f] bg-[#171412] px-3.5 py-2.5 text-left text-xs text-[#e8dfd4] transition-colors hover:border-orange-500/45 hover:bg-[#1e1a16]"
                    >
                      {activeMeta.starter}
                    </button>
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
                >
                  <div
                    className={
                      msg.role === 'user'
                        ? 'max-w-[85%] rounded-2xl rounded-br-md bg-orange-500 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#0c0b0a]'
                        : 'max-w-[92%] rounded-2xl rounded-bl-md border border-[#26201b] bg-[#171412] px-4 py-3'
                    }
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <SafeMarkdownText text={msg.text} />
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl border border-[#26201b] bg-[#171412] px-4 py-3 text-xs text-[#a69c91] w-fit">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
                  Thinking with Gemini...
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                  {error}
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="border-t border-[#241f1b] bg-[#141210] p-3.5"
            >
              <div className="flex items-end gap-2">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      void sendMessage(input);
                    }
                  }}
                  rows={2}
                  placeholder={activeMeta.placeholder}
                  className="min-h-[44px] max-h-32 flex-1 resize-none rounded-xl border border-[#2d2620] bg-[#0e0c0b] px-3 py-2 text-xs text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </aside>
        </div>
      )}
    </>
  );
}
