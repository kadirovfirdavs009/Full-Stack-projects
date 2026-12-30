import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FlaskConical,
  Loader2,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import type { Language, SandboxCheck, SandboxLanguage } from '../types/app';
import { buildPreviewSrcDoc, type SandboxCheckResult } from '../utils/sandbox';
import { SafeMarkdownText } from './SafeMarkdownText';
import type { TranslationDict } from '../i18n/translations';

interface CodeWorkbenchProps {
  t: TranslationDict;
  uiLanguage: Language;
  codeLanguage: SandboxLanguage;
  initialCode: string;
  value?: string;
  onChange?: (code: string) => void;
  checks?: SandboxCheck[];
  onChecksResult?: (results: SandboxCheckResult[], code: string) => void;
  contextTitle: string;
  taskPrompt?: string;
  isExamMode?: boolean;
  heightClass?: string;
}

type MentorMode = 'hint' | 'explain' | 'review' | 'ask';

export function CodeWorkbench({
  t,
  uiLanguage,
  codeLanguage,
  initialCode,
  value,
  onChange,
  checks = [],
  onChecksResult,
  contextTitle,
  taskPrompt = '',
  isExamMode = false,
  heightClass = 'h-64',
}: CodeWorkbenchProps) {
  const [internalCode, setInternalCode] = useState(initialCode);
  const code = value !== undefined ? value : internalCode;
  const setCode = (next: string) => {
    if (onChange) onChange(next);
    else setInternalCode(next);
  };

  useEffect(() => {
    if (value === undefined) setInternalCode(initialCode);
  }, [initialCode, value]);

  const [runCounter, setRunCounter] = useState(0);
  const [srcDoc, setSrcDoc] = useState<string>(() =>
    buildPreviewSrcDoc(code, codeLanguage, 'init', [])
  );
  const [logs, setLogs] = useState<string[]>([]);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [checkResults, setCheckResults] = useState<SandboxCheckResult[]>([]);
  const [runningTests, setRunningTests] = useState(false);

  const activeRunIdRef = useRef<string>('init');
  const timeoutRef = useRef<number | null>(null);

  // AI Gemini panel state
  const [aiOpen, setAiOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiLastMode, setAiLastMode] = useState<MentorMode | null>(null);
  const [aiQuestion, setAiQuestion] = useState('');

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data;
      if (!data || data.source !== 'seniorforge-sandbox') return;
      if (data.runId !== activeRunIdRef.current) return;

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      setLogs(Array.isArray(data.logs) ? data.logs : []);
      setRuntimeError(data.error ?? null);

      if (Array.isArray(data.checks) && data.checks.length > 0) {
        setCheckResults(data.checks);
        setRunningTests(false);
        onChecksResult?.(data.checks, code);
      } else {
        setRunningTests(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    };
  }, [code, onChecksResult]);

  const execute = (withChecks: boolean) => {
    const nextRunId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    activeRunIdRef.current = nextRunId;
    setLogs([]);
    setRuntimeError(null);
    if (withChecks) {
      setRunningTests(true);
      setCheckResults([]);
    }
    setSrcDoc(buildPreviewSrcDoc(code, codeLanguage, nextRunId, withChecks ? checks : []));
    setRunCounter((c) => c + 1);

    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setRunningTests(false);
      setRuntimeError('Execution timed out after 2.5s (possible infinite loop). Sandbox stopped.');
      setSrcDoc('<!doctype html><html><body style="font-family:sans-serif;padding:16px;color:#ef4444;">Sandbox execution stopped after timeout.</body></html>');
      setRunCounter((c) => c + 1);
    }, 2500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = code.substring(0, start) + '  ' + code.substring(end);
      setCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const askGemini = async (mode: MentorMode) => {
    if (mode === 'ask' && !aiQuestion.trim()) {
      setAiError('Type a question about your code first.');
      return;
    }

    setAiOpen(true);
    setAiLoading(true);
    setAiError(null);
    setAiLastMode(mode);

    const testSummary =
      checkResults.length > 0
        ? checkResults
            .map((r) => `${r.passed ? 'PASS' : 'FAIL'}: ${r.label}${r.error ? ` (${r.error})` : ''}`)
            .join('\n')
        : runtimeError
        ? `Runtime error: ${runtimeError}`
        : '';

    try {
      const response = await fetch('/api/gemini/mentor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          language: uiLanguage,
          codeLanguage,
          contextTitle,
          taskPrompt,
          code,
          question: mode === 'ask' ? aiQuestion.trim() : '',
          testSummary,
          isExamMode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setAiError(data?.error || 'AI Gemini could not respond right now.');
        setAiReply(null);
        return;
      }

      setAiReply(data.reply || '');
      if (mode === 'ask') setAiQuestion('');
    } catch {
      setAiError('Network error reaching AI Gemini. Please check your connection and try again.');
      setAiReply(null);
    } finally {
      setAiLoading(false);
    }
  };

  const lineCount = Math.max(1, code.split('\n').length);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#2a241f] bg-[#141210]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a241f] bg-[#181512] px-3 py-2.5">
        <div className="flex items-center gap-2.5 text-xs text-[#a69c91]">
          <span className="font-mono font-semibold text-[#f4efe8]">
            {codeLanguage.toUpperCase()}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#8c8277]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500/80" />
            Sandbox
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setAiOpen((prev) => !prev);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              aiOpen
                ? 'border-orange-500 bg-orange-500/20 text-orange-200'
                : 'border-orange-500/40 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Gemini
          </button>

          <button
            type="button"
            onClick={() => {
              setCode(initialCode);
              setCheckResults([]);
              setLogs([]);
              setRuntimeError(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a241f] bg-[#1e1a16] px-2.5 py-1.5 text-xs font-medium text-[#c7bdb2] transition-colors hover:bg-[#2a241f] hover:text-[#f4efe8] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.resetCode}
          </button>

          <button
            type="button"
            onClick={() => execute(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#27221d] px-3 py-1.5 text-xs font-semibold text-[#f4efe8] transition-colors hover:bg-[#352e27] whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" />
            {t.runCode}
          </button>

          {checks.length > 0 && (
            <button
              type="button"
              onClick={() => execute(true)}
              disabled={runningTests}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {runningTests ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FlaskConical className="h-3.5 w-3.5" />
              )}
              {t.runTests}
            </button>
          )}
        </div>
      </div>

      {/* Editor + Output split */}
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Code Input */}
        <div className={`relative flex ${heightClass} border-b border-[#2a241f] bg-[#0e0c0b] lg:border-r lg:border-b-0`}>
          <div
            aria-hidden="true"
            className="select-none overflow-hidden border-r border-[#211d19] bg-[#12100e] px-2.5 py-3 text-right font-mono text-[12px] leading-6 text-[#5f574f] tabular-nums"
          >
            {Array.from({ length: lineCount }, (_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            aria-label={`${codeLanguage.toUpperCase()} code editor for ${contextTitle}`}
            className="code-input h-full w-full resize-none bg-transparent p-3 font-mono text-[13px] leading-6 text-[#f4efe8] placeholder:text-[#5f574f] focus:outline-none"
          />
        </div>

        {/* Isolated Preview / Console */}
        <div className={`flex ${heightClass} flex-col bg-[#0c0b0a]`}>
          {codeLanguage === 'js' ? (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-[#211d19] px-3 py-1.5 text-[11px] text-[#8c8277]">
                <span>Console output</span>
                <span className="tabular-nums">{logs.length} lines</span>
              </div>
              <div className="flex-1 overflow-auto p-3 font-mono text-xs leading-relaxed">
                {runtimeError && (
                  <div className="mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-2 text-red-300">
                    Error: {runtimeError}
                  </div>
                )}
                {logs.length === 0 && !runtimeError ? (
                  <p className="text-[#6f665d]">Press &ldquo;{t.runCode}&rdquo; to see console output.</p>
                ) : (
                  logs.map((line, i) => (
                    <div key={i} className="border-b border-[#1c1814] py-1 text-[#e8dfd4]">
                      {line}
                    </div>
                  ))
                )}
              </div>
              {/* Hidden sandbox runner iframe */}
              <iframe
                key={runCounter}
                title={`JS sandbox ${contextTitle}`}
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="hidden"
              />
            </div>
          ) : (
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-[#211d19] px-3 py-1.5 text-[11px] text-[#8c8277]">
                <span>Live preview</span>
                {runtimeError && <span className="text-red-400">Error detected</span>}
              </div>
              <iframe
                key={runCounter}
                title={`Preview sandbox ${contextTitle}`}
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className="h-full w-full flex-1 bg-white"
              />
            </div>
          )}
        </div>
      </div>

      {/* AI Gemini Mentor Drawer */}
      {aiOpen && (
        <div className="border-t border-orange-500/30 bg-[#17130f] p-4 anim-view-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-orange-400" />
              <span className="font-display text-sm font-semibold text-[#f4efe8]">
                AI Gemini Mentor
              </span>
              <span className="text-xs text-[#8c8277]">
                {isExamMode ? '· Hint-only exam mode' : '· Hints, explanations & code review'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAiOpen(false)}
              aria-label="Close AI Gemini panel"
              className="rounded-md p-1 text-[#8c8277] transition-colors hover:bg-[#241e19] hover:text-[#f4efe8]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {(['hint', 'explain', 'review'] as MentorMode[]).map((mode) => {
              const label =
                mode === 'hint' ? 'Get Hint' : mode === 'explain' ? 'Explain Code' : 'Review Code';
              const active = aiLastMode === mode && aiLoading;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={aiLoading}
                  onClick={() => void askGemini(mode)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#332b23] bg-[#201b16] px-3 py-1.5 text-xs font-medium text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:bg-[#29221b] disabled:opacity-50"
                >
                  {active && <Loader2 className="h-3 w-3 animate-spin" />}
                  {label}
                </button>
              );
            })}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askGemini('ask');
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={aiQuestion}
              onChange={(e) => setAiQuestion(e.target.value)}
              placeholder="Ask AI Gemini about this code..."
              className="min-w-0 flex-1 rounded-lg border border-[#2d2620] bg-[#0e0c0b] px-3 py-2 text-sm text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3.5 py-2 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="h-3.5 w-3.5" />
              Ask
            </button>
          </form>

          {aiLoading && (
            <div className="mt-3 flex items-center gap-2 text-xs text-orange-200/80">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              AI Gemini is reviewing your code...
            </div>
          )}

          {aiError && (
            <div className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200">
              {aiError}
            </div>
          )}

          {!aiLoading && !aiError && aiReply && (
            <div className="mt-3 rounded-xl border border-[#2e261f] bg-[#110f0d] p-3.5">
              <SafeMarkdownText text={aiReply} />
            </div>
          )}
        </div>
      )}

      {/* Test Results */}
      {checkResults.length > 0 && (
        <div className="border-t border-[#2a241f] bg-[#12100e] px-4 py-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[#f4efe8]">{t.projectTests}</span>
            <span className="tabular-nums text-[#a69c91]">
              {checkResults.filter((r) => r.passed).length} / {checkResults.length} passed
            </span>
          </div>
          <ul className="space-y-1.5">
            {checkResults.map((res) => (
              <li
                key={res.id}
                className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                  res.passed
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200 anim-completion-pop'
                    : 'border-red-500/30 bg-red-500/10 text-red-200'
                }`}
              >
                {res.passed ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                )}
                <span>
                  <span className="font-medium">{res.label}</span>
                  {res.error && <span className="ml-1.5 opacity-80">({res.error})</span>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="border-t border-[#211d19] bg-[#110f0d] px-3 py-1.5 text-[11px] text-[#736a60]">
        {t.sandboxNotice}
      </div>
    </div>
  );
}
