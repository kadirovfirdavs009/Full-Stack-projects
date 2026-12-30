import type {
  ContestCodeSubmission,
  ContestRecord,
  CourseId,
  CourseProgress,
  LearnerGrade,
  LearnerProfile,
  LearnerRole,
  MotionPreference,
  PathProgress,
  ProblemsetLanguage,
  ProblemsetSubmission,
  RankId,
  RoadmapPathId,
  StudyPath,
  UserState,
} from '../types/app';

const STORAGE_KEY = 'seniorforge_state_v1';

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPastDateKeys(days: number): string[] {
  const keys: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const dt = new Date(now);
    dt.setDate(now.getDate() - i);
    keys.push(getTodayKey(dt));
  }
  return keys;
}

export function defaultPathProgress(): PathProgress {
  return {
    completedLessons: [],
    lessonTestScores: {},
    completedDailyProjects: [],
    solvedDailyChallenges: [],
  };
}

export function defaultCourseProgress(): CourseProgress {
  return {
    lessonRead: false,
    predictSolved: false,
    bugFixed: false,
    tasksSolved: [],
    bestQuizScore: null,
    quizPassed: false,
    quizWeakPoints: [],
    bestExamScore: null,
    examPassed: false,
    examWeakPoints: [],
    miniProjectDone: false,
  };
}

export function createInitialState(): UserState {
  return {
    version: 1,
    language: 'en',
    motionPreference: 'system',
    dailyGoalMinutes: 30,
    points: 0,
    streakDays: 0,
    lastStudyDate: null,
    unlockedLevel: 1,
    passedLevels: [],
    dailyLogs: {},
    recentActivity: [],
    awardedKeys: [],
    courses: {
      html: defaultCourseProgress(),
      css: defaultCourseProgress(),
      js: defaultCourseProgress(),
    },
    projects: {},
    musicVolume: 0.35,
    musicMuted: false,
    musicTrackId: 'midnight-horizon',
    musicAutoPlay: true,
    musicLoopMode: 'endless',
    musicShuffle: false,
    backgroundId: 'embers',
    activeProfession: 'fullstack',
    pathProgress: {
      fullstack: defaultPathProgress(),
      frontend: defaultPathProgress(),
      backend: defaultPathProgress(),
      cpp: defaultPathProgress(),
    },
    contestHistory: {},
    contestSubmissions: {},
    problemsetSubmissions: {},
    profile: null,
  };
}

export function getRankForPoints(points: number): {
  id: RankId;
  min: number;
  next: number | null;
} {
  if (points >= 3500) return { id: 'senior', min: 3500, next: null };
  if (points >= 1500) return { id: 'middle', min: 1500, next: 3500 };
  if (points >= 500) return { id: 'junior', min: 500, next: 1500 };
  return { id: 'beginner', min: 0, next: 500 };
}

export function computeUpdatedStreak(
  currentStreak: number,
  lastStudyDate: string | null,
  todayKey = getTodayKey()
): { streakDays: number; lastStudyDate: string } {
  if (lastStudyDate === todayKey) {
    return { streakDays: Math.max(1, currentStreak), lastStudyDate: todayKey };
  }
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = getTodayKey(yesterday);
  if (lastStudyDate === yesterdayKey) {
    return { streakDays: Math.max(1, currentStreak) + 1, lastStudyDate: todayKey };
  }
  return { streakDays: 1, lastStudyDate: todayKey };
}

export function awardActivity(
  state: UserState,
  label: string,
  points: number,
  uniqueKey?: string,
  minutesToAdd = 0
): { state: UserState; awarded: boolean } {
  if (uniqueKey && state.awardedKeys.includes(uniqueKey)) {
    return { state, awarded: false };
  }

  const todayKey = getTodayKey();
  const prevLog = state.dailyLogs[todayKey] ?? { date: todayKey, points: 0, minutes: 0 };
  const updatedStreak = computeUpdatedStreak(state.streakDays, state.lastStudyDate, todayKey);
  const event = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    label,
    points,
  };

  return {
    awarded: true,
    state: {
      ...state,
      points: state.points + points,
      streakDays: updatedStreak.streakDays,
      lastStudyDate: updatedStreak.lastStudyDate,
      awardedKeys: uniqueKey ? [...state.awardedKeys, uniqueKey] : state.awardedKeys,
      dailyLogs: {
        ...state.dailyLogs,
        [todayKey]: {
          date: todayKey,
          points: prevLog.points + points,
          minutes: prevLog.minutes + minutesToAdd,
        },
      },
      recentActivity: [event, ...state.recentActivity].slice(0, 25),
    },
  };
}

export function logStudyMinutes(state: UserState, minutes: number): UserState {
  if (minutes <= 0) return state;
  const todayKey = getTodayKey();
  const prevLog = state.dailyLogs[todayKey] ?? { date: todayKey, points: 0, minutes: 0 };
  const updatedStreak = computeUpdatedStreak(state.streakDays, state.lastStudyDate, todayKey);
  const bonusPoints = minutes * 2;
  const event = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    label: `Focused study (${minutes}m)`,
    points: bonusPoints,
  };

  return {
    ...state,
    points: state.points + bonusPoints,
    streakDays: updatedStreak.streakDays,
    lastStudyDate: updatedStreak.lastStudyDate,
    dailyLogs: {
      ...state.dailyLogs,
      [todayKey]: {
        date: todayKey,
        points: prevLog.points + bonusPoints,
        minutes: prevLog.minutes + minutes,
      },
    },
    recentActivity: [event, ...state.recentActivity].slice(0, 25),
  };
}

function normalizeProfile(raw: unknown): LearnerProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  const validRoles: LearnerRole[] = ['student', 'developer', 'competitive'];
  const validGrades: LearnerGrade[] = ['under18', 'graduate', 'adult'];
  const validPaths: StudyPath[] = ['backend', 'frontend', 'fullstack', 'cpp'];

  if (
    !validRoles.includes(p.role as LearnerRole) ||
    !validGrades.includes(p.grade as LearnerGrade) ||
    !validPaths.includes(p.studyPath as StudyPath) ||
    typeof p.firstName !== 'string' ||
    !p.firstName.trim()
  ) {
    return null;
  }

  return {
    aims: Array.isArray(p.aims)
      ? p.aims.filter((a): a is string => typeof a === 'string' && a.trim().length > 0).slice(0, 10)
      : [],
    role: p.role as LearnerRole,
    grade: p.grade as LearnerGrade,
    firstName: p.firstName.trim().slice(0, 80),
    lastName: typeof p.lastName === 'string' ? p.lastName.trim().slice(0, 80) : '',
    nickname:
      typeof p.nickname === 'string' && p.nickname.trim().length > 0
        ? p.nickname.trim().replace(/^@+/, '').slice(0, 40)
        : undefined,
    email: typeof p.email === 'string' ? p.email.trim().slice(0, 160) : '',
    authProvider:
      p.authProvider === 'github'
        ? 'github'
        : p.authProvider === 'google'
          ? 'google'
          : 'email',
    githubLogin: typeof p.githubLogin === 'string' ? p.githubLogin.trim().slice(0, 80) : undefined,
    avatarUrl:
      typeof p.avatarUrl === 'string' && p.avatarUrl.startsWith('https://')
        ? p.avatarUrl.slice(0, 300)
        : undefined,
    hasCustomAvatar: Boolean(p.hasCustomAvatar),
    studyPath: p.studyPath as StudyPath,
    completedAt:
      typeof p.completedAt === 'string' ? p.completedAt : new Date().toISOString(),
  };
}

function normalizeState(raw: unknown): UserState {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, unknown>;

  const lang = r.language === 'tj' || r.language === 'ru' ? r.language : 'en';
  const motionValues: MotionPreference[] = ['system', 'full', 'reduced', 'off'];
  const motionPreference = motionValues.includes(r.motionPreference as MotionPreference)
    ? (r.motionPreference as MotionPreference)
    : 'system';

  const coursesRaw = (r.courses && typeof r.courses === 'object'
    ? r.courses
    : {}) as Partial<Record<CourseId, Partial<CourseProgress>>>;

  const mergeCourse = (id: CourseId): CourseProgress => {
    const c = coursesRaw[id];
    const def = defaultCourseProgress();
    if (!c || typeof c !== 'object') return def;
    return {
      ...def,
      ...c,
      tasksSolved: Array.isArray(c.tasksSolved) ? c.tasksSolved.filter((x) => typeof x === 'string') : [],
      quizWeakPoints: Array.isArray(c.quizWeakPoints) ? c.quizWeakPoints.filter((x) => typeof x === 'string') : [],
      examWeakPoints: Array.isArray(c.examWeakPoints) ? c.examWeakPoints.filter((x) => typeof x === 'string') : [],
    };
  };

  return {
    version: 1,
    language: lang,
    motionPreference,
    dailyGoalMinutes:
      typeof r.dailyGoalMinutes === 'number' && r.dailyGoalMinutes >= 10 && r.dailyGoalMinutes <= 240
        ? Math.round(r.dailyGoalMinutes)
        : 30,
    points: typeof r.points === 'number' && r.points >= 0 ? Math.round(r.points) : 0,
    streakDays: typeof r.streakDays === 'number' && r.streakDays >= 0 ? Math.round(r.streakDays) : 0,
    lastStudyDate: typeof r.lastStudyDate === 'string' ? r.lastStudyDate : null,
    unlockedLevel:
      typeof r.unlockedLevel === 'number' && r.unlockedLevel >= 1 && r.unlockedLevel <= 5
        ? Math.round(r.unlockedLevel)
        : 1,
    passedLevels: Array.isArray(r.passedLevels)
      ? r.passedLevels.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 5)
      : [],
    dailyLogs:
      r.dailyLogs && typeof r.dailyLogs === 'object'
        ? (r.dailyLogs as UserState['dailyLogs'])
        : {},
    recentActivity: Array.isArray(r.recentActivity)
      ? (r.recentActivity as UserState['recentActivity']).slice(0, 25)
      : [],
    awardedKeys: Array.isArray(r.awardedKeys)
      ? r.awardedKeys.filter((x): x is string => typeof x === 'string')
      : [],
    courses: {
      html: mergeCourse('html'),
      css: mergeCourse('css'),
      js: mergeCourse('js'),
    },
    projects:
      r.projects && typeof r.projects === 'object'
        ? (r.projects as UserState['projects'])
        : {},
    musicVolume:
      typeof r.musicVolume === 'number' && r.musicVolume >= 0 && r.musicVolume <= 1
        ? r.musicVolume
        : 0.35,
    musicMuted: Boolean(r.musicMuted),
    musicTrackId:
      typeof r.musicTrackId === 'string' && r.musicTrackId.trim().length > 0
        ? r.musicTrackId
        : 'midnight-horizon',
    musicAutoPlay: typeof r.musicAutoPlay === 'boolean' ? r.musicAutoPlay : true,
    musicLoopMode: r.musicLoopMode === 'single' ? 'single' : 'endless',
    musicShuffle: Boolean(r.musicShuffle),
    backgroundId:
      typeof r.backgroundId === 'string' && r.backgroundId.trim().length > 0
        ? r.backgroundId
        : 'embers',
    activeProfession: (() => {
      const valid: RoadmapPathId[] = ['fullstack', 'frontend', 'backend', 'cpp'];
      if (valid.includes(r.activeProfession as RoadmapPathId)) {
        return r.activeProfession as RoadmapPathId;
      }
      const prof = normalizeProfile(r.profile);
      if (prof && valid.includes(prof.studyPath)) return prof.studyPath;
      return 'fullstack';
    })(),
    pathProgress: (() => {
      const rawPaths =
        r.pathProgress && typeof r.pathProgress === 'object'
          ? (r.pathProgress as Partial<Record<RoadmapPathId, Partial<PathProgress>>>)
          : {};
      const mergePath = (id: RoadmapPathId): PathProgress => {
        const p = rawPaths[id];
        if (!p || typeof p !== 'object') return defaultPathProgress();
        return {
          completedLessons: Array.isArray(p.completedLessons)
            ? p.completedLessons.filter((x): x is string => typeof x === 'string')
            : [],
          lessonTestScores:
            p.lessonTestScores && typeof p.lessonTestScores === 'object'
              ? (p.lessonTestScores as Record<string, number>)
              : {},
          completedDailyProjects: Array.isArray(p.completedDailyProjects)
            ? p.completedDailyProjects.filter((x): x is string => typeof x === 'string')
            : [],
          solvedDailyChallenges: Array.isArray(p.solvedDailyChallenges)
            ? p.solvedDailyChallenges.filter((x): x is string => typeof x === 'string')
            : [],
        };
      };
      return {
        fullstack: mergePath('fullstack'),
        frontend: mergePath('frontend'),
        backend: mergePath('backend'),
        cpp: mergePath('cpp'),
      };
    })(),
    contestHistory: (() => {
      const validPaths: RoadmapPathId[] = ['fullstack', 'frontend', 'backend', 'cpp'];
      if (!r.contestHistory || typeof r.contestHistory !== 'object') return {};
      const out: Record<string, ContestRecord> = {};
      for (const [key, val] of Object.entries(r.contestHistory as Record<string, unknown>)) {
        if (!val || typeof val !== 'object') continue;
        const rec = val as Record<string, unknown>;
        if (
          typeof rec.dateKey !== 'string' ||
          !validPaths.includes(rec.pathId as RoadmapPathId) ||
          typeof rec.score !== 'number'
        ) {
          continue;
        }
        const answers: Record<string, number> = {};
        if (rec.answers && typeof rec.answers === 'object') {
          for (const [qid, ans] of Object.entries(rec.answers as Record<string, unknown>)) {
            if (typeof ans === 'number' && Number.isFinite(ans)) answers[qid] = ans;
          }
        }
        out[key] = {
          contestKey: typeof rec.contestKey === 'string' ? rec.contestKey : key,
          dateKey: rec.dateKey,
          pathId: rec.pathId as RoadmapPathId,
          roundNumber: typeof rec.roundNumber === 'number' ? Math.max(1, Math.round(rec.roundNumber)) : 1,
          score: Math.min(100, Math.max(0, Math.round(rec.score))),
          correctCount: typeof rec.correctCount === 'number' ? Math.min(5, Math.max(0, Math.round(rec.correctCount))) : 0,
          totalQuestions: typeof rec.totalQuestions === 'number' ? Math.max(1, Math.round(rec.totalQuestions)) : 5,
          durationSec: typeof rec.durationSec === 'number' ? Math.max(0, Math.round(rec.durationSec)) : 0,
          bestPoints: typeof rec.bestPoints === 'number' ? Math.max(0, Math.round(rec.bestPoints)) : 0,
          answers,
          completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : new Date().toISOString(),
        };
      }
      return out;
    })(),
    contestSubmissions: (() => {
      const validPaths: RoadmapPathId[] = ['fullstack', 'frontend', 'backend', 'cpp'];
      if (!r.contestSubmissions || typeof r.contestSubmissions !== 'object') return {};
      const out: Record<string, ContestCodeSubmission> = {};
      for (const [key, val] of Object.entries(r.contestSubmissions as Record<string, unknown>)) {
        if (!val || typeof val !== 'object') continue;
        const s = val as Record<string, unknown>;
        if (
          typeof s.dateKey !== 'string' ||
          typeof s.questionId !== 'string' ||
          !validPaths.includes(s.pathId as RoadmapPathId) ||
          typeof s.code !== 'string'
        ) {
          continue;
        }
        const testResults = Array.isArray(s.testResults)
          ? s.testResults
              .filter((tr): tr is Record<string, unknown> => Boolean(tr && typeof tr === 'object'))
              .map((tr) => ({
                label: typeof tr.label === 'string' ? tr.label : 'Test',
                input: typeof tr.input === 'string' ? tr.input : '',
                expected: typeof tr.expected === 'string' ? tr.expected : '',
                actual: typeof tr.actual === 'string' ? tr.actual : '',
                passed: Boolean(tr.passed),
                error: typeof tr.error === 'string' ? tr.error : undefined,
              }))
              .slice(0, 10)
          : [];
        const verdict =
          s.verdict === 'accepted' ? 'accepted' : s.verdict === 'failed' ? 'failed' : 'pending';
        out[key] = {
          submissionKey: typeof s.submissionKey === 'string' ? s.submissionKey : key,
          dateKey: s.dateKey,
          pathId: s.pathId as RoadmapPathId,
          questionId: s.questionId,
          language: s.language === 'cpp' ? 'cpp' : 'javascript',
          code: s.code.slice(0, 12000),
          verdict,
          statusLabel: typeof s.statusLabel === 'string' ? s.statusLabel : verdict === 'accepted' ? 'Accepted' : 'Failed',
          summary: typeof s.summary === 'string' ? s.summary : '',
          feedback: typeof s.feedback === 'string' ? s.feedback : undefined,
          passedCount: typeof s.passedCount === 'number' ? Math.max(0, Math.round(s.passedCount)) : 0,
          totalTests: typeof s.totalTests === 'number' ? Math.max(0, Math.round(s.totalTests)) : testResults.length,
          testResults,
          submittedAt: typeof s.submittedAt === 'string' ? s.submittedAt : new Date().toISOString(),
        };
      }
      return out;
    })(),
    problemsetSubmissions: (() => {
      const validLangs: ProblemsetLanguage[] = [
        'cpp',
        'python',
        'javascript',
        'java',
        'csharp',
        'go',
        'rust',
      ];
      if (!r.problemsetSubmissions || typeof r.problemsetSubmissions !== 'object') return {};
      const out: Record<string, ProblemsetSubmission> = {};
      for (const [key, val] of Object.entries(r.problemsetSubmissions as Record<string, unknown>)) {
        if (!val || typeof val !== 'object') continue;
        const s = val as Record<string, unknown>;
        if (typeof s.problemId !== 'string' || typeof s.code !== 'string') continue;
        const lang = validLangs.includes(s.language as ProblemsetLanguage)
          ? (s.language as ProblemsetLanguage)
          : 'cpp';
        const verdict =
          s.verdict === 'accepted' ? 'accepted' : s.verdict === 'failed' ? 'failed' : 'pending';
        const testResults = Array.isArray(s.testResults)
          ? s.testResults
              .filter((tr): tr is Record<string, unknown> => Boolean(tr && typeof tr === 'object'))
              .map((tr) => ({
                label: typeof tr.label === 'string' ? tr.label : 'Sample',
                input: typeof tr.input === 'string' ? tr.input : '',
                expected: typeof tr.expected === 'string' ? tr.expected : '',
                actual: typeof tr.actual === 'string' ? tr.actual : '',
                passed: Boolean(tr.passed),
                error: typeof tr.error === 'string' ? tr.error : undefined,
              }))
              .slice(0, 10)
          : [];
        out[key] = {
          problemId: s.problemId,
          problemName: typeof s.problemName === 'string' ? s.problemName : s.problemId,
          rating: typeof s.rating === 'number' ? Math.round(s.rating) : 800,
          language: lang,
          code: s.code.slice(0, 15000),
          verdict,
          statusLabel:
            typeof s.statusLabel === 'string'
              ? s.statusLabel
              : verdict === 'accepted'
                ? 'Accepted'
                : 'Failed',
          summary: typeof s.summary === 'string' ? s.summary : '',
          feedback: typeof s.feedback === 'string' ? s.feedback : undefined,
          timeComplexity: typeof s.timeComplexity === 'string' ? s.timeComplexity : undefined,
          passedCount: typeof s.passedCount === 'number' ? Math.max(0, Math.round(s.passedCount)) : 0,
          totalTests:
            typeof s.totalTests === 'number'
              ? Math.max(0, Math.round(s.totalTests))
              : testResults.length,
          testResults,
          submittedAt: typeof s.submittedAt === 'string' ? s.submittedAt : new Date().toISOString(),
        };
      }
      return out;
    })(),
    profile: normalizeProfile(r.profile),
  };
}

export function loadUserState(): UserState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return normalizeState(parsed);
  } catch {
    return createInitialState();
  }
}

export function saveUserState(state: UserState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/** Strict allowlist export guaranteeing zero tokens or secrets are included. */
export function buildSafeBackupJson(state: UserState): string {
  const safePayload = {
    app: 'ITGuide',
    exportedAt: new Date().toISOString(),
    version: 1,
    data: {
      version: 1,
      language: state.language,
      motionPreference: state.motionPreference,
      dailyGoalMinutes: state.dailyGoalMinutes,
      points: state.points,
      streakDays: state.streakDays,
      lastStudyDate: state.lastStudyDate,
      unlockedLevel: state.unlockedLevel,
      passedLevels: state.passedLevels,
      dailyLogs: state.dailyLogs,
      recentActivity: state.recentActivity,
      awardedKeys: state.awardedKeys,
      courses: state.courses,
      projects: state.projects,
      musicVolume: state.musicVolume,
      musicMuted: state.musicMuted,
      musicTrackId: state.musicTrackId,
      musicAutoPlay: state.musicAutoPlay,
      musicLoopMode: state.musicLoopMode,
      musicShuffle: state.musicShuffle,
      backgroundId: state.backgroundId,
      activeProfession: state.activeProfession,
      pathProgress: state.pathProgress,
      contestHistory: state.contestHistory,
      contestSubmissions: state.contestSubmissions,
      problemsetSubmissions: state.problemsetSubmissions,
      profile: state.profile ?? null,
    },
  };
  return JSON.stringify(safePayload, null, 2);
}

export function parseBackupJson(rawText: string): { ok: true; state: UserState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid backup file format.' };
    }
    const payload =
      (parsed.app === 'ITGuide' || parsed.app === 'SeniorForge') && parsed.data
        ? parsed.data
        : parsed;
    if (typeof payload !== 'object' || payload === null) {
      return { ok: false, error: 'Missing ITGuide progress data in backup file.' };
    }
    return { ok: true, state: normalizeState(payload) };
  } catch {
    return { ok: false, error: 'Could not read JSON file. Please choose a valid ITGuide backup.' };
  }
}
