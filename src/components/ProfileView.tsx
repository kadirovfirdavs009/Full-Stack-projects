import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Check,
  Loader2,
  Pencil,
  Settings,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { PROFESSION_CATALOG, PROFESSION_ORDER } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';
import type { LearnerProfile, RoadmapPathId, UserState } from '../types/app';
import {
  deleteCustomAvatarBlob,
  resizeAvatarImage,
  saveCustomAvatarBlob,
} from '../utils/mediaDb';
import { getRankForPoints } from '../utils/storage';

interface ProfileViewProps {
  state: UserState;
  customAvatarUrl: string | null;
  googlePhotoUrl: string | null;
  onUpdateNickname: (nickname: string) => void;
  onAvatarChange: (hasCustomAvatar: boolean) => void;
  onOpenSettings: () => void;
  onOpenProfileSetup: () => void;
  onSelectPath: (pathId: RoadmapPathId) => void;
}

const RANK_COPY: Record<
  'beginner' | 'junior' | 'middle' | 'senior',
  { label: string; colorClass: string; barClass: string; description: string }
> = {
  beginner: {
    label: 'Beginner',
    colorClass: 'text-amber-300',
    barClass: 'bg-amber-400',
    description: 'Building your core habits and programming fundamentals.',
  },
  junior: {
    label: 'Junior',
    colorClass: 'text-sky-300',
    barClass: 'bg-sky-400',
    description: 'Shipping real features, solving daily tasks, and mastering tooling.',
  },
  middle: {
    label: 'Middle',
    colorClass: 'text-emerald-300',
    barClass: 'bg-emerald-400',
    description: 'Designing reliable systems, debugging cleanly, and leading projects.',
  },
  senior: {
    label: 'Senior',
    colorClass: 'text-orange-300',
    barClass: 'bg-orange-500',
    description: 'Consistent mastery across architecture, performance, and engineering craft.',
  },
};

const ROLE_LABELS: Record<LearnerProfile['role'], string> = {
  student: 'Student',
  developer: 'Developer',
  competitive: 'Competitive Programmer',
};

const GRADE_LABELS: Record<LearnerProfile['grade'], string> = {
  under18: 'Under 18',
  graduate: 'University / Graduate',
  adult: 'Professional Learner',
};

const PATH_ACCENTS: Record<RoadmapPathId, { text: string; bar: string }> = {
  fullstack: { text: 'text-orange-300', bar: 'bg-orange-500' },
  backend: { text: 'text-sky-300', bar: 'bg-sky-400' },
  frontend: { text: 'text-emerald-300', bar: 'bg-emerald-400' },
  cpp: { text: 'text-amber-300', bar: 'bg-amber-400' },
};

export function ProfileView({
  state,
  customAvatarUrl,
  googlePhotoUrl,
  onUpdateNickname,
  onAvatarChange,
  onOpenSettings,
  onOpenProfileSetup,
  onSelectPath,
}: ProfileViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [editingNick, setEditingNick] = useState(false);
  const [nickDraft, setNickDraft] = useState(state.profile?.nickname ?? '');
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const avatarSrc = customAvatarUrl || state.profile?.avatarUrl || googlePhotoUrl || null;
  const fullName = state.profile
    ? `${state.profile.firstName} ${state.profile.lastName}`.trim() || 'Developer'
    : 'Developer';
  const currentNickname = state.profile?.nickname?.trim() || '';

  const rankInfo = useMemo(() => getRankForPoints(state.points), [state.points]);
  const rankMeta = RANK_COPY[rankInfo.id];

  const rankProgressPct = useMemo(() => {
    if (rankInfo.next === null) return 100;
    const span = rankInfo.next - rankInfo.min;
    if (span <= 0) return 100;
    return Math.min(100, Math.max(0, Math.round(((state.points - rankInfo.min) / span) * 100)));
  }, [rankInfo, state.points]);

  const totalStudyMinutes = useMemo(() => {
    return Object.values(state.dailyLogs).reduce((sum, entry) => sum + (entry.minutes || 0), 0);
  }, [state.dailyLogs]);

  const activeDaysCount = useMemo(() => {
    return Object.values(state.dailyLogs).filter((d) => d.minutes > 0 || d.points > 0).length;
  }, [state.dailyLogs]);

  const pathStats = useMemo(() => {
    return PROFESSION_ORDER.map((id) => {
      const progress = state.pathProgress[id];
      const totalTopics = PROFESSION_CURRICULUM[id].topics.length;
      const lessonsDone = progress?.completedLessons.length ?? 0;
      const projectsDone = progress?.completedDailyProjects.length ?? 0;
      const challengesDone = progress?.solvedDailyChallenges.length ?? 0;

      const contestRecords = Object.values(state.contestHistory).filter((r) => r.pathId === id);
      const contestsCount = contestRecords.length;

      const acceptedProblemset =
        id === 'cpp'
          ? Object.values(state.problemsetSubmissions).filter((s) => s.verdict === 'accepted')
              .length
          : 0;

      const lessonScores = Object.values(progress?.lessonTestScores ?? {});
      const avgQuiz =
        lessonScores.length > 0
          ? Math.round(lessonScores.reduce((a, b) => a + b, 0) / lessonScores.length)
          : null;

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
        accent: PATH_ACCENTS[id],
        rating,
        lessonsDone,
        totalTopics,
        projectsDone,
        challengesCount: id === 'cpp' ? challengesDone + acceptedProblemset : challengesDone,
        contestsCount,
        avgQuiz,
        completionPct,
      };
    });
  }, [state.pathProgress, state.contestHistory, state.problemsetSubmissions]);

  const portfolioRating = useMemo(() => {
    const sum = pathStats.reduce((acc, p) => acc + p.rating, 0);
    return Math.round(sum / pathStats.length);
  }, [pathStats]);

  const totalLessonsDone = pathStats.reduce((acc, p) => acc + p.lessonsDone, 0);
  const totalProjectsDone = pathStats.reduce((acc, p) => acc + p.projectsDone, 0);
  const totalContests = Object.keys(state.contestHistory).length;
  const totalAcceptedProblems = Object.values(state.problemsetSubmissions).filter(
    (s) => s.verdict === 'accepted'
  ).length;

  const handleSaveNickname = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nickDraft.trim().replace(/^@+/, '').slice(0, 40);
    onUpdateNickname(cleaned);
    setNickDraft(cleaned);
    setEditingNick(false);
    setNotice({
      kind: 'ok',
      text: cleaned ? `Nickname saved as @${cleaned}.` : 'Nickname cleared.',
    });
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setNotice({ kind: 'err', text: 'Please select a PNG, JPG, or WebP image.' });
      return;
    }
    setAvatarBusy(true);
    setNotice(null);
    try {
      const resized = await resizeAvatarImage(file);
      await saveCustomAvatarBlob(resized);
      onAvatarChange(true);
      setNotice({ kind: 'ok', text: 'Profile picture updated and saved locally.' });
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Could not update profile picture.',
      });
    } finally {
      setAvatarBusy(false);
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarBusy(true);
    setNotice(null);
    try {
      await deleteCustomAvatarBlob();
      onAvatarChange(false);
      setNotice({ kind: 'ok', text: 'Custom profile picture removed.' });
    } catch {
      setNotice({ kind: 'err', text: 'Could not remove custom profile picture.' });
    } finally {
      setAvatarBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-10 anim-view-in">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#241f1b] pb-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#f4efe8]">
            Profile
          </h1>
          <p className="mt-0.5 text-xs text-[#9c9287]">
            Identity, current rank tier, and performance statistics across all learning paths.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-2 rounded-lg border border-[#332a22] bg-[#161311] px-3.5 py-2 text-xs font-medium text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200 whitespace-nowrap shrink-0"
        >
          <Settings className="h-3.5 w-3.5 text-orange-400" />
          <span>Settings</span>
        </button>
      </div>

      {/* Hero Profile Block:
          1) Name + editable Nickname ABOVE the big profile picture
          2) BIG profile picture centered
          3) Rating tier (Beginner / Junior / Middle / Senior) BELOW the picture */}
      <section className="flex flex-col items-center rounded-2xl border border-[#2a241f] bg-[#141210]/92 px-6 py-10 text-center sm:px-10 sm:py-12">
        {/* 1. Name & Nickname above the avatar */}
        <div className="max-w-xl space-y-2">
          <h2 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8] sm:text-5xl [text-wrap:balance]">
            {fullName}
          </h2>

          {!editingNick ? (
            <div className="flex items-center justify-center gap-2.5 text-sm">
              {currentNickname ? (
                <span className="font-mono font-medium text-orange-300">@{currentNickname}</span>
              ) : (
                <span className="text-[#8c8277]">No nickname set yet</span>
              )}
              <button
                type="button"
                onClick={() => {
                  setNickDraft(currentNickname);
                  setEditingNick(true);
                  setNotice(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#b8afa5] transition-colors hover:text-orange-300"
              >
                <Pencil className="h-3 w-3" />
                <span>{currentNickname ? 'Edit nickname' : 'Add nickname'}</span>
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSaveNickname}
              className="mx-auto flex max-w-xs items-center justify-center gap-2 pt-1"
            >
              <div className="relative flex-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-[#8c8277]"
                >
                  @
                </span>
                <input
                  type="text"
                  value={nickDraft}
                  onChange={(e) => setNickDraft(e.target.value)}
                  maxLength={40}
                  autoFocus
                  placeholder="your_nickname"
                  aria-label="Nickname"
                  className="w-full rounded-lg border border-[#3a3129] bg-[#0c0b0a] py-2 pl-7 pr-3 font-mono text-sm text-[#f4efe8] placeholder:text-[#6b6259] focus:border-orange-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                aria-label="Save nickname"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-500 text-[#0c0b0a] transition-colors hover:bg-orange-400"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Cancel nickname edit"
                onClick={() => setEditingNick(false)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#332a22] bg-[#1b1815] text-[#a69c91] transition-colors hover:text-[#f4efe8]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>

        {/* 2. Big Profile Picture */}
        <div className="relative mt-7">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={fullName}
              referrerPolicy="no-referrer"
              className="h-44 w-44 rounded-3xl border border-[#3a3129] object-cover shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:h-52 sm:w-52"
            />
          ) : (
            <div className="flex h-44 w-44 items-center justify-center rounded-3xl border border-[#332a22] bg-[#1b1714] text-orange-400 shadow-[0_24px_60px_rgba(0,0,0,0.45)] sm:h-52 sm:w-52">
              <User className="h-20 w-20" />
            </div>
          )}

          <button
            type="button"
            disabled={avatarBusy}
            onClick={() => fileInputRef.current?.click()}
            title="Upload profile picture from computer"
            aria-label="Upload profile picture from computer"
            className="absolute -bottom-2.5 -right-2.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#3a3129] bg-[#1c1815] text-orange-300 shadow-lg transition-colors hover:bg-orange-500 hover:text-[#0c0b0a] disabled:opacity-50"
          >
            {avatarBusy ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Camera className="h-5 w-5" />
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => void handleAvatarUpload(e)}
            className="hidden"
          />
        </div>

        <div className="mt-4 flex items-center justify-center gap-3 text-xs">
          <button
            type="button"
            disabled={avatarBusy}
            onClick={() => fileInputRef.current?.click()}
            className="font-medium text-orange-400 transition-colors hover:text-orange-300"
          >
            Change photo
          </button>
          {customAvatarUrl && (
            <>
              <span className="text-[#5a5149]" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                disabled={avatarBusy}
                onClick={() => void handleRemoveAvatar()}
                className="inline-flex items-center gap-1 font-medium text-[#8c8277] transition-colors hover:text-rose-300"
              >
                <Trash2 className="h-3 w-3" />
                <span>Remove</span>
              </button>
            </>
          )}
        </div>

        {/* 3. Rating tier (Beginner / Junior / Middle / Senior) below the big avatar */}
        <div className="mt-7 w-full max-w-md border-t border-[#26201c] pt-6">
          <div className="text-xs text-[#9c9287]">Current Rating Tier</div>
          <div className={`mt-1 font-display text-3xl font-bold tracking-tight sm:text-4xl ${rankMeta.colorClass}`}>
            {rankMeta.label}
          </div>
          <p className="mt-1.5 text-sm text-[#a69c91]">{rankMeta.description}</p>

          <div className="mt-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[#9c9287] tabular-nums">
              <span>{state.points.toLocaleString()} points</span>
              <span>
                {rankInfo.next !== null
                  ? `${rankInfo.next.toLocaleString()} pts to next tier`
                  : 'Highest tier reached'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#241f1b]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${rankMeta.barClass}`}
                style={{ width: `${rankProgressPct}%` }}
              />
            </div>
          </div>
        </div>

        {notice && (
          <p
            role="status"
            className={`mt-5 text-xs font-medium ${
              notice.kind === 'ok' ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {notice.text}
          </p>
        )}
      </section>

      {/* Rating & Overall Statistics */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#f4efe8]">
            Rating and Statistics
          </h2>
          <span className="text-xs text-[#9c9287] tabular-nums">
            {activeDaysCount} active {activeDaysCount === 1 ? 'day' : 'days'} · Level{' '}
            {state.unlockedLevel} of 5 unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-6 border-y border-[#241f1b] py-6 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <div className="text-xs text-[#9c9287]">Portfolio Rating</div>
            <div className="mt-1 font-mono text-2xl font-bold text-orange-300 tabular-nums">
              {portfolioRating}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9c9287]">Total Points</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
              {state.points.toLocaleString()}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9c9287]">Study Streak</div>
            <div className="mt-1 font-mono text-2xl font-bold text-emerald-300 tabular-nums">
              {state.streakDays}d
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9c9287]">Study Time</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
              {totalStudyMinutes}m
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9c9287]">Lessons Done</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
              {totalLessonsDone}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#9c9287]">Projects Built</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[#f4efe8] tabular-nums">
              {totalProjectsDone}
            </div>
          </div>
        </div>

        {/* All 4 Paths Breakdown Table */}
        <div className="rounded-2xl border border-[#2a241f] bg-[#141210]">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#241f1b] px-5 py-4">
            <h3 className="font-display text-sm font-semibold text-[#f4efe8]">
              Path Ratings Breakdown
            </h3>
            <span className="text-xs text-[#9c9287] tabular-nums">
              {totalContests} contests · {totalAcceptedProblems} problems accepted
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#241f1b] text-xs font-medium text-[#9c9287]">
                  <th className="px-5 py-3">Path</th>
                  <th className="px-4 py-3 text-right">Rating</th>
                  <th className="px-4 py-3 text-right">Lessons</th>
                  <th className="px-4 py-3 text-right">Projects</th>
                  <th className="px-4 py-3 text-right">Challenges</th>
                  <th className="px-4 py-3 text-right">Avg Quiz</th>
                  <th className="px-5 py-3 text-right">Progress</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1f1a16]">
                {pathStats.map((row) => (
                  <tr
                    key={row.id}
                    className="transition-colors hover:bg-[#1a1613]"
                  >
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectPath(row.id)}
                        className="font-medium text-[#f4efe8] transition-colors hover:text-orange-300"
                      >
                        {row.meta.title}
                      </button>
                      {row.id === state.activeProfession && (
                        <span className="ml-2 text-xs text-orange-300">· Current</span>
                      )}
                    </td>
                    <td
                      className={`px-4 py-3.5 text-right font-mono font-semibold tabular-nums ${row.accent.text}`}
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
                      {row.challengesCount}
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-[#d8cfc5] tabular-nums">
                      {row.avgQuiz !== null ? `${row.avgQuiz}%` : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="ml-auto flex w-28 items-center justify-end gap-2.5">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#241f1b]">
                          <div
                            className={`h-full rounded-full ${row.accent.bar}`}
                            style={{ width: `${row.completionPct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono text-xs text-[#a69c91] tabular-nums">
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
      </section>

      {/* Account Information */}
      <section className="border-t border-[#241f1b] pt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[#f4efe8]">
            Account Information
          </h2>
          {!state.profile && (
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
          <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4 text-sm sm:grid-cols-4">
            <div>
              <dt className="text-xs text-[#9c9287]">Email</dt>
              <dd className="mt-0.5 truncate font-medium text-[#f4efe8]">
                {state.profile.email || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#9c9287]">Role</dt>
              <dd className="mt-0.5 font-medium text-[#f4efe8]">
                {ROLE_LABELS[state.profile.role]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#9c9287]">Stage</dt>
              <dd className="mt-0.5 font-medium text-[#f4efe8]">
                {GRADE_LABELS[state.profile.grade]}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#9c9287]">GitHub</dt>
              <dd className="mt-0.5 truncate font-medium text-[#f4efe8]">
                {state.profile.githubLogin ? `@${state.profile.githubLogin}` : 'Not connected'}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-2 text-sm text-[#9c9287]">
            You can upload a profile picture and set a nickname right now. Complete setup anytime to
            add your email, goals, and study role.
          </p>
        )}
      </section>
    </div>
  );
}
