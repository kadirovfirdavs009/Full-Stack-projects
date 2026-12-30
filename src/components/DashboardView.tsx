import { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ExternalLink,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import type { AppView, UserState } from '../types/app';
import type { TranslationDict } from '../i18n/translations';
import { getPastDateKeys, getRankForPoints, getTodayKey } from '../utils/storage';
import { PROFESSION_CATALOG } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';

interface DashboardViewProps {
  t: TranslationDict;
  state: UserState;
  customAvatarUrl?: string | null;
  onNavigate: (view: AppView) => void;
  onOpenProfessionSwitcher: () => void;
  onLogMinutes: (minutes: number) => void;
}

export function DashboardView({
  t,
  state,
  customAvatarUrl,
  onNavigate,
  onOpenProfessionSwitcher,
  onLogMinutes,
}: DashboardViewProps) {
  const rank = getRankForPoints(state.points);
  const rankProgress =
    rank.next === null
      ? 100
      : Math.min(100, Math.round(((state.points - rank.min) / (rank.next - rank.min)) * 100));

  const todayKey = getTodayKey();
  const todayMinutes = state.dailyLogs[todayKey]?.minutes ?? 0;
  const goalPct = Math.min(100, Math.round((todayMinutes / state.dailyGoalMinutes) * 100));

  // Study timer
  const [timerRunning, setTimerRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const formattedTime = `${String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:${String(
    elapsedSec % 60
  ).padStart(2, '0')}`;

  const saveTimerSession = () => {
    const mins = Math.max(1, Math.round(elapsedSec / 60));
    if (elapsedSec >= 30) {
      onLogMinutes(mins);
      setElapsedSec(0);
      setTimerRunning(false);
    }
  };

  // 7-day chart data
  const last7Keys = getPastDateKeys(7);
  const last7Data = last7Keys.map((key) => {
    const dt = new Date(key + 'T12:00:00');
    const dayLabel = dt.toLocaleDateString(undefined, { weekday: 'short' });
    return {
      key,
      day: dayLabel,
      points: state.dailyLogs[key]?.points ?? 0,
      minutes: state.dailyLogs[key]?.minutes ?? 0,
    };
  });
  const maxPts = Math.max(50, ...last7Data.map((d) => d.points));

  const heroAvatar = customAvatarUrl || state.profile?.avatarUrl || null;
  const activeMeta = PROFESSION_CATALOG[state.activeProfession];
  const curriculum = PROFESSION_CURRICULUM[state.activeProfession];
  const pathProg = state.pathProgress[state.activeProfession];
  const dailyDoneCount = activeMeta.dailyFiveProjects.filter((p) =>
    pathProg.completedDailyProjects.includes(`${todayKey}:${p.id}`)
  ).length;
  const topicsDoneCount = curriculum.topics.filter((topic) =>
    pathProg.completedLessons.includes(topic.id)
  ).length;

  return (
    <div className="space-y-8 anim-view-in">
      {/* Hero header */}
      <section className="flex flex-col justify-between gap-6 border-b border-[#241f1b] pb-8 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="flex items-start gap-4">
            {heroAvatar && (
              <img
                src={heroAvatar}
                alt={state.profile?.firstName || 'Profile'}
                className="mt-0.5 h-14 w-14 shrink-0 rounded-2xl border border-[#332a22] object-cover shadow-lg"
              />
            )}
            <div className="min-w-0">
              <p className={`text-xs font-medium ${activeMeta.accentText}`}>
                {activeMeta.title}
                {state.profile ? ` · Welcome back, ${state.profile.firstName}` : ''}
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#f4efe8] sm:text-4xl [text-wrap:balance]">
                {activeMeta.title} Workspace
              </h1>
            </div>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#a69c91] sm:text-base">
            {activeMeta.heroDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 whitespace-nowrap"
          >
            Open Roadmap ({dailyDoneCount}/5)
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onOpenProfessionSwitcher}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2d2620] bg-[#161311] px-4 py-2.5 text-sm font-medium text-[#f4efe8] transition-colors hover:border-orange-500/45 hover:bg-[#1f1b17] whitespace-nowrap"
          >
            <ArrowLeftRight className="h-4 w-4 text-orange-400" />
            Change Profession
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="inline-flex items-center gap-2 rounded-xl border border-[#2d2620] bg-[#161311] px-4 py-2.5 text-sm font-medium text-[#f4efe8] transition-colors hover:bg-[#1f1b17] whitespace-nowrap"
          >
            {activeMeta.shortTitle} Projects ({dailyDoneCount}/5)
          </button>
        </div>
      </section>

      {/* Primary stats row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
          <div className="text-xs text-[#a69c91]">{t.points}</div>
          <div className="mt-2 font-display text-3xl font-bold text-[#f4efe8] tabular-nums">
            {state.points}
          </div>
          <div className="mt-2 text-xs text-[#8c8277]">
            {rank.next !== null
              ? `${rank.next - state.points} pts to next rank`
              : 'Top rank achieved'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
          <div className="text-xs text-[#a69c91]">{t.rank}</div>
          <div className="mt-2 font-display text-3xl font-bold text-orange-400">
            {t.ranks[rank.id]}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#241f1b]">
            <div
              className="h-full rounded-full bg-orange-500 transition-all duration-300"
              style={{ width: `${rankProgress}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
          <div className="text-xs text-[#a69c91]">{t.streak}</div>
          <div className="mt-2 flex items-center gap-2">
            <Flame
              className={`h-7 w-7 ${
                state.streakDays > 0 ? 'text-orange-500 anim-flame' : 'text-[#554d45]'
              }`}
            />
            <span className="font-display text-3xl font-bold text-[#f4efe8] tabular-nums">
              {state.streakDays}
            </span>
            <span className="text-sm text-[#a69c91]">
              {state.streakDays === 1 ? t.day : t.days}
            </span>
          </div>
          <div className="mt-2 text-xs text-[#8c8277]">
            {state.lastStudyDate === todayKey
              ? 'Active today'
              : 'Complete any task today to keep your flame lit'}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
          <div className="flex items-center justify-between text-xs text-[#a69c91]">
            <span>{t.dailyGoal}</span>
            <span className="tabular-nums text-[#f4efe8]">
              {todayMinutes}/{state.dailyGoalMinutes} {t.minutes}
            </span>
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[#f4efe8] tabular-nums">
            {goalPct}%
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#241f1b]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                goalPct >= 100 ? 'bg-emerald-500' : 'bg-orange-500'
              }`}
              style={{ width: `${goalPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Active Courses + Study Timer split */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#f4efe8]">
                {activeMeta.title} · Course Topics
              </h2>
              <p className="mt-0.5 text-xs text-[#8c8277] tabular-nums">
                {topicsDoneCount}/{curriculum.topics.length} completed · Video previews &amp; W3Schools guides included
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('courses')}
              className="text-xs font-medium text-orange-400 hover:text-orange-300"
            >
              View all {curriculum.topics.length} topics
            </button>
          </div>
          <div className="mt-5 divide-y divide-[#241f1b]">
            {curriculum.topics.slice(0, 5).map((topic) => {
              const done = pathProg.completedLessons.includes(topic.id);

              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onNavigate('courses')}
                  className="group flex w-full flex-col gap-2 py-3.5 text-left transition-colors hover:bg-[#191613] sm:flex-row sm:items-center sm:justify-between sm:rounded-xl sm:px-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8c8277]">
                      <span className={`font-semibold tabular-nums ${activeMeta.accentText}`}>
                        Topic {String(topic.order).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.level}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.duration}</span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t.completed}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-1 truncate font-display text-base font-semibold text-[#f4efe8] group-hover:text-orange-300">
                      {topic.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-medium text-orange-300 tabular-nums">
                      +{topic.points} pts
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#736a60] transition-transform group-hover:translate-x-0.5 group-hover:text-orange-400" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Study Timer */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#a69c91]">
              <Timer className="h-4 w-4 text-orange-400" />
              <span>{t.studyTimer}</span>
            </div>
            <div className="mt-5 font-mono text-5xl font-semibold tracking-tight text-[#f4efe8] tabular-nums">
              {formattedTime}
            </div>
            <p className="mt-2 text-xs text-[#8c8277]">
              Earn 2 points per focused minute logged toward your daily goal.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  timerRunning
                    ? 'bg-[#2a241f] text-[#f4efe8] hover:bg-[#383029]'
                    : 'bg-orange-500 text-[#0c0b0a] hover:bg-orange-400'
                }`}
              >
                {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                {timerRunning ? t.pauseTimer : t.startTimer}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSec(0);
                }}
                aria-label={t.resetTimer}
                className="inline-flex items-center justify-center rounded-xl border border-[#2a241f] bg-[#1b1815] px-3 py-2.5 text-[#a69c91] transition-colors hover:bg-[#25201b] hover:text-[#f4efe8]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={elapsedSec < 30}
                onClick={saveTimerSession}
                className="flex-1 rounded-lg border border-[#2a241f] bg-[#1b1815] px-3 py-2 text-xs font-medium text-[#f4efe8] transition-colors hover:bg-[#241f1b] disabled:opacity-40"
              >
                Save session
              </button>
              <button
                type="button"
                onClick={() => onLogMinutes(5)}
                className="rounded-lg border border-[#2a241f] bg-[#1b1815] px-3 py-2 text-xs font-medium text-orange-300 transition-colors hover:bg-[#241f1b]"
              >
                {t.logMinute}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7-day chart & recent activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#f4efe8]">
              {t.weeklyActivity}
            </h2>
            <span className="text-xs text-[#8c8277] tabular-nums">
              {last7Data.reduce((s, d) => s + d.points, 0)} pts ·{' '}
              {last7Data.reduce((s, d) => s + d.minutes, 0)} {t.minutes}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-7 gap-3">
            {last7Data.map((d) => {
              const barPct = Math.round((d.points / maxPts) * 100);
              const isToday = d.key === todayKey;
              return (
                <div key={d.key} className="flex flex-col items-center gap-2">
                  <span className="text-[11px] text-[#8c8277] tabular-nums">{d.points}</span>
                  <div className="flex h-28 w-full max-w-[44px] items-end rounded-lg bg-[#1d1915] p-1">
                    <div
                      className={`w-full rounded-md transition-all duration-300 ${
                        d.points > 0
                          ? isToday
                            ? 'bg-orange-400'
                            : 'bg-orange-500/70'
                          : 'bg-[#2a241f]'
                      }`}
                      style={{ height: `${Math.max(8, barPct)}%` }}
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      isToday ? 'font-semibold text-orange-300' : 'text-[#8c8277]'
                    }`}
                  >
                    {d.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
          <h2 className="font-display text-lg font-semibold text-[#f4efe8]">
            {t.recentActivity}
          </h2>
          {state.recentActivity.length === 0 ? (
            <p className="mt-4 text-sm text-[#8c8277]">{t.noActivityYet}</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {state.recentActivity.slice(0, 6).map((item) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 border-b border-[#211d19] pb-2.5 text-xs last:border-b-0 last:pb-0"
                >
                  <span className="text-[#d6ccc2]">{item.label}</span>
                  <span className="shrink-0 font-semibold text-emerald-400 tabular-nums">
                    +{item.points}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Active Profession 4-Week Program & Essential Tools */}
      <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-orange-400" />
            <h2 className="font-display text-lg font-semibold text-[#f4efe8]">
              {activeMeta.shortTitle} 4-Week Mastery Plan
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="text-xs font-medium text-orange-400 hover:text-orange-300"
          >
            Open full curriculum
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {curriculum.weeklyPlan.map((wk) => (
            <div
              key={wk.week}
              className="rounded-xl border border-[#241f1b] bg-[#191613] p-4 space-y-1.5"
            >
              <div className={`text-[11px] font-semibold ${activeMeta.accentText}`}>
                Week {wk.week}
              </div>
              <div className="font-display text-sm font-bold text-[#f4efe8]">{wk.title}</div>
              <p className="text-xs leading-relaxed text-[#a69c91]">{wk.milestone}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#241f1b] pt-4">
          <span className="text-xs text-[#8c8277] mr-1">Core tools:</span>
          {curriculum.tools.slice(0, 5).map((tool) => (
            <a
              key={tool.name}
              href={tool.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[#2d2620] bg-[#1a1613] px-2.5 py-1 text-[11px] text-[#d6ccc2] transition-colors hover:border-orange-500/45 hover:text-orange-200"
            >
              {tool.name}
              <ExternalLink className="h-2.5 w-2.5 opacity-70" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
