import { useMemo, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  ArrowRight,
  Code2,
  Cpu,
  LayoutTemplate,
  Server,
  User,
} from 'lucide-react';
import codingWallpaper from '../assets/images/coding_wallpaper_dark_1798549036257.jpg';
import { PROFESSION_CATALOG, PROFESSION_ORDER } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';
import { LANGUAGE_LABELS } from '../i18n/translations';
import type { RoadmapPathId, UserState } from '../types/app';
import { getRankForPoints } from '../utils/storage';
import { SeniorForgeIcon } from './SeniorForgeIcon';

interface PortfolioPathLaunchScreenProps {
  state: UserState;
  avatarUrl: string | null;
  onSelectPath: (pathId: RoadmapPathId) => void;
  onContinueCurrent: () => void;
  onOpenProfileSetup?: () => void;
}

interface PathVisualConfig {
  icon: typeof Code2;
  spotColor: string;
  hoverBorder: string;
  accentText: string;
  barFill: string;
  subtitle: string;
  whatYouLearn: string[];
  extrasNote?: string;
}

const PATH_VISUALS: Record<RoadmapPathId, PathVisualConfig> = {
  fullstack: {
    icon: Code2,
    spotColor: 'rgba(249, 115, 22, 0.2)',
    hoverBorder: 'hover:border-orange-500/70',
    accentText: 'text-orange-300',
    barFill: 'bg-orange-500',
    subtitle: 'TypeScript · React · Node.js · PostgreSQL',
    whatYouLearn: [
      'Responsive UIs, state management, and modern TypeScript architecture',
      'REST APIs, authentication, WebSockets, and relational SQL modeling',
      '5 advanced full-stack apps and real-time multiplayer games daily',
    ],
  },
  backend: {
    icon: Server,
    spotColor: 'rgba(56, 189, 248, 0.2)',
    hoverBorder: 'hover:border-sky-400/70',
    accentText: 'text-sky-300',
    barFill: 'bg-sky-400',
    subtitle: 'Node.js · PostgreSQL · Redis · System Design',
    whatYouLearn: [
      'Scalable API services, database indexing, transactions, and MVCC',
      'Caching strategies, background queues, observability, and security',
      '5 focused backend engineering services and systems projects daily',
    ],
  },
  frontend: {
    icon: LayoutTemplate,
    spotColor: 'rgba(16, 185, 129, 0.2)',
    hoverBorder: 'hover:border-emerald-400/70',
    accentText: 'text-emerald-300',
    barFill: 'bg-emerald-400',
    subtitle: 'HTML · CSS · JavaScript · React · Accessibility',
    whatYouLearn: [
      'Semantic HTML, CSS Grid, Container Queries, and responsive design',
      'React hooks, TypeScript patterns, state machines, and motion craft',
      'Web accessibility (ARIA), Core Web Vitals, and polished web apps',
    ],
  },
  cpp: {
    icon: Cpu,
    spotColor: 'rgba(245, 158, 11, 0.22)',
    hoverBorder: 'hover:border-amber-400/70',
    accentText: 'text-amber-300',
    barFill: 'bg-amber-400',
    subtitle: 'C++20 · STL · Algorithms · Data Structures',
    whatYouLearn: [
      'Modern C++20, memory efficiency, STL containers, and complexity',
      'Graphs, shortest paths, dynamic programming, and segment trees',
      'Daily 5-question timed contests and 1,000 offline-ready problems',
    ],
    extrasNote: 'Includes Contest & Problemset',
  },
};

const ROLE_LABELS: Record<string, string> = {
  student: 'Student',
  developer: 'Developer',
  competitive: 'Competitive Programmer',
};

const GRADE_LABELS: Record<string, string> = {
  under18: 'Under 18',
  graduate: 'University / Graduate',
  adult: 'Professional Learner',
};

const AUTH_LABELS: Record<string, string> = {
  email: 'Email Account',
  github: 'GitHub Connected',
  google: 'Google Account',
};

export function PortfolioPathLaunchScreen({
  state,
  avatarUrl,
  onSelectPath,
  onContinueCurrent,
  onOpenProfileSetup,
}: PortfolioPathLaunchScreenProps) {
  const [wallpaperBroken, setWallpaperBroken] = useState(false);

  const rank = useMemo(() => getRankForPoints(state.points).id, [state.points]);

  const totalStudyMinutes = useMemo(() => {
    return Object.values(state.dailyLogs).reduce((sum, entry) => sum + (entry.minutes || 0), 0);
  }, [state.dailyLogs]);

  const totalDaysActive = useMemo(() => {
    return Object.values(state.dailyLogs).filter((d) => d.minutes > 0 || d.points > 0).length;
  }, [state.dailyLogs]);

  const pathStats = useMemo(() => {
    return PROFESSION_ORDER.map((id) => {
      const progress = state.pathProgress[id];
      const curriculum = PROFESSION_CURRICULUM[id];
      const totalTopics = curriculum.topics.length;
      const lessonsDone = progress?.completedLessons.length ?? 0;
      const projectsDone = progress?.completedDailyProjects.length ?? 0;
      const challengesDone = progress?.solvedDailyChallenges.length ?? 0;

      const contestRecords = Object.values(state.contestHistory).filter((r) => r.pathId === id);
      const contestsCount = contestRecords.length;
      const bestContestScore =
        contestRecords.length > 0 ? Math.max(...contestRecords.map((r) => r.score)) : 0;

      const acceptedProblemset =
        id === 'cpp'
          ? Object.values(state.problemsetSubmissions).filter((s) => s.verdict === 'accepted')
              .length
          : 0;

      const lessonScores = Object.values(progress?.lessonTestScores ?? {});
      const avgTestScore =
        lessonScores.length > 0
          ? Math.round(lessonScores.reduce((a, b) => a + b, 0) / lessonScores.length)
          : null;

      // Real deterministic path rating based purely on recorded learner activity
      const rating =
        800 +
        lessonsDone * 60 +
        projectsDone * 85 +
        challengesDone * 45 +
        contestsCount * 35 +
        acceptedProblemset * 25;

      const completionPct =
        totalTopics > 0 ? Math.min(100, Math.round((lessonsDone / totalTopics) * 100)) : 0;

      return {
        id,
        meta: PROFESSION_CATALOG[id],
        visual: PATH_VISUALS[id],
        rating,
        lessonsDone,
        totalTopics,
        projectsDone,
        challengesDone,
        contestsCount,
        bestContestScore,
        acceptedProblemset,
        avgTestScore,
        completionPct,
      };
    });
  }, [state.pathProgress, state.contestHistory, state.problemsetSubmissions]);

  const overallPortfolioRating = useMemo(() => {
    const sum = pathStats.reduce((acc, p) => acc + p.rating, 0);
    return Math.round(sum / pathStats.length);
  }, [pathStats]);

  const handleCardMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mx', `${x}px`);
    e.currentTarget.style.setProperty('--my', `${y}px`);
  };

  const displayName = state.profile
    ? `${state.profile.firstName} ${state.profile.lastName}`.trim() || 'Developer'
    : 'Developer';

  const activeMeta = PROFESSION_CATALOG[state.activeProfession];

  return (
    <div
      className="fixed inset-0 z-40 overflow-y-auto bg-[#0c0b0a] text-[#f4efe8]"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio overview and learning path selector"
    >
      {/* Full-bleed coding & programming wallpaper */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {!wallpaperBroken ? (
          <img
            src={codingWallpaper}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setWallpaperBroken(true)}
            className="h-full w-full object-cover object-center opacity-45 anim-bg-pan"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_25%_20%,rgba(249,115,22,0.18),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(56,189,248,0.14),transparent_50%)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0b0a]/85 via-[#0c0b0a]/72 to-[#0c0b0a]/95" />
        <div className="absolute inset-0 forge-subtle-grid opacity-45" />
      </div>

      {/* Main content container */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-12 space-y-12">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-6 border-b border-[#f4efe8]/10 pb-5 anim-path-rise">
          <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <SeniorForgeIcon size={30} />
            <span className="font-display text-lg font-bold tracking-tight text-[#f4efe8]">
              ITGuide
            </span>
          </div>

          <button
            type="button"
            onClick={onContinueCurrent}
            className="inline-flex items-center gap-2 rounded-lg border border-[#f4efe8]/20 bg-[#141210]/85 px-4 py-2 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-400/70 hover:bg-[#1c1815] whitespace-nowrap shrink-0"
          >
            <span>Open {activeMeta.shortTitle}</span>
            <ArrowRight className="h-3.5 w-3.5 text-orange-400" />
          </button>
        </header>

        {/* Section 1: Learner Portfolio Rating & Statistics for All Paths */}
        <section
          className="space-y-6 anim-path-rise"
          style={{ '--rise-delay': '60ms' } as CSSProperties}
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex items-center gap-4 min-w-0">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-16 w-16 shrink-0 rounded-2xl border border-[#f4efe8]/15 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#f4efe8]/15 bg-[#161311]/90 text-orange-400">
                  <User className="h-7 w-7" />
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-medium text-[#b8afa5]">
                  Portfolio Overview
                  <span className="mx-2 text-[#5f564c]" aria-hidden="true">
                    ·
                  </span>
                  <span className="capitalize text-orange-300">{rank} Rank</span>
                </p>
                <h1 className="mt-1 truncate font-display text-2xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl">
                  {displayName}
                  {state.profile?.nickname && (
                    <span className="ml-2.5 font-mono text-base font-normal text-orange-300 sm:text-lg">
                      @{state.profile.nickname}
                    </span>
                  )}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 lg:text-right">
              <div>
                <div className="text-xs text-[#9c9287]">Portfolio Rating</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-orange-300 tabular-nums">
                  {overallPortfolioRating}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9c9287]">Total Points</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
                  {state.points.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9c9287]">Study Streak</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
                  {state.streakDays}d
                </div>
              </div>
              <div>
                <div className="text-xs text-[#9c9287]">Study Time</div>
                <div className="mt-0.5 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
                  {totalStudyMinutes}m
                </div>
              </div>
            </div>
          </div>

          {/* All-Paths Statistics Table */}
          <div className="rounded-2xl border border-[#f4efe8]/12 bg-[#110f0d]/82 backdrop-blur-md">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#f4efe8]/10 px-5 py-3.5">
              <h2 className="font-display text-sm font-semibold text-[#f4efe8]">
                Rating and Statistics Across All 4 Paths
              </h2>
              <span className="text-xs text-[#9c9287] tabular-nums">
                {totalDaysActive} active study {totalDaysActive === 1 ? 'day' : 'days'} · Level{' '}
                {state.unlockedLevel} of 5 unlocked
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#f4efe8]/8 text-xs font-medium text-[#9c9287]">
                    <th className="px-5 py-3">Path</th>
                    <th className="px-4 py-3 text-right">Rating</th>
                    <th className="px-4 py-3 text-right">Lessons</th>
                    <th className="px-4 py-3 text-right">Projects</th>
                    <th className="px-4 py-3 text-right">Challenges</th>
                    <th className="px-4 py-3 text-right">Avg Quiz</th>
                    <th className="px-5 py-3 text-right">Progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f4efe8]/6">
                  {pathStats.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-[#f4efe8]/[0.03]"
                    >
                      <td className="px-5 py-3.5 font-medium text-[#f4efe8]">
                        {row.meta.title}
                        {row.id === state.activeProfession && (
                          <span className="ml-2 text-xs font-normal text-orange-300">
                            · Current
                          </span>
                        )}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums ${row.visual.accentText}`}
                      >
                        {row.rating}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#d8cfc5] tabular-nums">
                        {row.lessonsDone}/{row.totalTopics}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#d8cfc5] tabular-nums">
                        {row.projectsDone}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#d8cfc5] tabular-nums">
                        {row.id === 'cpp'
                          ? `${row.challengesDone + row.acceptedProblemset}`
                          : row.challengesDone}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-[#d8cfc5] tabular-nums">
                        {row.avgTestScore !== null ? `${row.avgTestScore}%` : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="ml-auto flex w-28 items-center justify-end gap-2.5">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#2a241f]">
                            <div
                              className={`h-full rounded-full ${row.visual.barFill}`}
                              style={{ width: `${row.completionPct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right font-mono text-xs text-[#b8afa5] tabular-nums">
                            {row.completionPct}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Collected Learner Profile Data */}
          <div className="border-t border-[#f4efe8]/10 pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-sm font-semibold text-[#f4efe8]">
                Your Saved Profile Details
              </h2>
              {!state.profile && onOpenProfileSetup && (
                <button
                  type="button"
                  onClick={onOpenProfileSetup}
                  className="text-xs font-semibold text-orange-300 underline-offset-4 hover:underline"
                >
                  Complete Profile Setup
                </button>
              )}
            </div>

            {state.profile ? (
              <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 text-sm sm:grid-cols-3 lg:grid-cols-6">
                <div>
                  <dt className="text-xs text-[#9c9287]">Full Name</dt>
                  <dd className="mt-0.5 truncate font-medium text-[#f4efe8]">{displayName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9c9287]">Role</dt>
                  <dd className="mt-0.5 font-medium text-[#f4efe8]">
                    {ROLE_LABELS[state.profile.role] || state.profile.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9c9287]">Stage</dt>
                  <dd className="mt-0.5 font-medium text-[#f4efe8]">
                    {GRADE_LABELS[state.profile.grade] || state.profile.grade}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9c9287]">Account</dt>
                  <dd className="mt-0.5 truncate font-medium text-[#f4efe8]">
                    {state.profile.githubLogin
                      ? `@${state.profile.githubLogin}`
                      : AUTH_LABELS[state.profile.authProvider] || state.profile.authProvider}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9c9287]">Daily Goal</dt>
                  <dd className="mt-0.5 font-mono font-medium text-[#f4efe8] tabular-nums">
                    {state.dailyGoalMinutes} min/day
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#9c9287]">Language</dt>
                  <dd className="mt-0.5 font-medium text-[#f4efe8]">
                    {LANGUAGE_LABELS[state.language]}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-2 text-sm text-[#b8afa5]">
                No profile details collected yet. Complete the short setup to save your goals, name,
                and study preferences—or jump straight into any path below.
              </p>
            )}

            {state.profile && state.profile.aims.length > 0 && (
              <p className="mt-4 text-xs text-[#b8afa5]">
                <span className="text-[#9c9287]">Selected goals: </span>
                <span className="text-[#e6ddd3]">{state.profile.aims.join(' · ')}</span>
              </p>
            )}
          </div>
        </section>

        {/* Section 3: Animated "Choose Path to Learn" Intro & 4 Animated Rectangles */}
        <section
          className="space-y-8 border-t border-[#f4efe8]/10 pt-10 anim-path-rise"
          style={{ '--rise-delay': '140ms' } as CSSProperties}
        >
          <div className="max-w-3xl space-y-3">
            <h2 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8] sm:text-5xl [text-wrap:balance]">
              Choose Your Path to Learn
            </h2>
            <p className="text-sm leading-relaxed text-[#c9bfb4] sm:text-base">
              Every track is a standalone workspace with its own curated roadmap, structured video
              lessons, quizzes, and daily advanced engineering projects. Move your cursor over any
              path below to inspect its focus and press to enter immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {pathStats.map((item, idx) => {
              const Icon = item.visual.icon;
              const isCurrent = item.id === state.activeProfession;
              const cardStyle = {
                '--rise-delay': `${200 + idx * 80}ms`,
                '--spot-color': item.visual.spotColor,
              } as CSSProperties;

              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseMove={handleCardMouseMove}
                  onClick={() => onSelectPath(item.id)}
                  style={cardStyle}
                  className={`path-rect-card anim-path-rise group flex flex-col justify-between rounded-2xl border bg-[#12100e]/88 p-6 text-left backdrop-blur-md sm:p-7 ${
                    isCurrent
                      ? 'border-orange-500/55 shadow-[0_18px_48px_rgba(249,115,22,0.12)]'
                      : 'border-[#f4efe8]/14'
                  } ${item.visual.hoverBorder} hover:shadow-[0_24px_60px_rgba(0,0,0,0.5)]`}
                >
                  <div className="path-rect-sheen" aria-hidden="true" />

                  <div className="relative z-10 space-y-4">
                    {/* Header row */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#f4efe8]/12 bg-[#1b1714] ${item.visual.accentText} transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3`}
                        >
                          <Icon className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-xl font-bold tracking-tight text-[#f4efe8] transition-colors group-hover:text-white sm:text-2xl">
                            {item.meta.title}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-[#9c9287]">
                            {item.visual.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="text-[11px] text-[#8c8277]">Rating</div>
                        <div
                          className={`font-mono text-lg font-bold tabular-nums ${item.visual.accentText}`}
                        >
                          {item.rating}
                        </div>
                      </div>
                    </div>

                    {/* Description below path name */}
                    <p className="text-sm leading-relaxed text-[#c9bfb4]">
                      {item.meta.tagline}
                    </p>

                    {/* What you will learn */}
                    <div className="border-t border-[#f4efe8]/10 pt-4">
                      <div className="text-xs font-semibold text-[#f4efe8]">
                        What you will learn
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#b8afa5] sm:text-[13px]">
                        {item.visual.whatYouLearn.map((point, pIdx) => (
                          <li key={pIdx} className="flex items-start gap-2.5">
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${item.visual.barFill}`}
                              aria-hidden="true"
                            />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Footer row with real progress & enter cue */}
                  <div className="relative z-10 mt-6 flex items-center justify-between gap-4 border-t border-[#f4efe8]/10 pt-4">
                    <div className="flex items-center gap-3 text-xs text-[#9c9287] tabular-nums">
                      <span>
                        {item.lessonsDone}/{item.totalTopics} lessons
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.projectsDone} projects</span>
                      {item.visual.extrasNote && (
                        <>
                          <span className="hidden sm:inline" aria-hidden="true">
                            ·
                          </span>
                          <span className="hidden text-amber-300/90 sm:inline">
                            {item.visual.extrasNote}
                          </span>
                        </>
                      )}
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-transform duration-200 group-hover:translate-x-1 ${item.visual.accentText}`}
                    >
                      <span>{isCurrent ? 'Continue' : 'Start Path'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
