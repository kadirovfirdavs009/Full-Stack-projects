import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react';
import type {
  ContestCodeSubmission,
  ContestRecord,
  ContestTestResult,
  RoadmapPathId,
  UserState,
} from '../types/app';
import type { TranslationDict } from '../i18n/translations';
import { PROFESSION_CATALOG, PROFESSION_ORDER } from '../data/professionCourses';
import { CF_TOPIC_GUIDES } from '../data/codeforcesTopics';
import { CONTEST_CODING_TASKS } from '../data/contestCodingTasks';
import {
  computeContestStats,
  formatCountdown,
  formatDurationSec,
  getContestHistoryList,
  getDailyContestForPath,
  getMsUntilNextDay,
  type ContestDifficulty,
} from '../data/dailyContests';
import { runJavaScriptContestTests } from '../utils/jsContestRunner';
import { getTodayKey } from '../utils/storage';
import type { CopilotAgentMode } from './GeminiCopilot';

interface ContestViewProps {
  t: TranslationDict;
  state: UserState;
  onOpenProfessionSwitcher: () => void;
  onSaveContestResult: (record: ContestRecord, isFirstToday: boolean) => void;
  onSaveCodeSubmission: (
    submission: ContestCodeSubmission,
    questionPoints: number,
    isFirstAcceptedToday: boolean
  ) => void;
  onAskCopilot: (prompt: string, mode?: CopilotAgentMode) => void;
}

type ArenaMode = 'overview' | 'running' | 'review';
type SolvePane = 'code' | 'quiz';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function difficultyStyle(diff: ContestDifficulty): string {
  if (diff === 'Easy') return 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10';
  if (diff === 'Medium') return 'text-amber-300 border-amber-500/35 bg-amber-500/10';
  return 'text-rose-300 border-rose-500/35 bg-rose-500/10';
}

export function ContestView({
  state,
  onOpenProfessionSwitcher,
  onSaveContestResult,
  onSaveCodeSubmission,
  onAskCopilot,
}: ContestViewProps) {
  const [selectedPath, setSelectedPath] = useState<RoadmapPathId>(state.activeProfession);
  const [todayKey, setTodayKey] = useState<string>(() => getTodayKey());
  const [nextResetMs, setNextResetMs] = useState<number>(() => getMsUntilNextDay());

  const [mode, setMode] = useState<ArenaMode>('overview');
  const [solvePane, setSolvePane] = useState<SolvePane>('code');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [showHintFor, setShowHintFor] = useState<Record<string, boolean>>({});
  const [judgingId, setJudgingId] = useState<string | null>(null);
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [lastRunMode, setLastRunMode] = useState<'test' | 'submit' | null>(null);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);
  const [remainingSec, setRemainingSec] = useState(20 * 60);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [lastSubmitted, setLastSubmitted] = useState<ContestRecord | null>(null);

  // Follow active profession if changed globally while idle
  useEffect(() => {
    if (mode === 'overview') {
      setSelectedPath(state.activeProfession);
    }
  }, [state.activeProfession, mode]);

  // Live countdown to next daily contest + automatic midnight rollover
  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setNextResetMs(getMsUntilNextDay(now));
      const key = getTodayKey(now);
      if (key !== todayKey) {
        setTodayKey(key);
        if (mode !== 'running') {
          setMode('overview');
          setLastSubmitted(null);
          setAnswers({});
          setShowHintFor({});
        }
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [todayKey, mode]);

  const contest = useMemo(
    () => getDailyContestForPath(selectedPath, todayKey),
    [selectedPath, todayKey]
  );

  const getSubmissionKey = (questionId: string) =>
    `${todayKey}:${selectedPath}:${questionId}`;

  const getSubmission = (questionId: string): ContestCodeSubmission | null =>
    state.contestSubmissions[getSubmissionKey(questionId)] ?? null;

  const acceptedTodayCount = useMemo(
    () =>
      contest.questions.filter(
        (q) => state.contestSubmissions[`${todayKey}:${selectedPath}:${q.id}`]?.verdict === 'accepted'
      ).length,
    [contest.questions, state.contestSubmissions, todayKey, selectedPath]
  );

  const savedToday = state.contestHistory[contest.id] ?? null;
  const stats = useMemo(() => computeContestStats(state.contestHistory), [state.contestHistory]);
  const historyList = useMemo(
    () => getContestHistoryList(state.contestHistory).slice(0, 8),
    [state.contestHistory]
  );

  // Contest countdown timer while running
  useEffect(() => {
    if (mode !== 'running') return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const openProblemAt = (index: number) => {
    setCurrentIndex(index);
    setConfirmUnanswered(false);
    setJudgeError(null);
    setLastRunMode(null);
    if (mode === 'overview') {
      setRemainingSec(contest.durationMinutes * 60);
      setStartedAtMs(Date.now());
      setMode('running');
    }
  };

  const startContest = () => {
    setCurrentIndex(0);
    setConfirmUnanswered(false);
    setJudgeError(null);
    setLastRunMode(null);
    setLastSubmitted(null);
    setRemainingSec(contest.durationMinutes * 60);
    setStartedAtMs(Date.now());
    setMode('running');
  };

  const handleSelectTrack = (pathId: RoadmapPathId) => {
    if (pathId === selectedPath) return;
    setSelectedPath(pathId);
    setMode('overview');
    setCurrentIndex(0);
    setAnswers({});
    setShowHintFor({});
    setJudgeError(null);
    setLastRunMode(null);
    setConfirmUnanswered(false);
    setLastSubmitted(null);
  };

  const finalizeContestRound = () => {
    const durationSec = startedAtMs
      ? Math.min(contest.durationMinutes * 60, Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)))
      : 0;

    let correctCount = 0;
    let earnedRawPoints = 0;
    for (const q of contest.questions) {
      const sub = getSubmission(q.id);
      const passedByCode = sub?.verdict === 'accepted';
      const passedByQuiz = answers[q.id] === q.correctIndex;
      if (passedByCode || passedByQuiz) {
        correctCount += 1;
        earnedRawPoints += q.points;
      }
    }
    const score = Math.round((correctCount / contest.questions.length) * 100);
    const isFirstToday = !state.contestHistory[contest.id];

    const record: ContestRecord = {
      contestKey: contest.id,
      dateKey: contest.dateKey,
      pathId: contest.pathId,
      roundNumber: contest.roundNumber,
      score,
      correctCount,
      totalQuestions: contest.questions.length,
      durationSec,
      bestPoints: earnedRawPoints,
      answers,
      completedAt: new Date().toISOString(),
    };

    setLastSubmitted(record);
    setConfirmUnanswered(false);
    setMode('review');
    onSaveContestResult(record, isFirstToday);
  };

  const activeQuestion = contest.questions[currentIndex];
  const activeTask = activeQuestion ? CONTEST_CODING_TASKS[activeQuestion.id] : undefined;
  const activeSubmission = activeQuestion ? getSubmission(activeQuestion.id) : null;
  const currentCode = activeQuestion
    ? codeDrafts[activeQuestion.id] ?? activeSubmission?.code ?? activeTask?.starterCode ?? ''
    : '';

  const setCurrentCode = (next: string) => {
    if (!activeQuestion) return;
    setCodeDrafts((prev) => ({ ...prev, [activeQuestion.id]: next }));
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = currentCode.slice(0, start) + '  ' + currentCode.slice(end);
      setCurrentCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const handleJudgeCode = async (runMode: 'test' | 'submit') => {
    if (!activeQuestion || !activeTask || judgingId) return;
    setJudgingId(activeQuestion.id);
    setJudgeError(null);
    setLastRunMode(runMode);

    const subKey = getSubmissionKey(activeQuestion.id);
    const alreadyAccepted = state.contestSubmissions[subKey]?.verdict === 'accepted';

    try {
      let verdict: 'accepted' | 'failed' = 'failed';
      let statusLabel = 'Failed';
      let summary = '';
      let feedback = '';
      let testResults: ContestTestResult[] = [];

      // Fast, deterministic isolated browser sandbox for JavaScript problems
      const allHaveJsRunner =
        activeTask.language === 'javascript' &&
        activeTask.testCases.length > 0 &&
        activeTask.testCases.every((tc) => typeof tc.runnerScript === 'string' && tc.runnerScript.length > 0);

      if (allHaveJsRunner) {
        const outcome = await runJavaScriptContestTests(
          currentCode,
          activeTask.testCases.map((tc) => ({
            label: tc.label,
            input: tc.input,
            expected: tc.expected,
            runnerScript: tc.runnerScript as string,
          }))
        );
        verdict = outcome.verdict;
        statusLabel = outcome.statusLabel;
        summary = outcome.summary;
        feedback = outcome.feedback;
        testResults = outcome.testResults;
      } else {
        // Strict server-side judge for C++20 and non-sandboxed tasks
        const resp = await fetch('/api/contest/judge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: activeTask.language,
            mode: runMode,
            problemTitle: activeQuestion.concept,
            problemStatement: activeTask.problemStatement,
            functionSignature: activeTask.functionSignature,
            code: currentCode,
            testCases: activeTask.testCases.map((tc) => ({
              label: tc.label,
              input: tc.input,
              expected: tc.expected,
            })),
          }),
        });
        const data = (await resp.json()) as {
          error?: string;
          verdict?: string;
          statusLabel?: string;
          summary?: string;
          feedback?: string;
          testResults?: ContestTestResult[];
        };
        if (!resp.ok) {
          throw new Error(data.error || 'Could not judge your code right now.');
        }
        verdict = data.verdict === 'Accepted' ? 'accepted' : 'failed';
        statusLabel = data.statusLabel || (verdict === 'accepted' ? 'Accepted' : 'Failed');
        summary =
          data.summary ||
          (verdict === 'accepted'
            ? 'Accepted! Every test case passed.'
            : 'Failed: one or more test cases did not pass.');
        feedback = data.feedback || '';
        testResults = Array.isArray(data.testResults) ? data.testResults : [];
      }

      const passedCount = testResults.filter((r) => r.passed).length;
      const totalTests = testResults.length || activeTask.testCases.length;

      const submission: ContestCodeSubmission = {
        submissionKey: subKey,
        dateKey: todayKey,
        pathId: selectedPath,
        questionId: activeQuestion.id,
        language: activeTask.language,
        code: currentCode,
        verdict,
        statusLabel,
        summary,
        feedback,
        passedCount,
        totalTests,
        testResults,
        submittedAt: new Date().toISOString(),
      };

      onSaveCodeSubmission(
        submission,
        activeQuestion.points,
        verdict === 'accepted' && !alreadyAccepted
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unexpected error while checking your code.';
      setJudgeError(msg);
    } finally {
      setJudgingId(null);
    }
  };

  const reviewRecord = lastSubmitted ?? savedToday;
  const profMeta = PROFESSION_CATALOG[selectedPath];
  const answeredQuizCount = contest.questions.filter((q) => answers[q.id] !== undefined).length;
  const totalSolvedProgress = acceptedTodayCount;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-2xl border border-[#2a241f] bg-[#141210]/90 p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400">
              <Trophy className="h-4 w-4" />
              <span>Daily Contest Arena</span>
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#f4efe8] sm:text-3xl">
              {contest.title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#a69c91]">
              5 daily coding problems with automated testing. Pass every test case to turn the problem green with{' '}
              <span className="font-semibold text-emerald-300">Accepted</span>.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-[#2f2720] bg-[#0f0d0b] px-4 py-2.5 text-right">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8c8277]">
                Next Daily Reset
              </div>
              <div className="mt-0.5 font-mono text-base font-bold text-orange-300 tabular-nums">
                {formatCountdown(nextResetMs)}
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenProfessionSwitcher}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#181411] px-3.5 py-2.5 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-orange-400" />
              <span>Change Profession</span>
            </button>
          </div>
        </div>

        {/* 4-Profession Contest Track Switcher */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-[#241f1b] pt-4">
          {PROFESSION_ORDER.map((id) => {
            const meta = PROFESSION_CATALOG[id];
            const active = selectedPath === id;
            const pathContest = getDailyContestForPath(id, todayKey);
            const pathAccepted = pathContest.questions.filter(
              (q) => state.contestSubmissions[`${todayKey}:${id}:${q.id}`]?.verdict === 'accepted'
            ).length;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleSelectTrack(id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-orange-500/60 bg-orange-500/15 text-orange-200'
                    : 'border-[#2a241f] bg-[#181512] text-[#a69c91] hover:border-[#3e342c] hover:text-[#f4efe8]'
                }`}
              >
                <span>{meta.shortTitle}</span>
                {pathAccepted > 0 && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      pathAccepted === 5
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-[#2a241f] text-emerald-300'
                    }`}
                  >
                    {pathAccepted}/5
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Stats Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Today&apos;s Accepted</div>
          <div
            className={`mt-1 text-2xl font-bold tabular-nums ${
              totalSolvedProgress === 5 ? 'text-emerald-300' : 'text-[#f4efe8]'
            }`}
          >
            {totalSolvedProgress} / 5
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Contests Entered</div>
          <div className="mt-1 text-2xl font-bold text-[#f4efe8] tabular-nums">
            {stats.completedCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Contest Rating</div>
          <div className="mt-1 text-2xl font-bold text-orange-300 tabular-nums">
            {stats.estimatedRating}
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Perfect 5/5 Rounds</div>
          <div className="mt-1 text-2xl font-bold text-emerald-300 tabular-nums">
            {stats.perfectRounds}
          </div>
        </div>
      </section>

      {/* MODE: OVERVIEW */}
      {mode === 'overview' && (
        <section className="rounded-2xl border border-[#2a241f] bg-[#141210]/90 p-5 sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[#241f1b] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-medium text-[#a69c91]">
                {profMeta.title} · {contest.dateKey}
              </div>
              <h2 className="mt-1 text-xl font-bold text-[#f4efe8]">
                Today&apos;s 5 Contest Problems
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#a69c91]">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Code2 className="h-3.5 w-3.5 text-orange-400" />
                  {selectedPath === 'cpp' ? 'C++20 Judge' : 'JavaScript Sandbox Judge'} · 5 Problems
                </span>
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-amber-400" />
                  {contest.durationMinutes} minutes
                </span>
                {acceptedTodayCount > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300 tabular-nums">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {acceptedTodayCount}/5 Accepted
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {savedToday && (
                <button
                  type="button"
                  onClick={() => {
                    setLastSubmitted(savedToday);
                    setMode('review');
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#362d26] bg-[#1b1714] px-4 py-2.5 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/45"
                >
                  <BookOpen className="h-4 w-4 text-orange-300" />
                  <span>View Summary</span>
                </button>
              )}
              <button
                type="button"
                onClick={startContest}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-[#0c0b0a] transition-colors hover:bg-orange-400"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{acceptedTodayCount > 0 ? 'Continue Contest' : 'Start Coding Contest'}</span>
              </button>
            </div>
          </div>

          {/* 5 Problem Cards (Green when Accepted, Red when Failed) */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {contest.questions.map((q, idx) => {
              const sub = getSubmission(q.id);
              const isAccepted = sub?.verdict === 'accepted';
              const isFailed = sub?.verdict === 'failed';
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => openProblemAt(idx)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    isAccepted
                      ? 'border-emerald-500/65 bg-emerald-500/12 hover:bg-emerald-500/18'
                      : isFailed
                        ? 'border-rose-500/55 bg-rose-500/10 hover:bg-rose-500/15'
                        : 'border-[#26201c] bg-[#100e0c] hover:border-orange-500/45 hover:bg-[#161310]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isAccepted
                            ? 'text-emerald-300'
                            : isFailed
                              ? 'text-rose-300'
                              : 'text-orange-400'
                        }`}
                      >
                        Q{idx + 1}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${difficultyStyle(
                          q.difficulty
                        )}`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <div className="mt-2.5 text-sm font-semibold leading-snug text-[#f4efe8]">
                      {q.concept}
                    </div>
                    {q.topicTag && (
                      <div className="mt-1.5 text-[11px] text-[#8c8277]">{q.topicTag}</div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-2 text-[11px] tabular-nums">
                    <span className="text-[#a69c91]">{q.points} pts</span>
                    {isAccepted ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Accepted
                      </span>
                    ) : isFailed ? (
                      <span className="inline-flex items-center gap-1 font-bold text-rose-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Failed
                      </span>
                    ) : (
                      <span className="text-orange-300/90 font-medium">Solve →</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* MODE: RUNNING (Code Editor + Automated Judge) */}
      {mode === 'running' && activeQuestion && activeTask && (
        <section className="rounded-2xl border border-[#2e2620] bg-[#141210]/95 p-5 sm:p-6">
          {/* Runner Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#241f1b] pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {contest.questions.map((q, idx) => {
                const sub = getSubmission(q.id);
                const isAccepted = sub?.verdict === 'accepted';
                const isFailed = sub?.verdict === 'failed';
                const isCurrent = idx === currentIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => openProblemAt(idx)}
                    className={`inline-flex h-9 items-center gap-1 rounded-lg border px-3 font-mono text-xs font-bold transition-colors ${
                      isAccepted
                        ? isCurrent
                          ? 'border-emerald-300 bg-emerald-500 text-[#041b10] shadow-md shadow-emerald-500/20'
                          : 'border-emerald-500/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                        : isFailed
                          ? isCurrent
                            ? 'border-rose-300 bg-rose-500 text-[#1b0509]'
                            : 'border-rose-500/60 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25'
                          : isCurrent
                            ? 'border-orange-500 bg-orange-500 text-[#0c0b0a]'
                            : 'border-[#2e2721] bg-[#1a1613] text-[#a69c91] hover:border-[#493d33]'
                    }`}
                  >
                    <span>Q{idx + 1}</span>
                    {isAccepted && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {isFailed && <XCircle className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
              <span className="ml-1 text-xs font-semibold text-emerald-300 tabular-nums">
                {acceptedTodayCount}/5 Accepted
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-bold tabular-nums ${
                  remainingSec <= 120
                    ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                    : 'border-[#332a22] bg-[#0f0d0b] text-orange-300'
                }`}
              >
                <Clock className="h-4 w-4" />
                {formatDurationSec(remainingSec)}
              </div>
              <button
                type="button"
                onClick={() => setMode('overview')}
                className="rounded-lg border border-[#2f2720] px-3 py-1.5 text-xs font-medium text-[#a69c91] hover:text-[#f4efe8]"
              >
                Problems
              </button>
            </div>
          </div>

          {/* Mode Tabs: Code Editor vs Concept Quiz */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-[#2a241f] bg-[#0f0d0b] p-1">
              <button
                type="button"
                onClick={() => setSolvePane('code')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  solvePane === 'code'
                    ? 'bg-orange-500 text-[#0c0b0a]'
                    : 'text-[#a69c91] hover:text-[#f4efe8]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Submit &amp; Test Code</span>
              </button>
              <button
                type="button"
                onClick={() => setSolvePane('quiz')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  solvePane === 'quiz'
                    ? 'bg-orange-500 text-[#0c0b0a]'
                    : 'text-[#a69c91] hover:text-[#f4efe8]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Concept Check</span>
              </button>
            </div>

            {activeSubmission?.verdict === 'accepted' && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/60 bg-emerald-500/18 px-3 py-1.5 text-xs font-bold text-emerald-200">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span>Accepted ({activeSubmission.passedCount}/{activeSubmission.totalTests} tests)</span>
              </div>
            )}
            {activeSubmission?.verdict === 'failed' && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/55 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-200">
                <XCircle className="h-4 w-4 text-rose-300" />
                <span>Failed ({activeSubmission.statusLabel})</span>
              </div>
            )}
          </div>

          {/* SPLIT CODING JUDGE PANE */}
          {solvePane === 'code' && (
            <div className="mt-5 grid gap-5 lg:grid-cols-12">
              {/* Left: Problem Statement & Sample Tests */}
              <div className="space-y-4 lg:col-span-5">
                <div
                  className={`rounded-xl border p-4 sm:p-5 ${
                    activeSubmission?.verdict === 'accepted'
                      ? 'border-emerald-500/50 bg-emerald-500/8'
                      : 'border-[#26201c] bg-[#100e0c]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-orange-400">
                      Q{currentIndex + 1}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${difficultyStyle(
                        activeQuestion.difficulty
                      )}`}
                    >
                      {activeQuestion.difficulty}
                    </span>
                    <span className="text-xs text-[#8c8277] tabular-nums">
                      {activeQuestion.points} pts
                    </span>
                    {activeSubmission?.verdict === 'accepted' && (
                      <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" />
                        Accepted
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2.5 text-lg font-bold text-[#f4efe8]">
                    {activeQuestion.concept}
                  </h2>

                  <p className="mt-2 text-xs font-mono text-orange-200/90">
                    {activeTask.functionSignature}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#d6ccc2]">
                    {activeTask.problemStatement}
                  </p>

                  <div className="mt-3 rounded-lg border border-[#2a231e] bg-[#0b0a09] px-3 py-2 text-[11px] text-[#a69c91]">
                    <span className="font-semibold text-[#f4efe8]">Constraints: </span>
                    {activeTask.constraints}
                  </div>
                </div>

                {/* Test Cases Preview */}
                <div className="rounded-xl border border-[#26201c] bg-[#100e0c] p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#a69c91]">
                    Test Cases ({activeTask.testCases.length})
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {activeTask.testCases.map((tc, idx) => {
                      const tr = activeSubmission?.testResults[idx];
                      return (
                        <div
                          key={tc.label}
                          className={`rounded-lg border p-3 text-xs ${
                            tr
                              ? tr.passed
                                ? 'border-emerald-500/45 bg-emerald-500/10'
                                : 'border-rose-500/45 bg-rose-500/10'
                              : 'border-[#26201c] bg-[#0b0a09]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-semibold">
                            <span className="text-[#f4efe8]">
                              #{idx + 1} · {tc.label}
                            </span>
                            {tr && (
                              <span
                                className={`inline-flex items-center gap-1 font-bold ${
                                  tr.passed ? 'text-emerald-300' : 'text-rose-300'
                                }`}
                              >
                                {tr.passed ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Passed
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-3.5 w-3.5" />
                                    Failed
                                  </>
                                )}
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 space-y-1 font-mono text-[11px] text-[#cfc5ba]">
                            <div className="whitespace-pre-wrap break-all">
                              <span className="text-[#8c8277]">Input: </span>
                              {tc.input}
                            </div>
                            <div className="whitespace-pre-wrap break-all">
                              <span className="text-[#8c8277]">Expected: </span>
                              <span className="text-emerald-200">{tc.expected}</span>
                            </div>
                            {tr && (
                              <div className="whitespace-pre-wrap break-all">
                                <span className="text-[#8c8277]">Actual: </span>
                                <span className={tr.passed ? 'text-emerald-300' : 'text-rose-300'}>
                                  {tr.actual || '(empty)'}
                                </span>
                              </div>
                            )}
                            {tr?.error && (
                              <div className="pt-0.5 text-rose-300">{tr.error}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Hints & Topic Guide */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setShowHintFor((prev) => ({
                        ...prev,
                        [activeQuestion.id]: !prev[activeQuestion.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#342b23] bg-[#181411] px-3 py-2 text-xs font-medium text-[#d6ccc2] hover:border-amber-500/50 hover:text-amber-200"
                  >
                    <Lightbulb className="h-3.5 w-3.5 text-amber-400" />
                    <span>{showHintFor[activeQuestion.id] ? 'Hide Hint' : 'Show Hint'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onAskCopilot(
                        `Give me a concise hint (no full solution) for this ${activeTask.language === 'cpp' ? 'C++20' : 'JavaScript'} contest problem "${activeQuestion.concept}": ${activeTask.problemStatement}`,
                        'hint'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#342b23] bg-[#181411] px-3 py-2 text-xs font-medium text-orange-200 hover:border-orange-500/50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                    <span>AI Hint</span>
                  </button>
                  {activeQuestion.topicTag && CF_TOPIC_GUIDES[activeQuestion.topicTag] && (
                    <a
                      href={CF_TOPIC_GUIDES[activeQuestion.topicTag].guideUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#342b23] bg-[#181411] px-3 py-2 text-xs font-medium text-sky-200 hover:border-sky-500/45"
                    >
                      <BookOpen className="h-3.5 w-3.5 text-sky-400" />
                      <span>Guide</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>

                {showHintFor[activeQuestion.id] && (
                  <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
                    <strong className="font-semibold text-amber-300">Hint:</strong> {activeQuestion.hint}
                  </div>
                )}
              </div>

              {/* Right: Code Editor + Test/Submit Controls + Verdict */}
              <div className="flex flex-col gap-4 lg:col-span-7">
                <div className="overflow-hidden rounded-xl border border-[#2c251f] bg-[#0b0a09]">
                  <div className="flex items-center justify-between border-b border-[#241e19] bg-[#120f0d] px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <Code2 className="h-4 w-4 text-orange-400" />
                      <span className="font-mono text-xs font-bold text-[#f4efe8]">
                        {activeTask.language === 'cpp' ? 'solution.cpp (C++20)' : 'solution.js (JavaScript)'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCurrentCode(activeTask.starterCode)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#312822] bg-[#181411] px-2.5 py-1 text-[11px] font-medium text-[#a69c91] hover:text-[#f4efe8]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset Code</span>
                    </button>
                  </div>

                  <textarea
                    value={currentCode}
                    onChange={(e) => setCurrentCode(e.target.value)}
                    onKeyDown={handleEditorKeyDown}
                    spellCheck={false}
                    aria-label="Contest code editor"
                    className="h-[340px] w-full resize-y bg-[#0b0a09] p-4 font-mono text-xs leading-relaxed text-[#f4efe8] focus:outline-none sm:text-[13px]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#241e19] bg-[#120f0d] px-4 py-3">
                    <span className="text-[11px] text-[#8c8277] tabular-nums">
                      {currentCode.split('\n').length} lines ·{' '}
                      {activeTask.language === 'cpp' ? 'Checked by server judge' : 'Runs in isolated JS sandbox'}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={Boolean(judgingId)}
                        onClick={() => void handleJudgeCode('test')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#3b3028] bg-[#1b1613] px-4 py-2 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 disabled:opacity-50"
                      >
                        {judgingId === activeQuestion.id && lastRunMode === 'test' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
                        ) : (
                          <Play className="h-3.5 w-3.5 text-orange-400" />
                        )}
                        <span>Test Code</span>
                      </button>

                      <button
                        type="button"
                        disabled={Boolean(judgingId)}
                        onClick={() => void handleJudgeCode('submit')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-[#03190f] transition-colors hover:bg-emerald-400 disabled:opacity-50"
                      >
                        {judgingId === activeQuestion.id && lastRunMode === 'submit' ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                        <span>Submit Code</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Error Alert */}
                {judgeError && (
                  <div className="rounded-xl border border-rose-500/50 bg-rose-500/12 px-4 py-3 text-xs text-rose-200">
                    <strong className="font-bold">Judge Error:</strong> {judgeError}
                  </div>
                )}

                {/* Verdict Banner: Green ACCEPTED or Red FAILED */}
                {activeSubmission && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-xl border p-4 sm:p-5 ${
                      activeSubmission.verdict === 'accepted'
                        ? 'border-emerald-500/70 bg-emerald-500/14 text-emerald-100'
                        : 'border-rose-500/65 bg-rose-500/12 text-rose-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {activeSubmission.verdict === 'accepted' ? (
                          <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="h-6 w-6 text-rose-400 shrink-0" />
                        )}
                        <div>
                          <div
                            className={`text-lg font-extrabold tracking-tight ${
                              activeSubmission.verdict === 'accepted'
                                ? 'text-emerald-300'
                                : 'text-rose-300'
                            }`}
                          >
                            {activeSubmission.verdict === 'accepted' ? 'Accepted' : 'Failed'}
                            {activeSubmission.verdict === 'failed' &&
                              activeSubmission.statusLabel !== 'Failed' && (
                                <span className="ml-2 text-xs font-semibold text-rose-200/90">
                                  ({activeSubmission.statusLabel})
                                </span>
                              )}
                          </div>
                          <div className="text-xs opacity-90 tabular-nums">
                            {activeSubmission.passedCount} / {activeSubmission.totalTests} test cases passed
                          </div>
                        </div>
                      </div>
                      {activeSubmission.verdict === 'accepted' && (
                        <span className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-200 tabular-nums">
                          +{activeQuestion.points} pts
                        </span>
                      )}
                    </div>

                    {activeSubmission.summary && (
                      <p className="mt-3 text-xs leading-relaxed opacity-95">
                        {activeSubmission.summary}
                      </p>
                    )}
                    {activeSubmission.feedback && (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#f4efe8]/85">
                        <strong>Feedback:</strong> {activeSubmission.feedback}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* CONCEPT CHECK (MULTIPLE CHOICE) PANE */}
          {solvePane === 'quiz' && (
            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-xs font-bold text-orange-400">
                  Concept Check Q{currentIndex + 1} of 5
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${difficultyStyle(
                    activeQuestion.difficulty
                  )}`}
                >
                  {activeQuestion.difficulty}
                </span>
                <span className="text-xs text-[#a69c91]">· {activeQuestion.concept}</span>
              </div>

              <h2 className="mt-3 text-base font-semibold leading-relaxed text-[#f4efe8] sm:text-lg">
                {activeQuestion.question}
              </h2>

              {activeQuestion.codeSnippet && (
                <pre className="mt-4 overflow-x-auto rounded-xl border border-[#2c251f] bg-[#0b0a09] p-4 font-mono text-xs leading-relaxed text-orange-100">
                  <code>{activeQuestion.codeSnippet}</code>
                </pre>
              )}

              <div className="mt-5 grid gap-3">
                {activeQuestion.options.map((opt, optIdx) => {
                  const selected = answers[activeQuestion.id] === optIdx;
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [activeQuestion.id]: optIdx }))
                      }
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors ${
                        selected
                          ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                          : 'border-[#2b241f] bg-[#100e0c] text-[#d6ccc2] hover:border-[#493d33] hover:bg-[#171310]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                          selected
                            ? 'bg-orange-500 text-[#0c0b0a]'
                            : 'bg-[#221c18] text-[#a69c91]'
                        }`}
                      >
                        {OPTION_LETTERS[optIdx]}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Confirm unfinished round banner */}
          {confirmUnanswered && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/45 bg-amber-500/10 px-4 py-3 text-xs text-amber-100">
              <span>
                Currently {acceptedTodayCount}/5 Accepted by code ({answeredQuizCount}/5 concept checks answered). Finish round now?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmUnanswered(false)}
                  className="rounded-lg border border-[#3a3028] bg-[#161210] px-3 py-1.5 font-medium text-[#f4efe8]"
                >
                  Keep Coding
                </button>
                <button
                  type="button"
                  onClick={finalizeContestRound}
                  className="rounded-lg bg-orange-500 px-3 py-1.5 font-bold text-[#0c0b0a]"
                >
                  Finish Round
                </button>
              </div>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#241f1b] pt-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => openProblemAt(Math.max(0, currentIndex - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2f2720] bg-[#181411] px-4 py-2 text-xs font-semibold text-[#f4efe8] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous Problem</span>
            </button>

            <div className="flex items-center gap-2.5">
              {currentIndex < contest.questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => openProblemAt(Math.min(contest.questions.length - 1, currentIndex + 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#3a3027] bg-[#1d1814] px-4 py-2 text-xs font-semibold text-[#f4efe8] hover:border-orange-500/45"
                >
                  <span>Next Problem</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  if (acceptedTodayCount < 5 && answeredQuizCount < 5) {
                    setConfirmUnanswered(true);
                  } else {
                    finalizeContestRound();
                  }
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2 text-xs font-bold text-[#0c0b0a] transition-colors hover:bg-orange-400"
              >
                <Trophy className="h-4 w-4" />
                <span>Finish Contest</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* MODE: REVIEW */}
      {mode === 'review' && reviewRecord && (
        <section className="rounded-2xl border border-[#2a241f] bg-[#141210]/95 p-5 sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[#241f1b] pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Contest Summary · {profMeta.title}
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[#f4efe8] tabular-nums">
                {reviewRecord.correctCount} / {reviewRecord.totalQuestions} Solved ({reviewRecord.score}%)
              </h2>
              <p className="mt-1 text-xs text-[#a69c91] tabular-nums">
                Time: {formatDurationSec(reviewRecord.durationSec)} · Contest Score: {reviewRecord.bestPoints} pts · Round #{reviewRecord.roundNumber}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMode('overview')}
                className="rounded-xl border border-[#342b23] bg-[#191512] px-4 py-2 text-xs font-semibold text-[#f4efe8] hover:border-orange-500/45"
              >
                Back to Arena
              </button>
              <button
                type="button"
                onClick={startContest}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-[#0c0b0a] hover:bg-orange-400"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Keep Solving</span>
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {contest.questions.map((q, idx) => {
              const sub = getSubmission(q.id);
              const accepted = sub?.verdict === 'accepted';
              const failed = sub?.verdict === 'failed';
              const quizCorrect = reviewRecord.answers[q.id] === q.correctIndex;
              const topicGuide = q.topicTag ? CF_TOPIC_GUIDES[q.topicTag] : undefined;
              return (
                <div
                  key={q.id}
                  className={`rounded-xl border p-4 ${
                    accepted || quizCorrect
                      ? 'border-emerald-500/45 bg-emerald-500/8'
                      : failed
                        ? 'border-rose-500/40 bg-rose-500/8'
                        : 'border-[#26201c] bg-[#100e0c]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {accepted || quizCorrect ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : failed ? (
                        <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                      ) : (
                        <Code2 className="h-4 w-4 text-[#8c8277] shrink-0" />
                      )}
                      <span className="font-mono text-xs font-bold text-[#f4efe8]">
                        Q{idx + 1} · {q.concept}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${difficultyStyle(
                          q.difficulty
                        )}`}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold ${
                          accepted
                            ? 'text-emerald-300'
                            : failed
                              ? 'text-rose-300'
                              : quizCorrect
                                ? 'text-emerald-300'
                                : 'text-[#8c8277]'
                        }`}
                      >
                        {accepted
                          ? 'Accepted'
                          : failed
                            ? `Failed (${sub?.statusLabel})`
                            : quizCorrect
                              ? 'Concept Passed'
                              : 'Not Submitted'}
                      </span>
                      <button
                        type="button"
                        onClick={() => openProblemAt(idx)}
                        className="rounded-lg border border-[#362d26] bg-[#171310] px-2.5 py-1 text-[11px] font-medium text-[#f4efe8] hover:border-orange-500/45"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#cfc5ba]">{q.explanation}</p>
                  {topicGuide && (
                    <a
                      href={topicGuide.guideUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 hover:text-sky-200"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>{topicGuide.guideLabel}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent Contest History */}
      <section className="rounded-2xl border border-[#241f1b] bg-[#141210]/85 p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#f4efe8]">Recent Contest History</h2>
          <span className="text-xs text-[#8c8277] tabular-nums">
            {stats.totalQuestionsSolved} total problems solved
          </span>
        </div>

        {historyList.length === 0 ? (
          <p className="mt-3 text-sm text-[#8c8277]">
            No daily contests finished yet. Open any problem above, write your solution, and click Submit Code.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#241f1b] text-[#8c8277]">
                  <th className="pb-2.5 pr-4 font-medium">Date</th>
                  <th className="pb-2.5 pr-4 font-medium">Round</th>
                  <th className="pb-2.5 pr-4 font-medium">Profession</th>
                  <th className="pb-2.5 pr-4 font-medium">Result</th>
                  <th className="pb-2.5 pr-4 font-medium">Score</th>
                  <th className="pb-2.5 font-medium">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1d1815]">
                {historyList.map((rec) => (
                  <tr key={rec.contestKey} className="text-[#d6ccc2]">
                    <td className="py-2.5 pr-4 font-mono tabular-nums">{rec.dateKey}</td>
                    <td className="py-2.5 pr-4 tabular-nums">#{rec.roundNumber}</td>
                    <td className="py-2.5 pr-4">{PROFESSION_CATALOG[rec.pathId].shortTitle}</td>
                    <td className="py-2.5 pr-4 font-semibold tabular-nums">
                      {rec.correctCount}/{rec.totalQuestions}
                    </td>
                    <td
                      className={`py-2.5 pr-4 font-semibold tabular-nums ${
                        rec.score >= 80
                          ? 'text-emerald-300'
                          : rec.score >= 60
                            ? 'text-amber-300'
                            : 'text-rose-300'
                      }`}
                    >
                      {rec.score}%
                    </td>
                    <td className="py-2.5 font-mono tabular-nums">
                      {formatDurationSec(rec.durationSec)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
