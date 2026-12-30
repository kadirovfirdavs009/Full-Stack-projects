import { useEffect, useMemo, useRef, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Code2,
  Copy,
  Download,
  ExternalLink,
  HardDrive,
  ListChecks,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  Square,
  Upload,
  WifiOff,
  XCircle,
} from 'lucide-react';
import type {
  ContestTestResult,
  ProblemsetLanguage,
  ProblemsetSubmission,
  UserState,
} from '../types/app';
import { CF_TOPIC_GUIDES } from '../data/codeforcesTopics';
import { LANGUAGE_BY_ID, PROBLEMSET_LANGUAGES } from '../data/problemsetLanguages';
import {
  buildOfflinePackJson,
  getAllOfflineDetailIds,
  importOfflinePackJson,
  installBundledOfflineDetails,
  loadBundledOfflineDetailsMap,
  loadOfflineProblemDetails,
  loadOfflineProblemList,
  saveOfflineProblemDetails,
  saveOfflineProblemDetailsBatch,
  saveOfflineProblemList,
  type OfflineProblemDetails,
  type OfflineProblemItem,
} from '../utils/offlineProblemsDb';
import type { CopilotAgentMode } from './GeminiCopilot';

type CfProblemItem = OfflineProblemItem;
type ProblemDetails = OfflineProblemDetails;

interface ProblemsetViewProps {
  state: UserState;
  onSaveSubmission: (submission: ProblemsetSubmission, isFirstAccepted: boolean) => void;
  onAskCopilot: (prompt: string, mode?: CopilotAgentMode) => void;
}

const PAGE_SIZE = 50;

type DifficultyBucket = 'all' | '800-1000' | '1100-1300' | '1400-1600' | '1700-1900' | '2000-2400' | '2500+';
type StatusFilter = 'all' | 'offline' | 'accepted' | 'failed' | 'unsolved';
type SortMode = 'rating-asc' | 'rating-desc' | 'solved-desc';

function ratingBadgeClass(rating: number): string {
  if (rating <= 1100) return 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300';
  if (rating <= 1400) return 'border-sky-500/35 bg-sky-500/12 text-sky-300';
  if (rating <= 1700) return 'border-amber-500/35 bg-amber-500/12 text-amber-300';
  if (rating <= 2100) return 'border-orange-500/40 bg-orange-500/15 text-orange-300';
  return 'border-rose-500/45 bg-rose-500/15 text-rose-300';
}

function matchesBucket(rating: number, bucket: DifficultyBucket): boolean {
  if (bucket === 'all') return true;
  if (bucket === '800-1000') return rating >= 800 && rating <= 1000;
  if (bucket === '1100-1300') return rating >= 1100 && rating <= 1300;
  if (rating === 0) return false;
  if (bucket === '1400-1600') return rating >= 1400 && rating <= 1600;
  if (bucket === '1700-1900') return rating >= 1700 && rating <= 1900;
  if (bucket === '2000-2400') return rating >= 2000 && rating <= 2400;
  return rating >= 2500;
}

export function ProblemsetView({
  state,
  onSaveSubmission,
  onAskCopilot,
}: ProblemsetViewProps) {
  const [problems, setProblems] = useState<CfProblemItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [listSourceNote, setListSourceNote] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  // Offline download manager state
  const [cachedIds, setCachedIds] = useState<Set<string>>(() => new Set());
  const [downloading, setDownloading] = useState(false);
  const [dlDone, setDlDone] = useState(0);
  const [dlTotal, setDlTotal] = useState(0);
  const [dlMessage, setDlMessage] = useState<string | null>(null);
  const stopDownloadRef = useRef(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [search, setSearch] = useState('');
  const [bucket, setBucket] = useState<DifficultyBucket>('all');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('rating-asc');
  const [page, setPage] = useState(1);

  // Active problem solver state
  const [activeProblem, setActiveProblem] = useState<CfProblemItem | null>(null);
  const [details, setDetails] = useState<ProblemDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  const [language, setLanguage] = useState<ProblemsetLanguage>('cpp');
  const [codeDrafts, setCodeDrafts] = useState<Record<string, string>>({});
  const [judging, setJudging] = useState(false);
  const [lastRunMode, setLastRunMode] = useState<'test' | 'submit' | null>(null);
  const [judgeError, setJudgeError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const detailsCacheRef = useRef<Map<string, ProblemDetails>>(new Map());

  // Track browser online / offline status live
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Load saved offline problem IDs from IndexedDB and auto-install bundled 1,000 full statements
  useEffect(() => {
    let active = true;
    void (async () => {
      const ids = await getAllOfflineDetailIds().catch(() => [] as string[]);
      if (!active) return;
      if (ids.length >= 1000) {
        setCachedIds(new Set(ids));
        return;
      }
      // Automatically install all 1,000 bundled real statements into IndexedDB (instant, offline-ready!)
      const installedIds = await installBundledOfflineDetails().catch(() => [] as string[]);
      if (!active) return;
      if (installedIds.length > 0) {
        const merged = new Set([...ids, ...installedIds]);
        setCachedIds(merged);
        setDlMessage(
          `All ${installedIds.length} real problems with descriptions, Input/Output specs & 5 sample cases are ready offline.`
        );
      } else {
        setCachedIds(new Set(ids));
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Offline-first problem list loader: v2 IndexedDB -> bundled /offline-problemset.json -> live API
  const fetchProblems = async (forceRefresh = false) => {
    if (forceRefresh) setRefreshing(true);
    else setLoadingList(true);
    setListError(null);

    try {
      if (!forceRefresh) {
        const localRec = await loadOfflineProblemList().catch(() => null);
        if (localRec?.problems?.length && localRec.version === 2) {
          setProblems(localRec.problems);
          setListSourceNote(`1,000 full problems offline`);
          setLoadingList(false);
          return;
        }
        // Load bundled v2 local JSON immediately (works 100% offline & matches full-details bundle!)
        const bundledResp = await fetch('/offline-problemset.json').catch(() => null);
        if (bundledResp?.ok) {
          const bundled = (await bundledResp.json()) as {
            version?: number;
            problems?: CfProblemItem[];
          };
          if (Array.isArray(bundled.problems) && bundled.problems.length > 0) {
            setProblems(bundled.problems);
            setListSourceNote(`Bundled offline (${bundled.problems.length} full problems)`);
            void saveOfflineProblemList(bundled.problems, bundled.version || 2).catch(() => {});
            setLoadingList(false);
            return;
          }
        }
      }

      // Live refresh from server API (falls back to bundled JSON on server too)
      const resp = await fetch(
        forceRefresh ? '/api/codeforces/problems?refresh=1' : '/api/codeforces/problems'
      );
      const data = (await resp.json()) as {
        problems?: CfProblemItem[];
        error?: string;
        offlineFallback?: boolean;
      };
      if (!resp.ok || !Array.isArray(data.problems)) {
        throw new Error(data.error || 'Could not load problems right now.');
      }
      setProblems(data.problems);
      await saveOfflineProblemList(data.problems, forceRefresh ? 3 : 2).catch(() => {});
      setListSourceNote(
        data.offlineFallback
          ? `Offline bundle (${data.problems.length} problems)`
          : `Synced & saved offline (${data.problems.length} problems)`
      );
    } catch (err) {
      // Final fallback: bundled local file
      try {
        const bundledResp = await fetch('/offline-problemset.json');
        if (bundledResp.ok) {
          const bundled = (await bundledResp.json()) as { problems?: CfProblemItem[] };
          if (Array.isArray(bundled.problems) && bundled.problems.length > 0) {
            setProblems(bundled.problems);
            setListSourceNote(`Offline bundle (${bundled.problems.length} problems)`);
            void saveOfflineProblemList(bundled.problems, 2).catch(() => {});
            return;
          }
        }
      } catch {
        // Ignore
      }
      setListError(err instanceof Error ? err.message : 'Unable to load problemset.');
    } finally {
      setLoadingList(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchProblems(false);
  }, []);

  // Download full problem statements + 5 sample cases (bundled pack first, then server fallback)
  const startOfflineDownload = async (limit: number) => {
    if (downloading || problems.length === 0) return;

    // Fast path: install all 1,000 real bundled statements straight from local asset first
    const bundledMap = await loadBundledOfflineDetailsMap().catch(() => null);
    let workingCached = new Set(cachedIds);
    if (bundledMap) {
      const missingBundled = problems
        .filter((p) => !workingCached.has(p.id) && bundledMap[p.id])
        .map((p) => bundledMap[p.id]);
      if (missingBundled.length > 0) {
        await saveOfflineProblemDetailsBatch(missingBundled);
        for (const d of missingBundled) {
          detailsCacheRef.current.set(d.id, d);
          workingCached.add(d.id);
        }
        setCachedIds(new Set(workingCached));
      }
    }

    const missing = problems.filter((p) => !workingCached.has(p.id));
    if (missing.length === 0) {
      setDlMessage('All 1,000 full problem statements & 5 sample cases are downloaded offline!');
      return;
    }

    const targets = missing.slice(0, limit);
    stopDownloadRef.current = false;
    setDownloading(true);
    setDlDone(0);
    setDlTotal(targets.length);
    setDlMessage(`Downloading ${targets.length} problem statements + 5 samples each…`);

    const BATCH_SIZE = 4;
    let savedCount = 0;
    let failedCount = 0;

    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
      if (stopDownloadRef.current) {
        setDlMessage(`Paused at ${savedCount}/${targets.length} saved (${cachedIds.size + savedCount} total offline).`);
        break;
      }

      const chunk = targets.slice(i, i + BATCH_SIZE);
      try {
        const resp = await fetch('/api/problemset/details-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ problems: chunk }),
        });
        const data = (await resp.json()) as {
          details?: ProblemDetails[];
          errors?: { id: string; error: string }[];
          error?: string;
        };

        if (!resp.ok) {
          throw new Error(data.error || `Server error (${resp.status})`);
        }

        const items = Array.isArray(data.details) ? data.details : [];
        if (items.length > 0) {
          await saveOfflineProblemDetailsBatch(items);
          for (const d of items) detailsCacheRef.current.set(d.id, d);
          setCachedIds((prev) => {
            const next = new Set(prev);
            for (const d of items) next.add(d.id);
            return next;
          });
          savedCount += items.length;
        }
        failedCount += Array.isArray(data.errors) ? data.errors.length : 0;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Download paused due to network error.';
        setDlMessage(`Saved ${savedCount}/${targets.length}. Stopped: ${msg}`);
        setDownloading(false);
        return;
      }

      setDlDone(Math.min(targets.length, i + chunk.length));
      // Gentle pause to respect rate limits cleanly
      await new Promise((r) => window.setTimeout(r, 350));
    }

    if (!stopDownloadRef.current) {
      setDlMessage(
        failedCount > 0
          ? `Downloaded ${savedCount} problems offline (${failedCount} skipped — retry anytime).`
          : `Downloaded ${savedCount} problems with 5 samples each for offline study!`
      );
    }
    setDownloading(false);
  };

  const handleExportOfflinePack = async () => {
    try {
      const { json, totalProblems, totalDetails } = await buildOfflinePackJson(problems);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `itguide-offline-problems-${totalDetails}full.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDlMessage(
        `Exported ${totalProblems} problem index + ${totalDetails} full statements to your device.`
      );
    } catch (err) {
      setDlMessage(err instanceof Error ? err.message : 'Could not export offline pack.');
    }
  };

  const handleImportOfflinePack = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const { problemsCount, detailsCount } = await importOfflinePackJson(text);
      const [localRec, ids] = await Promise.all([
        loadOfflineProblemList().catch(() => null),
        getAllOfflineDetailIds().catch(() => [] as string[]),
      ]);
      if (localRec?.problems?.length) setProblems(localRec.problems);
      setCachedIds(new Set(ids));
      setDlMessage(
        `Imported ${problemsCount} problem index & ${detailsCount} full problem statements offline!`
      );
    } catch (err) {
      setDlMessage(err instanceof Error ? err.message : 'Could not import offline pack.');
    }
  };

  // Load individual problem details: Memory -> IndexedDB -> Server (and auto-save offline)
  const loadProblemDetails = async (problem: CfProblemItem) => {
    const memHit = detailsCacheRef.current.get(problem.id);
    if (memHit) {
      setDetails(memHit);
      setDetailsError(null);
      setLoadingDetails(false);
      return;
    }

    setLoadingDetails(true);
    setDetailsError(null);
    setDetails(null);

    try {
      const idbHit = await loadOfflineProblemDetails(problem.id).catch(() => null);
      if (idbHit) {
        detailsCacheRef.current.set(problem.id, idbHit);
        setDetails(idbHit);
        setLoadingDetails(false);
        return;
      }

      // Check bundled 1,000-problem offline pack before making any network request
      const bundledMap = await loadBundledOfflineDetailsMap().catch(() => null);
      const bundledHit = bundledMap?.[problem.id];
      if (bundledHit) {
        detailsCacheRef.current.set(problem.id, bundledHit);
        setDetails(bundledHit);
        void saveOfflineProblemDetails(bundledHit)
          .then(() => {
            setCachedIds((prev) => {
              const next = new Set(prev);
              next.add(bundledHit.id);
              return next;
            });
          })
          .catch(() => {});
        setLoadingDetails(false);
        return;
      }

      if (!navigator.onLine) {
        setDetailsError(
          'You are currently offline and this problem statement was not downloaded yet. Use the required topic guides below and draft your code offline!'
        );
        setLoadingDetails(false);
        return;
      }

      const resp = await fetch('/api/problemset/details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: problem.id,
          name: problem.name,
          rating: problem.rating,
          tags: problem.tags,
        }),
      });
      const data = (await resp.json()) as { details?: ProblemDetails; error?: string };
      if (!resp.ok || !data.details) {
        throw new Error(data.error || 'Could not load problem statement.');
      }
      detailsCacheRef.current.set(problem.id, data.details);
      setDetails(data.details);
      // Automatically persist for offline access next time
      void saveOfflineProblemDetails(data.details)
        .then(() => {
          setCachedIds((prev) => {
            const next = new Set(prev);
            next.add(data.details!.id);
            return next;
          });
        })
        .catch(() => {});
    } catch (err) {
      setDetailsError(err instanceof Error ? err.message : 'Could not load problem statement.');
    } finally {
      setLoadingDetails(false);
    }
  };

  const openProblem = (problem: CfProblemItem) => {
    setActiveProblem(problem);
    setJudgeError(null);
    setLastRunMode(null);
    setExpandedTopic(problem.tags[0] ?? null);
    const saved = state.problemsetSubmissions[problem.id];
    if (saved) setLanguage(saved.language);
    void loadProblemDetails(problem);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of problems) {
      for (const tag of p.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag, count]) => ({ tag, count }));
  }, [problems]);

  const acceptedCount = useMemo(
    () =>
      Object.values(state.problemsetSubmissions).filter((s) => s.verdict === 'accepted').length,
    [state.problemsetSubmissions]
  );

  const attemptedCount = useMemo(
    () => Object.keys(state.problemsetSubmissions).length,
    [state.problemsetSubmissions]
  );

  const filteredProblems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = problems.filter((p) => {
      if (!matchesBucket(p.rating, bucket)) return false;
      if (selectedTag !== 'all' && !p.tags.includes(selectedTag)) return false;
      if (statusFilter === 'offline' && !cachedIds.has(p.id)) return false;
      const sub = state.problemsetSubmissions[p.id];
      if (statusFilter === 'accepted' && sub?.verdict !== 'accepted') return false;
      if (statusFilter === 'failed' && sub?.verdict !== 'failed') return false;
      if (statusFilter === 'unsolved' && sub?.verdict === 'accepted') return false;
      if (q) {
        const hay = `${p.id} ${p.name} ${p.tags.join(' ')} ${p.rating}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortMode === 'rating-desc') {
      return [...list].sort((a, b) => b.rating - a.rating || b.solvedCount - a.solvedCount);
    }
    if (sortMode === 'solved-desc') {
      return [...list].sort((a, b) => b.solvedCount - a.solvedCount || a.rating - b.rating);
    }
    return [...list].sort((a, b) => a.rating - b.rating || b.solvedCount - a.solvedCount);
  }, [problems, search, bucket, selectedTag, statusFilter, sortMode, state.problemsetSubmissions, cachedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredProblems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, bucket, selectedTag, statusFilter, sortMode]);

  const activeDraftKey = activeProblem ? `${activeProblem.id}:${language}` : '';
  const activeSavedSub = activeProblem ? state.problemsetSubmissions[activeProblem.id] ?? null : null;
  const currentLangMeta = LANGUAGE_BY_ID[language];

  const currentCode = activeProblem
    ? codeDrafts[activeDraftKey] ??
      (activeSavedSub?.language === language ? activeSavedSub.code : undefined) ??
      currentLangMeta.starterCode(activeProblem.id, activeProblem.name)
    : '';

  const setCurrentCode = (next: string) => {
    if (!activeDraftKey) return;
    setCodeDrafts((prev) => ({ ...prev, [activeDraftKey]: next }));
  };

  const handleEditorKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const indent = language === 'go' ? '\t' : '    ';
      const next = currentCode.slice(0, start) + indent + currentCode.slice(end);
      setCurrentCode(next);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + indent.length;
      });
    }
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1500);
    } catch {
      // Ignore clipboard failures cleanly
    }
  };

  const handleJudge = async (runMode: 'test' | 'submit') => {
    if (!activeProblem || !details || judging) return;
    if (!navigator.onLine) {
      setJudgeError(
        'You are offline right now. Your code is saved safely in this browser — reconnect to run the online code judge.'
      );
      return;
    }
    setJudging(true);
    setLastRunMode(runMode);
    setJudgeError(null);
    const alreadyAccepted = state.problemsetSubmissions[activeProblem.id]?.verdict === 'accepted';

    try {
      const resp = await fetch('/api/problemset/judge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          mode: runMode,
          problemTitle: `${activeProblem.id} — ${activeProblem.name}`,
          description: details.description,
          inputSpec: details.inputSpec,
          outputSpec: details.outputSpec,
          samples: details.samples.map((s) => ({ input: s.input, output: s.output })),
          code: currentCode,
        }),
      });
      const data = (await resp.json()) as {
        error?: string;
        verdict?: string;
        statusLabel?: string;
        summary?: string;
        feedback?: string;
        timeComplexity?: string;
        testResults?: ContestTestResult[];
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Could not judge your code right now.');
      }

      const testResults = Array.isArray(data.testResults) ? data.testResults : [];
      const passedCount = testResults.filter((r) => r.passed).length;
      const totalTests = testResults.length || details.samples.length;
      const verdict = data.verdict === 'Accepted' ? 'accepted' : 'failed';

      const submission: ProblemsetSubmission = {
        problemId: activeProblem.id,
        problemName: activeProblem.name,
        rating: activeProblem.rating,
        language,
        code: currentCode,
        verdict,
        statusLabel: data.statusLabel || (verdict === 'accepted' ? 'Accepted' : 'Failed'),
        summary:
          data.summary ||
          (verdict === 'accepted'
            ? `Accepted! Passed all ${totalTests}/${totalTests} samples.`
            : 'Failed: one or more sample tests did not match.'),
        feedback: data.feedback || '',
        timeComplexity: data.timeComplexity || '',
        passedCount,
        totalTests,
        testResults,
        submittedAt: new Date().toISOString(),
      };

      onSaveSubmission(submission, verdict === 'accepted' && !alreadyAccepted);
    } catch (err) {
      setJudgeError(err instanceof Error ? err.message : 'Unexpected judge error.');
    } finally {
      setJudging(false);
    }
  };

  // ======================== WORKSPACE VIEW (OPEN PROBLEM) ========================
  if (activeProblem) {
    const isAccepted = activeSavedSub?.verdict === 'accepted';
    const isFailed = activeSavedSub?.verdict === 'failed';
    const isSavedOffline = cachedIds.has(activeProblem.id);
    const requiredGuideTags = activeProblem.tags.filter((tag) => Boolean(CF_TOPIC_GUIDES[tag]));

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-[#2a241f] bg-[#141210]/95 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActiveProblem(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1a1512] px-3 py-2 text-xs font-semibold text-[#f4efe8] hover:border-orange-500/45"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Problemset</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-orange-400">
                  {activeProblem.id}
                </span>
                <h1 className="font-display text-lg font-bold text-[#f4efe8] sm:text-xl">
                  {activeProblem.name}
                </h1>
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${ratingBadgeClass(
                    activeProblem.rating
                  )}`}
                >
                  {activeProblem.rating}
                </span>
                {isSavedOffline && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/12 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                    <HardDrive className="h-3 w-3" />
                    Offline Ready
                  </span>
                )}
                {isAccepted && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/60 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Accepted
                  </span>
                )}
                {isFailed && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/55 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
                    <XCircle className="h-3.5 w-3.5" />
                    Failed ({activeSavedSub.statusLabel})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeProblem.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1a1512] px-3 py-2 text-xs font-medium text-[#d6ccc2] hover:border-sky-500/45 hover:text-sky-200"
              >
                <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                <span>Original Source</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  onAskCopilot(
                    `Help me understand the approach and edge cases (no full solution) for Codeforces problem ${activeProblem.id} "${activeProblem.name}" (rating ${activeProblem.rating}, tags: ${activeProblem.tags.join(', ')}).`,
                    'hint'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1a1512] px-3 py-2 text-xs font-semibold text-orange-200 hover:border-orange-500/50"
              >
                <Sparkles className="h-3.5 w-3.5 text-orange-400" />
                <span>AI Hint</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* LEFT: Description, Input/Output, 5 Samples, Required Topics */}
          <div className="space-y-4 lg:col-span-6">
            {loadingDetails && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-[#2a241f] bg-[#141210]/90 py-16 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-orange-400" />
                <p className="mt-3 text-sm font-medium text-[#f4efe8]">
                  Loading description, input/output rules &amp; 5 sample cases…
                </p>
                <p className="mt-1 text-xs text-[#8c8277]">
                  Saved straight to your device for offline use.
                </p>
              </div>
            )}

            {detailsError && !loadingDetails && (
              <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-100">
                <div className="flex items-center gap-2 font-bold">
                  <WifiOff className="h-4 w-4 text-amber-300" />
                  <span>Full statement not cached yet</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-amber-100/90">{detailsError}</p>
                {isOnline && (
                  <button
                    type="button"
                    onClick={() => void loadProblemDetails(activeProblem)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-[#0c0b0a]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Download</span>
                  </button>
                )}
              </div>
            )}

            {details && !loadingDetails && (
              <>
                <div className="rounded-2xl border border-[#26201c] bg-[#12100e] p-5 space-y-4">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#a69c91]">
                    <span className="rounded-md border border-[#2e2620] bg-[#0b0a09] px-2.5 py-1 tabular-nums">
                      Time limit: <strong className="text-[#f4efe8]">{details.timeLimit}</strong>
                    </span>
                    <span className="rounded-md border border-[#2e2620] bg-[#0b0a09] px-2.5 py-1 tabular-nums">
                      Memory: <strong className="text-[#f4efe8]">{details.memoryLimit}</strong>
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xs font-bold uppercase tracking-wider text-orange-400">
                      Description
                    </h2>
                    <div className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#e6ddd3]">
                      {details.description}
                    </div>
                  </div>

                  <div className="border-t border-[#221d19] pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                      Input
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#d6ccc2]">
                      {details.inputSpec}
                    </p>
                  </div>

                  <div className="border-t border-[#221d19] pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Output
                    </h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#d6ccc2]">
                      {details.outputSpec}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#28221d] bg-[#0b0a09] px-3.5 py-2.5 text-xs text-[#a69c91]">
                    <strong className="text-[#f4efe8]">Constraints: </strong>
                    {details.constraints}
                  </div>
                </div>

                {/* 5 Sample Cases */}
                <div className="rounded-2xl border border-[#26201c] bg-[#12100e] p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-orange-400">
                      Sample Inputs &amp; Outputs ({details.samples.length})
                    </h2>
                    <span className="text-[11px] text-[#8c8277]">
                      All 5 checked on submit
                    </span>
                  </div>

                  <div className="mt-3 space-y-3">
                    {details.samples.map((s, idx) => {
                      const tr = activeSavedSub?.testResults[idx];
                      return (
                        <div
                          key={idx}
                          className={`rounded-xl border p-3.5 ${
                            tr
                              ? tr.passed
                                ? 'border-emerald-500/50 bg-emerald-500/10'
                                : 'border-rose-500/50 bg-rose-500/10'
                              : 'border-[#28221d] bg-[#0d0b0a]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-bold">
                            <span className="text-[#f4efe8]">Sample #{idx + 1}</span>
                            {tr && (
                              <span
                                className={`inline-flex items-center gap-1 ${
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

                          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                            <div>
                              <div className="flex items-center justify-between text-[10px] font-semibold uppercase text-[#8c8277]">
                                <span>Input</span>
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(s.input, `in-${idx}`)}
                                  className="inline-flex items-center gap-1 text-[#a69c91] hover:text-orange-300"
                                >
                                  <Copy className="h-3 w-3" />
                                  {copiedKey === `in-${idx}` ? 'Copied' : 'Copy'}
                                </button>
                              </div>
                              <pre className="mt-1 overflow-x-auto rounded-lg border border-[#241e1a] bg-[#080706] p-2.5 font-mono text-[11px] text-[#f4efe8] whitespace-pre-wrap">
                                {s.input}
                              </pre>
                            </div>
                            <div>
                              <div className="flex items-center justify-between text-[10px] font-semibold uppercase text-[#8c8277]">
                                <span>Expected Output</span>
                                <button
                                  type="button"
                                  onClick={() => void handleCopy(s.output, `out-${idx}`)}
                                  className="inline-flex items-center gap-1 text-[#a69c91] hover:text-orange-300"
                                >
                                  <Copy className="h-3 w-3" />
                                  {copiedKey === `out-${idx}` ? 'Copied' : 'Copy'}
                                </button>
                              </div>
                              <pre className="mt-1 overflow-x-auto rounded-lg border border-[#241e1a] bg-[#080706] p-2.5 font-mono text-[11px] text-emerald-200 whitespace-pre-wrap">
                                {s.output}
                              </pre>
                            </div>
                          </div>

                          {tr && (
                            <div className="mt-2 text-[11px] font-mono">
                              <span className="text-[#8c8277]">Your Output: </span>
                              <span className={tr.passed ? 'text-emerald-300' : 'text-rose-300'}>
                                {tr.actual || '(empty)'}
                              </span>
                              {tr.error && <div className="mt-1 text-rose-300">{tr.error}</div>}
                            </div>
                          )}

                          {s.explanation && (
                            <p className="mt-2 text-[11px] leading-relaxed text-[#a69c91]">
                              <strong className="text-[#d6ccc2]">Explanation:</strong> {s.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Required Topics (Always available offline from CF_TOPIC_GUIDES) */}
            <div className="rounded-2xl border border-[#26201c] bg-[#12100e] p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-400">
                <BookOpen className="h-4 w-4" />
                <span>Topics Required to Solve This Problem</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(details?.requiredTopics ?? activeProblem.tags).map((topic) => (
                  <span
                    key={topic}
                    className="rounded-lg border border-[#342b23] bg-[#191512] px-2.5 py-1 text-[11px] font-semibold text-[#e6ddd3]"
                  >
                    {topic}
                  </span>
                ))}
              </div>

              {requiredGuideTags.length > 0 && (
                <div className="mt-4 space-y-2">
                  {requiredGuideTags.map((tag) => {
                    const guide = CF_TOPIC_GUIDES[tag];
                    const open = expandedTopic === tag;
                    return (
                      <div
                        key={tag}
                        className="overflow-hidden rounded-xl border border-[#2b241f] bg-[#0e0c0a]"
                      >
                        <button
                          type="button"
                          onClick={() => setExpandedTopic(open ? null : tag)}
                          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold text-[#f4efe8] hover:bg-[#171310]"
                        >
                          <span>Study Guide: {guide.title}</span>
                          {open ? (
                            <ChevronUp className="h-4 w-4 text-orange-400" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#8c8277]" />
                          )}
                        </button>
                        {open && (
                          <div className="space-y-2 border-t border-[#221d19] p-3.5 text-xs text-[#cfc5ba]">
                            <p>{guide.recognize}</p>
                            <ul className="list-disc space-y-1 pl-4 text-[#b8aea3]">
                              {guide.strategy.map((line, i) => (
                                <li key={i}>{line}</li>
                              ))}
                            </ul>
                            <div className="text-[11px] text-orange-200/90">
                              <strong>Complexity:</strong> {guide.complexity}
                            </div>
                            <a
                              href={guide.guideUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300 hover:text-sky-200"
                            >
                              <span>{guide.guideLabel}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Coding Space with Programming Language Dropdown in Top-Right Corner */}
          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#2c251f] bg-[#0b0a09] lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#241e19] bg-[#120f0d] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Code2 className="h-4 w-4 text-orange-400" />
                  <span className="font-mono text-xs font-bold text-[#f4efe8]">
                    {currentLangMeta.fileName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label className="sr-only" htmlFor="problemset-language-select">
                    Programming language
                  </label>
                  <select
                    id="problemset-language-select"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as ProblemsetLanguage)}
                    className="rounded-lg border border-orange-500/45 bg-[#1b1613] px-2.5 py-1.5 text-xs font-semibold text-orange-200 focus:border-orange-400 focus:outline-none"
                  >
                    {PROBLEMSET_LANGUAGES.map((lang) => (
                      <option key={lang.id} value={lang.id} className="bg-[#141210] text-[#f4efe8]">
                        {lang.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentCode(
                        currentLangMeta.starterCode(activeProblem.id, activeProblem.name)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[#312822] bg-[#181411] px-2.5 py-1.5 text-[11px] font-medium text-[#a69c91] hover:text-[#f4efe8]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              <textarea
                value={currentCode}
                onChange={(e) => setCurrentCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                spellCheck={false}
                aria-label="Problemset code editor"
                className="h-[460px] w-full resize-y bg-[#0b0a09] p-4 font-mono text-xs leading-relaxed text-[#f4efe8] focus:outline-none sm:text-[13px]"
              />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#241e19] bg-[#120f0d] px-4 py-3">
                <span className="text-[11px] text-[#8c8277] tabular-nums">
                  {currentLangMeta.label} · {currentCode.split('\n').length} lines
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={judging || !details}
                    onClick={() => void handleJudge('test')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#3b3028] bg-[#1b1613] px-4 py-2 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 disabled:opacity-50"
                  >
                    {judging && lastRunMode === 'test' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-400" />
                    ) : (
                      <Play className="h-3.5 w-3.5 text-orange-400" />
                    )}
                    <span>Test Samples</span>
                  </button>

                  <button
                    type="button"
                    disabled={judging || !details}
                    onClick={() => void handleJudge('submit')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-[#03190f] transition-colors hover:bg-emerald-400 disabled:opacity-50"
                  >
                    {judging && lastRunMode === 'submit' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    <span>Submit Code</span>
                  </button>
                </div>
              </div>

              {judgeError && (
                <div className="border-t border-rose-500/40 bg-rose-500/12 px-4 py-3 text-xs text-rose-200">
                  <strong>Judge Error:</strong> {judgeError}
                </div>
              )}

              {activeSavedSub && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`border-t p-4 ${
                    activeSavedSub.verdict === 'accepted'
                      ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-100'
                      : 'border-rose-500/60 bg-rose-500/12 text-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {activeSavedSub.verdict === 'accepted' ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="h-6 w-6 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <div
                        className={`text-base font-extrabold ${
                          activeSavedSub.verdict === 'accepted'
                            ? 'text-emerald-300'
                            : 'text-rose-300'
                        }`}
                      >
                        {activeSavedSub.verdict === 'accepted' ? 'Accepted' : 'Failed'}
                        {activeSavedSub.verdict === 'failed' &&
                          activeSavedSub.statusLabel !== 'Failed' && (
                            <span className="ml-2 text-xs font-semibold opacity-90">
                              ({activeSavedSub.statusLabel})
                            </span>
                          )}
                      </div>
                      <div className="text-[11px] opacity-90 tabular-nums">
                        {activeSavedSub.passedCount}/{activeSavedSub.totalTests} samples passed ·{' '}
                        {LANGUAGE_BY_ID[activeSavedSub.language].label}
                        {activeSavedSub.timeComplexity ? ` · ${activeSavedSub.timeComplexity}` : ''}
                      </div>
                    </div>
                  </div>
                  {activeSavedSub.summary && (
                    <p className="mt-2.5 text-xs leading-relaxed opacity-95">
                      {activeSavedSub.summary}
                    </p>
                  )}
                  {activeSavedSub.feedback && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#f4efe8]/85">
                      <strong>Feedback:</strong> {activeSavedSub.feedback}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ======================== 1,000-PROBLEM LIST VIEW ========================
  const dlPct = dlTotal > 0 ? Math.round((dlDone / dlTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-2xl border border-[#2a241f] bg-[#141210]/90 p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-400">
              <ListChecks className="h-4 w-4" />
              <span>1,000-Problem Archive</span>
              {!isOnline && (
                <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/45 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 normal-case">
                  <WifiOff className="h-3 w-3" />
                  Offline Mode
                </span>
              )}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#f4efe8] sm:text-3xl">
              Problemset
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#a69c91]">
              All 1,000 real competitive programming problems—including full descriptions, Input/Output specs, constraints, required topics, and 5 sample test cases each—are downloaded and bundled for full offline use.
            </p>
          </div>

          <button
            type="button"
            disabled={refreshing || !isOnline}
            onClick={() => void fetchProblems(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#342b23] bg-[#1a1512] px-4 py-2.5 text-xs font-semibold text-[#f4efe8] hover:border-orange-500/45 disabled:opacity-50 self-start"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-orange-400 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Refreshing…' : 'Sync Online List'}</span>
          </button>
        </div>
      </section>

      {/* Offline Download Manager Card */}
      <section className="rounded-2xl border border-[#2c251f] bg-[#12100e]/95 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
              <HardDrive className="h-4 w-4" />
              <span>Offline Setup</span>
            </div>
            <p className="text-xs text-[#cfc5ba] tabular-nums">
              Index saved: <strong className="text-emerald-300">{problems.length}/1000</strong> · Full descriptions &amp; 5 samples saved offline:{' '}
              <strong className="text-sky-300">{cachedIds.size}/1000</strong>
              {listSourceNote ? <span className="text-[#8c8277]"> · {listSourceNote}</span> : null}
            </p>
            {dlMessage && <p className="text-[11px] text-orange-200/90">{dlMessage}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {downloading ? (
              <button
                type="button"
                onClick={() => {
                  stopDownloadRef.current = true;
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-200"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                <span>Stop ({dlDone}/{dlTotal})</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={!isOnline || cachedIds.size >= problems.length}
                  onClick={() => void startOfflineDownload(25)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#362d26] bg-[#1a1512] px-3 py-2 text-xs font-semibold text-[#f4efe8] hover:border-sky-500/50 disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" />
                  <span>+25 Offline</span>
                </button>
                <button
                  type="button"
                  disabled={!isOnline || cachedIds.size >= problems.length}
                  onClick={() => void startOfflineDownload(100)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#362d26] bg-[#1a1512] px-3 py-2 text-xs font-semibold text-[#f4efe8] hover:border-sky-500/50 disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5 text-sky-400" />
                  <span>+100 Offline</span>
                </button>
                <button
                  type="button"
                  disabled={!isOnline || cachedIds.size >= problems.length}
                  onClick={() => void startOfflineDownload(1000)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-[#05131c] hover:bg-sky-400 disabled:opacity-45"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download All 1,000</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => void handleExportOfflinePack()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#362d26] bg-[#171310] px-3 py-2 text-xs font-medium text-[#d6ccc2] hover:border-orange-500/45"
            >
              <Download className="h-3.5 w-3.5 text-orange-400" />
              <span>Save File</span>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#362d26] bg-[#171310] px-3 py-2 text-xs font-medium text-[#d6ccc2] hover:border-orange-500/45"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-400" />
              <span>Load File</span>
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportOfflinePack(e)}
              className="hidden"
            />
          </div>
        </div>

        {downloading && (
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#241f1b]">
              <div
                className="h-full rounded-full bg-sky-400 transition-all duration-300"
                style={{ width: `${dlPct}%` }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[11px] text-[#a69c91] tabular-nums">
              <span>Saving statements &amp; 5 samples to browser storage…</span>
              <span>{dlPct}%</span>
            </div>
          </div>
        )}
      </section>

      {/* Stats Row */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Total Problems</div>
          <div className="mt-1 text-2xl font-bold text-[#f4efe8] tabular-nums">
            {problems.length || 1000}
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Accepted</div>
          <div className="mt-1 text-2xl font-bold text-emerald-300 tabular-nums">
            {acceptedCount}
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Offline Full</div>
          <div className="mt-1 text-2xl font-bold text-sky-300 tabular-nums">
            {cachedIds.size}
          </div>
        </div>
        <div className="rounded-xl border border-[#241f1b] bg-[#141210]/85 p-4">
          <div className="text-[11px] font-medium text-[#8c8277]">Attempted</div>
          <div className="mt-1 text-2xl font-bold text-orange-300 tabular-nums">
            {attemptedCount}
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="rounded-2xl border border-[#26201c] bg-[#141210]/90 p-4 space-y-3">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8c8277]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, or topic tag…"
              className="w-full rounded-xl border border-[#2d2620] bg-[#0e0c0a] py-2 pl-9 pr-3 text-xs text-[#f4efe8] placeholder:text-[#6f665d] focus:border-orange-500/55 focus:outline-none"
            />
          </div>

          <select
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
            aria-label="Filter by topic tag"
            className="rounded-xl border border-[#2d2620] bg-[#0e0c0a] px-3 py-2 text-xs text-[#f4efe8] focus:border-orange-500/55 focus:outline-none md:col-span-3"
          >
            <option value="all">All Topics</option>
            {availableTags.map((item) => (
              <option key={item.tag} value={item.tag}>
                {item.tag} ({item.count})
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="rounded-xl border border-[#2d2620] bg-[#0e0c0a] px-3 py-2 text-xs text-[#f4efe8] focus:border-orange-500/55 focus:outline-none md:col-span-2"
          >
            <option value="all">All Status</option>
            <option value="offline">Offline Ready</option>
            <option value="accepted">Accepted</option>
            <option value="failed">Failed</option>
            <option value="unsolved">Unsolved</option>
          </select>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Sort problems"
            className="rounded-xl border border-[#2d2620] bg-[#0e0c0a] px-3 py-2 text-xs text-[#f4efe8] focus:border-orange-500/55 focus:outline-none md:col-span-2"
          >
            <option value="rating-asc">Difficulty ↑</option>
            <option value="rating-desc">Difficulty ↓</option>
            <option value="solved-desc">Most Solved</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', '800-1000', '1100-1300', '1400-1600', '1700-1900', '2000-2400', '2500+'] as DifficultyBucket[]).map(
            (b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBucket(b)}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors tabular-nums ${
                  bucket === b
                    ? 'border-orange-500/65 bg-orange-500/18 text-orange-200'
                    : 'border-[#2a241f] bg-[#181512] text-[#a69c91] hover:text-[#f4efe8]'
                }`}
              >
                {b === 'all' ? 'All Ratings' : b}
              </button>
            )
          )}
        </div>
      </section>

      {/* Table */}
      <section className="overflow-hidden rounded-2xl border border-[#26201c] bg-[#141210]/90">
        {loadingList ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="h-7 w-7 animate-spin text-orange-400" />
            <p className="mt-3 text-sm text-[#a69c91]">Loading 1,000 offline-ready problems…</p>
          </div>
        ) : listError ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-rose-300">{listError}</p>
            <button
              type="button"
              onClick={() => void fetchProblems(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-[#0c0b0a]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#241f1b] bg-[#100e0c] text-[#8c8277]">
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-3 py-3 font-semibold">Status</th>
                    <th className="px-3 py-3 font-semibold">Problem</th>
                    <th className="px-3 py-3 font-semibold">Difficulty</th>
                    <th className="px-3 py-3 font-semibold">Topics Required</th>
                    <th className="px-3 py-3 font-semibold text-right">Solved</th>
                    <th className="px-4 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f1a16]">
                  {pageItems.map((p, i) => {
                    const rank = (safePage - 1) * PAGE_SIZE + i + 1;
                    const sub = state.problemsetSubmissions[p.id];
                    const isAccepted = sub?.verdict === 'accepted';
                    const isFailed = sub?.verdict === 'failed';
                    const isCached = cachedIds.has(p.id);
                    return (
                      <tr
                        key={p.id}
                        className={`transition-colors hover:bg-[#1a1612] ${
                          isAccepted ? 'bg-emerald-500/8' : ''
                        }`}
                      >
                        <td className="px-4 py-3 font-mono text-[#7c7268] tabular-nums">{rank}</td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          {isAccepted ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/50 bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-3 w-3" />
                              Accepted
                            </span>
                          ) : isFailed ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/45 bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                              <XCircle className="h-3 w-3" />
                              Failed
                            </span>
                          ) : isCached ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                              <HardDrive className="h-3 w-3" />
                              Offline
                            </span>
                          ) : (
                            <span className="text-[#5c534b]">—</span>
                          )}
                        </td>
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => openProblem(p)}
                            className="text-left group"
                          >
                            <span className="mr-2 font-mono font-bold text-orange-400">{p.id}</span>
                            <span className="font-semibold text-[#f4efe8] group-hover:text-orange-200">
                              {p.name}
                            </span>
                          </button>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${ratingBadgeClass(
                              p.rating
                            )}`}
                          >
                            {p.rating}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {p.tags.slice(0, 4).map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => setSelectedTag(tag)}
                                className={`rounded border px-1.5 py-0.5 text-[10px] transition-colors ${
                                  CF_TOPIC_GUIDES[tag]
                                    ? 'border-[#3a3027] bg-[#191512] text-[#d6ccc2] hover:border-orange-500/45 hover:text-orange-200'
                                    : 'border-[#29221d] bg-[#14110f] text-[#8c8277]'
                                }`}
                              >
                                {tag}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-3 py-3 text-right font-mono text-[#a69c91] tabular-nums">
                          {p.solvedCount.toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openProblem(p)}
                            className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition-colors ${
                              isAccepted
                                ? 'bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                                : 'bg-orange-500/15 text-orange-200 hover:bg-orange-500 hover:text-[#0c0b0a]'
                            }`}
                          >
                            {isAccepted ? 'Review' : 'Solve →'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {pageItems.length === 0 && (
              <div className="py-12 text-center text-sm text-[#8c8277]">
                No problems match your current filters.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#241f1b] bg-[#100e0c] px-4 py-3 text-xs text-[#a69c91]">
              <span className="tabular-nums">
                Page <strong className="text-[#f4efe8]">{safePage}</strong> of{' '}
                <strong className="text-[#f4efe8]">{totalPages}</strong> ·{' '}
                {filteredProblems.length} problems
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2f2720] bg-[#181411] px-3 py-1.5 font-semibold text-[#f4efe8] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#2f2720] bg-[#181411] px-3 py-1.5 font-semibold text-[#f4efe8] disabled:opacity-40"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
