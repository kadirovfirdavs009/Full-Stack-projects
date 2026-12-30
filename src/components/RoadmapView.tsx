import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  ExternalLink,
  Layers,
  Lock,
  PlayCircle,
  Rocket,
  Server,
  Sparkles,
  Trophy,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { ROADMAP_LEVELS } from '../data/roadmap';
import {
  PATH_ROADMAPS,
  computePathRating,
  getPathRankLabel,
  getTodaysChallengeForPath,
  type PathLesson,
} from '../data/pathRoadmaps';
import { PROFESSION_CATALOG } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';
import type { PathProgress, RoadmapLevel, RoadmapPathId, UserState } from '../types/app';
import type { TranslationDict } from '../i18n/translations';
import { getTodayKey } from '../utils/storage';

interface RoadmapViewProps {
  t: TranslationDict;
  state: UserState;
  onPassLevel: (levelId: number, score: number) => void;
  onOpenCourses: () => void;
  onOpenProfessionSwitcher: () => void;
  onUpdatePathProgress: (
    pathId: RoadmapPathId,
    updater: (prev: PathProgress) => PathProgress
  ) => void;
  onAward: (label: string, points: number, uniqueKey?: string) => void;
  onAskCopilot: (prompt: string, mode?: 'hint' | 'plan' | 'mentor' | 'interview') => void;
}

const PATH_ICON: Record<RoadmapPathId, typeof Layers> = {
  fullstack: Layers,
  frontend: Code2,
  backend: Server,
  cpp: Trophy,
};

function useCountdownToMidnight(): string {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const next = new Date(now);
      next.setHours(24, 0, 0, 0);
      const diff = Math.max(0, next.getTime() - now.getTime());
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setLabel(`${h}:${m}:${s}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return label;
}

export function RoadmapView({
  t,
  state,
  onPassLevel,
  onOpenCourses,
  onOpenProfessionSwitcher,
  onUpdatePathProgress,
  onAward,
  onAskCopilot,
}: RoadmapViewProps) {
  const activePath = state.activeProfession;
  const spec = PATH_ROADMAPS[activePath];
  const meta = PROFESSION_CATALOG[activePath];
  const curriculum = PROFESSION_CURRICULUM[activePath];
  const isWebTrack = activePath === 'frontend' || activePath === 'fullstack';
  const PathIcon = PATH_ICON[activePath];
  const todayKey = getTodayKey();
  const countdown = useCountdownToMidnight();

  const [subTab, setSubTab] = useState<'lessons' | 'projects' | 'challenge'>('lessons');
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(null);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  // Reset open accordion when switching professions
  useEffect(() => {
    setExpandedLessonId(spec.lessons[0]?.id ?? null);
    setExpandedProjectId(meta.dailyFiveProjects[0]?.id ?? null);
  }, [activePath, spec.lessons, meta.dailyFiveProjects]);

  // Lesson test modal
  const [activeLessonTest, setActiveLessonTest] = useState<PathLesson | null>(null);
  const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});
  const [lessonSubmitted, setLessonSubmitted] = useState(false);

  // Foundation Level 1-5 Gate quiz modal
  const [activeLevel, setActiveLevel] = useState<RoadmapLevel | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const prog = state.pathProgress[activePath];
  const completedSpecLessons = spec.lessons.filter((l) =>
    prog.completedLessons.includes(l.id)
  ).length;
  const rating = computePathRating(activePath, prog);
  const rankLabel = getPathRankLabel(rating);

  const todayProjects = meta.dailyFiveProjects;
  const doneTodayProjects = todayProjects.filter((p) =>
    prog.completedDailyProjects.includes(`${todayKey}:${p.id}`)
  ).length;

  const todayChallenge = getTodaysChallengeForPath(activePath, todayKey);
  const challengeKey = `${todayKey}:${activePath}`;
  const challengeSolved = prog.solvedDailyChallenges.includes(challengeKey);

  const testScores = Object.values(prog.lessonTestScores);
  const avgScore =
    testScores.length > 0
      ? Math.round(testScores.reduce((sum, s) => sum + s, 0) / testScores.length)
      : 0;

  const toggleDailyProject = (projectId: string, title: string, pts: number) => {
    const key = `${todayKey}:${projectId}`;
    const alreadyDone = prog.completedDailyProjects.includes(key);
    onUpdatePathProgress(activePath, (prev) => ({
      ...prev,
      completedDailyProjects: alreadyDone
        ? prev.completedDailyProjects.filter((x) => x !== key)
        : [...prev.completedDailyProjects, key],
    }));
    if (!alreadyDone) {
      onAward(`${meta.shortTitle} project: ${title}`, pts, `proj-${key}`);
    }
  };

  const markChallengeSolved = () => {
    if (challengeSolved) return;
    onUpdatePathProgress(activePath, (prev) => ({
      ...prev,
      solvedDailyChallenges: [...prev.solvedDailyChallenges, challengeKey],
    }));
    onAward(
      `${meta.shortTitle} daily challenge: ${todayChallenge.title}`,
      todayChallenge.points,
      `ch-${challengeKey}`
    );
  };

  const toggleLessonComplete = (lessonId: string, title: string) => {
    const done = prog.completedLessons.includes(lessonId);
    onUpdatePathProgress(activePath, (prev) => ({
      ...prev,
      completedLessons: done
        ? prev.completedLessons.filter((x) => x !== lessonId)
        : [...prev.completedLessons, lessonId],
    }));
    if (!done) {
      onAward(`Completed lesson: ${title}`, 50, `lesson-${lessonId}`);
    }
  };

  const openLessonTest = (lesson: PathLesson) => {
    setActiveLessonTest(lesson);
    setLessonAnswers({});
    setLessonSubmitted(false);
  };

  const submitLessonTest = () => {
    if (!activeLessonTest) return;
    const correct = activeLessonTest.test.filter(
      (q) => lessonAnswers[q.id] === q.correctIndex
    ).length;
    const score = Math.round((correct / activeLessonTest.test.length) * 100);
    setLessonSubmitted(true);

    onUpdatePathProgress(activePath, (prev) => {
      const prevBest = prev.lessonTestScores[activeLessonTest.id] ?? 0;
      const shouldMark = score >= 67 && !prev.completedLessons.includes(activeLessonTest.id);
      return {
        ...prev,
        lessonTestScores: {
          ...prev.lessonTestScores,
          [activeLessonTest.id]: Math.max(prevBest, score),
        },
        completedLessons: shouldMark
          ? [...prev.completedLessons, activeLessonTest.id]
          : prev.completedLessons,
      };
    });

    if (score >= 67) {
      onAward(
        `Passed ${activeLessonTest.title} test (${score}%)`,
        75,
        `test-${activeLessonTest.id}`
      );
    }
  };

  const openQuiz = (level: RoadmapLevel) => {
    setActiveLevel(level);
    setAnswers({});
    setSubmitted(false);
  };

  const submitQuiz = () => {
    if (!activeLevel?.gateQuiz) return;
    const qs = activeLevel.gateQuiz.questions;
    const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
    const score = Math.round((correct / qs.length) * 100);
    setSubmitted(true);
    if (score >= activeLevel.gateQuiz.passingScore) {
      onPassLevel(activeLevel.id, score);
    }
  };

  return (
    <div className="space-y-8 anim-view-in">
      {/* Standalone Active Profession Hero Header */}
      <section className={`rounded-2xl border ${meta.accentBorder} bg-[#141210] p-6 sm:p-7`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg ${meta.accentBg} px-2.5 py-1 ${meta.accentText}`}
              >
                <PathIcon className="h-3.5 w-3.5" />
                {meta.badgeText}
              </span>
              <span className="text-[#8c8277]">{meta.primaryLanguage}</span>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
              {meta.title} Roadmap
            </h1>
            <p className="text-sm leading-relaxed text-[#a69c91]">{meta.heroDescription}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenProfessionSwitcher}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Change Profession
            </button>
            <button
              type="button"
              onClick={() =>
                onAskCopilot(
                  `Create a focused 7-day master study plan for the ${meta.title} roadmap using ${meta.onlineCourses
                    .map((c) => c.title)
                    .join(', ')}. Include how to finish all 5 daily projects efficiently.`,
                  'plan'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2.5 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200"
            >
              <Sparkles className="h-4 w-4 text-orange-400" />
              AI Study Plan
            </button>
          </div>
        </div>

        {/* Rating & Statistics strictly for THIS profession */}
        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#26201b] pt-5 lg:grid-cols-4">
          <div className="rounded-xl border border-[#241f1b] bg-[#191613] p-4">
            <div className="text-[11px] text-[#8c8277]">Profession Rating</div>
            <div className={`mt-1 font-display text-2xl font-bold tabular-nums ${meta.accentText}`}>
              {rating}
            </div>
            <div className="mt-0.5 text-[11px] text-[#a69c91]">{rankLabel}</div>
          </div>

          <div className="rounded-xl border border-[#241f1b] bg-[#191613] p-4">
            <div className="text-[11px] text-[#8c8277]">Roadmap Lessons</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#f4efe8] tabular-nums">
              {completedSpecLessons}/{spec.lessons.length}
            </div>
            <div className="mt-0.5 text-[11px] text-[#a69c91] tabular-nums">
              Avg test score: {avgScore}%
            </div>
          </div>

          <div className="rounded-xl border border-[#241f1b] bg-[#191613] p-4">
            <div className="text-[11px] text-[#8c8277]">Today&apos;s 5 Projects</div>
            <div className="mt-1 font-display text-2xl font-bold text-emerald-300 tabular-nums">
              {doneTodayProjects}/5
            </div>
            <div className="mt-0.5 text-[11px] text-[#a69c91] tabular-nums">
              {prog.completedDailyProjects.length} total finished
            </div>
          </div>

          <div className="rounded-xl border border-[#241f1b] bg-[#191613] p-4">
            <div className="text-[11px] text-[#8c8277]">Daily Challenge</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#f4efe8]">
              {challengeSolved ? 'Solved' : 'Active'}
            </div>
            <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#a69c91] tabular-nums">
              <Clock className="h-3 w-3 text-orange-400" />
              Next in {countdown}
            </div>
          </div>
        </div>
      </section>

      {/* Real Internet Courses & Official Roadmaps for Active Profession */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#f4efe8]">
            Verified Online Courses & Official Guides — {meta.shortTitle}
          </h2>
          <span className="text-xs text-[#8c8277]">Free curated internet resources</span>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {meta.onlineCourses.map((course) => (
            <a
              key={course.url}
              href={course.url}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#26201b] bg-[#141210] p-4 transition-colors hover:border-orange-500/45 hover:bg-[#191613]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-orange-300">{course.provider}</span>
                  <span className="text-[#736a60]">{course.type}</span>
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-[#f4efe8] group-hover:text-orange-200">
                  {course.title}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#8c8277]">{course.description}</p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-medium text-orange-400">
                Open course
                <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Workspace Section Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#26201b] bg-[#141210] p-1.5">
        <button
          type="button"
          onClick={() => setSubTab('lessons')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            subTab === 'lessons'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          Lessons & Tests ({completedSpecLessons}/{spec.lessons.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('projects')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            subTab === 'projects'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          5 Daily Projects ({doneTodayProjects}/5)
        </button>
        <button
          type="button"
          onClick={() => setSubTab('challenge')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
            subTab === 'challenge'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          {isWebTrack ? 'Daily Challenge & Gate Quizzes' : 'Daily Challenge & 4-Week Plan'}
        </button>
      </div>

      {/* TAB 1: Dedicated Lessons & Tests */}
      {subTab === 'lessons' && (
        <section className="space-y-3">
          {spec.lessons.map((lesson) => {
            const expanded = expandedLessonId === lesson.id;
            const done = prog.completedLessons.includes(lesson.id);
            const bestScore = prog.lessonTestScores[lesson.id];

            return (
              <div
                key={lesson.id}
                className={`rounded-2xl border bg-[#141210] transition-colors ${
                  done ? 'border-emerald-500/35' : 'border-[#26201b]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedLessonId(expanded ? null : lesson.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                        done
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#1f1b17] text-orange-300'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : lesson.order}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-bold text-[#f4efe8]">
                          {lesson.title}
                        </span>
                        <span className="text-[11px] text-[#8c8277]">{lesson.duration}</span>
                        {bestScore !== undefined && (
                          <span className="text-[11px] font-medium text-emerald-300 tabular-nums">
                            Best test: {bestScore}%
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#a69c91]">{lesson.summary}</p>
                    </div>
                  </div>
                  {expanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#8c8277]" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#8c8277]" />
                  )}
                </button>

                {expanded && (
                  <div className="space-y-5 border-t border-[#241f1b] px-5 pb-5 pt-4">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {/* Online Reading Resources */}
                      <div className="space-y-2 rounded-xl border border-[#241f1b] bg-[#181512] p-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f4efe8]">
                          <BookOpen className="h-3.5 w-3.5 text-orange-400" />
                          Online Study Resources
                        </div>
                        <ul className="space-y-1.5">
                          {lesson.resources.map((res) => (
                            <li key={res.url}>
                              <a
                                href={res.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-orange-300 hover:text-orange-200 hover:underline"
                              >
                                <ExternalLink className="h-3 w-3 shrink-0" />
                                {res.title}
                                <span className="text-[10px] text-[#736a60]">({res.kind})</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Video Courses */}
                      <div className="space-y-2 rounded-xl border border-[#241f1b] bg-[#181512] p-4">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f4efe8]">
                          <PlayCircle className="h-3.5 w-3.5 text-orange-400" />
                          Video Lessons
                        </div>
                        <ul className="space-y-1.5">
                          {lesson.videos.map((vid) => (
                            <li key={vid.url}>
                              <a
                                href={vid.url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-sky-200 hover:underline"
                              >
                                <PlayCircle className="h-3 w-3 shrink-0" />
                                {vid.title}
                                <span className="text-[10px] text-[#736a60]">({vid.duration})</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openLessonTest(lesson)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400"
                      >
                        <Award className="h-3.5 w-3.5" />
                        Take Lesson Test ({lesson.test.length} Qs)
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleLessonComplete(lesson.id, lesson.title)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                          done
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                            : 'border-[#332a22] bg-[#1b1815] text-[#f4efe8] hover:bg-[#26201a]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {done ? 'Completed' : 'Mark Completed'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onAskCopilot(
                            `Teach me the lesson "${lesson.title}" for the ${meta.title} roadmap with practical examples and key pitfalls.`,
                            'mentor'
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2 text-xs font-medium text-orange-300 hover:border-orange-500/50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        AI Guide
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* TAB 2: 5 Dedicated Daily Projects with Step-by-Step Build Guides */}
      {subTab === 'projects' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-[#f4efe8]">
                Today&apos;s 5 {meta.shortTitle} Projects
              </h2>
              <p className="text-xs text-[#8c8277]">
                Every project includes a step-by-step architecture &amp; build guide teaching you
                how to build it from scratch.
              </p>
            </div>
            <span className="text-xs font-semibold text-emerald-300 tabular-nums">
              {doneTodayProjects} / 5 completed today
            </span>
          </div>

          <div className="space-y-3.5">
            {todayProjects.map((proj, idx) => {
              const isDone = prog.completedDailyProjects.includes(`${todayKey}:${proj.id}`);
              const expanded = expandedProjectId === proj.id;

              return (
                <div
                  key={proj.id}
                  className={`rounded-2xl border bg-[#141210] transition-colors ${
                    isDone ? 'border-emerald-500/40' : 'border-[#26201b]'
                  }`}
                >
                  <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
                    <button
                      type="button"
                      onClick={() => setExpandedProjectId(expanded ? null : proj.id)}
                      className="flex flex-1 items-start gap-3.5 text-left min-w-0"
                    >
                      <span
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold tabular-nums ${
                          isDone
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : `${meta.accentBg} ${meta.accentText}`
                        }`}
                      >
                        {isDone ? <CheckCircle2 className="h-4 w-4" /> : `#${idx + 1}`}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className={`font-semibold ${meta.accentText}`}>{proj.category}</span>
                          <span className="text-[#5c534b]">·</span>
                          <span className="text-[#a69c91]">{proj.difficulty}</span>
                          <span className="text-[#5c534b]">·</span>
                          <span className="text-[#8c8277]">{proj.estimatedHours}</span>
                          <span className="text-[#5c534b]">·</span>
                          <span className="text-orange-300 tabular-nums">+{proj.points} pts</span>
                        </div>
                        <h3 className="mt-1 font-display text-base font-bold text-[#f4efe8]">
                          {proj.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">
                          {proj.summary}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleDailyProject(proj.id, proj.title, proj.points)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                          isDone
                            ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/20'
                            : 'bg-orange-500 text-[#0c0b0a] hover:bg-orange-400'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {isDone ? 'Completed' : 'Mark Completed'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpandedProjectId(expanded ? null : proj.id)}
                        aria-label="Toggle build guide"
                        className="rounded-xl border border-[#2a241f] bg-[#1a1714] p-2 text-[#a69c91] hover:text-[#f4efe8]"
                      >
                        {expanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="space-y-4 border-t border-[#241f1b] px-5 pb-5 pt-4">
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        {/* Step-by-step How to Build It teaching guide */}
                        <div className="lg:col-span-2 rounded-xl border border-[#241f1b] bg-[#181512] p-4 space-y-3">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#f4efe8]">
                            <Rocket className="h-3.5 w-3.5 text-orange-400" />
                            How to Build It — Step-by-Step Guide
                          </div>
                          <ol className="space-y-2">
                            {proj.howToBuild.map((step, sIdx) => (
                              <li key={sIdx} className="flex items-start gap-2.5 text-xs text-[#d6ccc2]">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-orange-500/15 text-[10px] font-bold text-orange-300 tabular-nums">
                                  {sIdx + 1}
                                </span>
                                <span className="leading-relaxed">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>

                        {/* Deliverables & Stack */}
                        <div className="space-y-3 rounded-xl border border-[#241f1b] bg-[#181512] p-4">
                          <div>
                            <div className="text-xs font-semibold text-[#f4efe8]">Tech Stack</div>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {proj.stack.map((tech) => (
                                <span
                                  key={tech}
                                  className="rounded-lg border border-[#2e2822] bg-[#12100e] px-2 py-1 text-[11px] text-[#d6ccc2]"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="border-t border-[#26201b] pt-3">
                            <div className="text-xs font-semibold text-[#f4efe8]">
                              Completion Checklist
                            </div>
                            <ul className="mt-2 space-y-1.5 text-xs text-[#a69c91]">
                              {proj.deliverables.map((d) => (
                                <li key={d} className="flex items-center gap-2">
                                  <span className="h-1.5 w-1.5 rounded-full bg-orange-400 shrink-0" />
                                  {d}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onAskCopilot(
                              `Walk me step-by-step through building the ${meta.title} project "${proj.title}" using ${proj.stack.join(
                                ', '
                              )}. Show folder structure, core data model, and first file to code.`,
                              'mentor'
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2 text-xs font-medium text-orange-300 hover:border-orange-500/50"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Teach Me Step-by-Step with AI Copilot
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: Daily Challenge & Foundation Gate Quizzes */}
      {subTab === 'challenge' && (
        <div className="space-y-8">
          <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-orange-400">
                  <PathIcon className="h-3.5 w-3.5" />
                  Today&apos;s {meta.title} Coding Challenge
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[#f4efe8]">
                  {todayChallenge.title}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#8c8277]">
                  <span>{todayChallenge.difficulty}</span>
                  <span>·</span>
                  <span>{todayChallenge.language}</span>
                  <span>·</span>
                  <span className="text-orange-300 tabular-nums">+{todayChallenge.points} pts</span>
                </div>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a241f] bg-[#1a1714] px-3 py-1.5 text-xs text-[#a69c91] tabular-nums">
                <Clock className="h-3.5 w-3.5 text-orange-400" />
                Resets in {countdown}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#e8dfd4]">{todayChallenge.prompt}</p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#241f1b] bg-[#0e0c0b] p-4">
                <div className="text-[11px] font-semibold text-[#8c8277]">Sample Input</div>
                <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-orange-200">
                  {todayChallenge.sampleInput}
                </pre>
              </div>
              <div className="rounded-xl border border-[#241f1b] bg-[#0e0c0b] p-4">
                <div className="text-[11px] font-semibold text-[#8c8277]">Expected Output</div>
                <pre className="mt-2 whitespace-pre-wrap font-mono text-xs text-emerald-300">
                  {todayChallenge.sampleOutput}
                </pre>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-[#f4efe8]">Constraints</div>
              <ul className="space-y-1 text-xs text-[#a69c91]">
                {todayChallenge.constraints.map((c) => (
                  <li key={c} className="flex items-center gap-2">
                    <span className="h-1 w-1 rounded-full bg-orange-400" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={markChallengeSolved}
                disabled={challengeSolved}
                className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold transition-colors ${
                  challengeSolved
                    ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                    : 'bg-orange-500 text-[#0c0b0a] hover:bg-orange-400'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {challengeSolved ? 'Challenge Solved Today' : 'Mark Challenge Solved'}
              </button>

              <button
                type="button"
                onClick={() =>
                  onAskCopilot(
                    `Give me progressive hints (do not dump the full answer yet) for the ${meta.title} daily challenge "${todayChallenge.title}": ${todayChallenge.prompt}`,
                    'hint'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2.5 text-xs font-medium text-orange-300 hover:border-orange-500/50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                AI Hint
              </button>

              {isWebTrack && (
                <button
                  type="button"
                  onClick={onOpenCourses}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2.5 text-xs font-medium text-[#f4efe8] hover:bg-[#26201a]"
                >
                  Open Courses &amp; Web Lab
                </button>
              )}
            </div>
          </section>

          {/* Profession-Specific 4-Week Mastery Plan & Tools */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-orange-400" />
              <h2 className="font-display text-lg font-bold text-[#f4efe8]">
                {meta.shortTitle} 4-Week Mastery Plan
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {curriculum.weeklyPlan.map((wk) => (
                <div
                  key={wk.week}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#2a241f] bg-[#141210] p-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${meta.accentText}`}>Week {wk.week}</span>
                      <span className="text-[#8c8277]">{wk.dailyTarget}</span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#f4efe8]">{wk.title}</h3>
                    <p className="text-xs leading-relaxed text-[#a69c91]">{wk.focus}</p>
                  </div>
                  <div className="rounded-xl border border-[#241f1b] bg-[#191613] px-3 py-2 text-xs">
                    <span className="text-[#8c8277]">Milestone: </span>
                    <span className="font-medium text-emerald-300">{wk.milestone}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-orange-400" />
              <h2 className="font-display text-lg font-bold text-[#f4efe8]">
                Recommended {meta.shortTitle} Tools
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {curriculum.tools.map((tool) => (
                <a
                  key={tool.name}
                  href={tool.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group rounded-2xl border border-[#2a241f] bg-[#141210] p-4 transition-colors hover:border-orange-500/45 hover:bg-[#191613]"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={meta.accentText}>{tool.category}</span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#736a60] group-hover:text-orange-400" />
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-[#f4efe8]">
                    {tool.name}
                  </div>
                  <p className="mt-1 text-xs text-[#a69c91]">{tool.description}</p>
                </a>
              ))}
            </div>
          </section>

          {/* Foundation Web Gate Quizzes — strictly shown only for Frontend & Full-Stack */}
          {isWebTrack && (
            <section className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#f4efe8]">
                {t.roadmapTitle} — Core Web Gate Quizzes
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ROADMAP_LEVELS.map((level) => {
                  const unlocked = level.id <= state.unlockedLevel;
                  const passed = state.passedLevels.includes(level.id);

                  return (
                    <div
                      key={level.id}
                      className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 ${
                        passed
                          ? 'border-emerald-500/35 bg-[#121914]'
                          : unlocked
                            ? 'border-[#2d2620] bg-[#141210]'
                            : 'border-[#211d19] bg-[#11100e] opacity-75'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-orange-300">Level {level.id}</span>
                          {passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          ) : unlocked ? (
                            <Unlock className="h-4 w-4 text-[#a69c91]" />
                          ) : (
                            <Lock className="h-4 w-4 text-[#5c534b]" />
                          )}
                        </div>
                        <h3 className="mt-1.5 font-display text-base font-bold text-[#f4efe8]">
                          {level.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">{level.summary}</p>
                      </div>

                      {level.gateQuiz && (
                        <button
                          type="button"
                          disabled={!unlocked}
                          onClick={() => openQuiz(level)}
                          className="rounded-xl border border-[#332a22] bg-[#1c1815] px-4 py-2 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200 disabled:opacity-40"
                        >
                          {passed ? 'Retake Gate Quiz' : 'Start Gate Quiz'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Lesson Graded Test Modal */}
      {activeLessonTest && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2f2822] bg-[#12100e] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#241f1b] pb-4">
              <div>
                <div className="text-xs font-medium text-orange-400">Lesson Assessment</div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f4efe8]">
                  {activeLessonTest.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLessonTest(null)}
                className="rounded-lg p-1.5 text-[#8c8277] hover:bg-[#1f1b17] hover:text-[#f4efe8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {activeLessonTest.test.map((q, qIdx) => {
                const chosen = lessonAnswers[q.id];
                const isCorrect = chosen === q.correctIndex;

                return (
                  <div key={q.id} className="space-y-2 rounded-xl border border-[#241f1b] bg-[#171412] p-4">
                    <p className="text-xs font-semibold text-[#f4efe8]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const style = lessonSubmitted
                          ? optIdx === q.correctIndex
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                            : selected
                              ? 'border-red-500/60 bg-red-500/15 text-red-200'
                              : 'border-[#241f1b] bg-[#12100e] text-[#8c8277]'
                          : selected
                            ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                            : 'border-[#26201b] bg-[#12100e] text-[#c7bdb2] hover:border-[#3d332a]';
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={lessonSubmitted}
                            onClick={() => setLessonAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {lessonSubmitted && (
                      <p className={`text-[11px] ${isCorrect ? 'text-emerald-300' : 'text-amber-200'}`}>
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#241f1b] pt-4">
              {!lessonSubmitted ? (
                <button
                  type="button"
                  disabled={activeLessonTest.test.some((q) => lessonAnswers[q.id] === undefined)}
                  onClick={submitLessonTest}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400 disabled:opacity-40"
                >
                  Submit Test
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveLessonTest(null)}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400"
                >
                  Done
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gate Quiz Modal */}
      {activeLevel?.gateQuiz && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#2f2822] bg-[#12100e] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#241f1b] pb-4">
              <div>
                <div className="text-xs font-medium text-orange-400">
                  Level {activeLevel.id} Gate Quiz
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f4efe8]">
                  {activeLevel.gateQuiz.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLevel(null)}
                className="rounded-lg p-1.5 text-[#8c8277] hover:bg-[#1f1b17] hover:text-[#f4efe8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {activeLevel.gateQuiz.questions.map((q, qIdx) => {
                const chosen = answers[q.id];
                return (
                  <div key={q.id} className="space-y-2 rounded-xl border border-[#241f1b] bg-[#171412] p-4">
                    <p className="text-xs font-semibold text-[#f4efe8]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const selected = chosen === optIdx;
                        const style = submitted
                          ? optIdx === q.correctIndex
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                            : selected
                              ? 'border-red-500/60 bg-red-500/15 text-red-200'
                              : 'border-[#241f1b] bg-[#12100e] text-[#8c8277]'
                          : selected
                            ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                            : 'border-[#26201b] bg-[#12100e] text-[#c7bdb2] hover:border-[#3d332a]';
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={submitted}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#241f1b] pt-4">
              {!submitted ? (
                <button
                  type="button"
                  disabled={activeLevel.gateQuiz.questions.some((q) => answers[q.id] === undefined)}
                  onClick={submitQuiz}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400 disabled:opacity-40"
                >
                  Submit Gate Quiz
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveLevel(null)}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400"
                >
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
