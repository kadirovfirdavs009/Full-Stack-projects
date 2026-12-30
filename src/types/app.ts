export type Language = 'en' | 'tj' | 'ru';

export type MotionPreference = 'system' | 'full' | 'reduced' | 'off';

export type AppView =
  | 'dashboard'
  | 'roadmap'
  | 'courses'
  | 'projects'
  | 'contest'
  | 'problemset'
  | 'profile'
  | 'settings';

export type CourseId = 'html' | 'css' | 'js';

export type RankId = 'beginner' | 'junior' | 'middle' | 'senior';

export type SandboxLanguage = 'html' | 'css' | 'js';

export interface QuizQuestion {
  id: string;
  concept: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PredictOutputExercise {
  id: string;
  prompt: string;
  code: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface FixBugExercise {
  id: string;
  prompt: string;
  buggyCode: string;
  hint: string;
  language: SandboxLanguage;
  checks: SandboxCheck[];
  solutionCode: string;
  points: number;
}

export interface PracticeTask {
  id: string;
  difficulty: 'easy' | 'medium' | 'hard';
  title: string;
  description: string;
  starterCode: string;
  checks: SandboxCheck[];
  points: number;
}

export interface SandboxCheck {
  id: string;
  label: string;
  /** Runs inside the isolated sandbox iframe. Must return boolean. */
  testScript: string;
}

export interface TimedExam {
  id: string;
  title: string;
  durationMinutes: number;
  passingScore: number; // 70
  instructions: string;
  language: SandboxLanguage;
  starterCode: string;
  checks: {
    id: string;
    label: string;
    concept: string;
    testScript: string;
  }[];
  points: number;
}

export interface CourseModule {
  id: CourseId;
  level: 3;
  order: number;
  title: string;
  moduleLabel: string;
  durationLabel: string;
  summary: string;
  upcomingModules: string[];
  finalProjectName: string;
  lesson: {
    overview: string[];
    keyPoints: { title: string; detail: string }[];
    realLifeExample: { title: string; story: string; code?: string };
    steps: { title: string; detail: string }[];
    playgroundStarter: string;
    playgroundLanguage: SandboxLanguage;
    cheatSheet: { syntax: string; meaning: string }[];
    commonMistakes: { mistake: string; fix: string }[];
    interviewQuestions: { question: string; answer: string }[];
  };
  predictOutput: PredictOutputExercise;
  fixTheBug: FixBugExercise;
  practiceTasks: PracticeTask[];
  quiz: {
    passingScore: number; // 80
    questions: QuizQuestion[];
    points: number;
  };
  exam: TimedExam;
  miniProject: {
    id: string;
    title: string;
    description: string;
    requirements: string[];
    starterCode: string;
    language: SandboxLanguage;
    checks: SandboxCheck[];
    points: number;
  };
}

export interface RoadmapLevel {
  id: number;
  title: string;
  topics: string[];
  summary: string;
  gateQuiz?: {
    title: string;
    passingScore: number;
    questions: QuizQuestion[];
  };
  stageNote?: string;
}

export interface ProjectItem {
  id: string;
  number: number;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  summary: string;
  language: SandboxLanguage;
  requirements: string[];
  milestones: string[];
  checklist: string[];
  starterCode: string;
  checks: SandboxCheck[];
  points: number;
}

export interface DailyLogEntry {
  date: string; // YYYY-MM-DD
  points: number;
  minutes: number;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  label: string;
  points: number;
}

export interface CourseProgress {
  lessonRead: boolean;
  predictSolved: boolean;
  bugFixed: boolean;
  tasksSolved: string[];
  bestQuizScore: number | null;
  quizPassed: boolean;
  quizWeakPoints: string[];
  bestExamScore: number | null;
  examPassed: boolean;
  examWeakPoints: string[];
  miniProjectDone: boolean;
  savedCode?: string;
  savedBugCode?: string;
  savedExamCode?: string;
  savedMiniCode?: string;
}

export interface ProjectProgress {
  checklistDone: number[];
  testsPassed: string[];
  completed: boolean;
  savedCode?: string;
}

export type LearnerRole = 'student' | 'developer' | 'competitive';

export type LearnerGrade = 'under18' | 'graduate' | 'adult';

export type StudyPath = 'backend' | 'frontend' | 'fullstack' | 'cpp';

export type RoadmapPathId = 'fullstack' | 'frontend' | 'backend' | 'cpp';

export type BuiltInBackgroundId =
  | 'embers'
  | 'matrix'
  | 'aurora'
  | 'synthgrid'
  | 'starfield'
  | 'artwork-forge'
  | 'artwork-cyber';

export interface LearnerProfile {
  aims: string[];
  role: LearnerRole;
  grade: LearnerGrade;
  firstName: string;
  lastName: string;
  nickname?: string;
  email: string;
  authProvider: 'email' | 'github' | 'google';
  githubLogin?: string;
  avatarUrl?: string;
  hasCustomAvatar?: boolean;
  studyPath: StudyPath;
  completedAt: string;
}

export interface PathProgress {
  completedLessons: string[];
  lessonTestScores: Record<string, number>;
  completedDailyProjects: string[]; // `${date}:${projectId}`
  solvedDailyChallenges: string[]; // `${date}:${pathId}`
}

export type ContestVerdictStatus = 'pending' | 'accepted' | 'failed';

export interface ContestTestResult {
  label: string;
  input: string;
  expected: string;
  actual: string;
  passed: boolean;
  error?: string;
}

export interface ContestCodeSubmission {
  submissionKey: string; // `${dateKey}:${pathId}:${questionId}`
  dateKey: string;
  pathId: RoadmapPathId;
  questionId: string;
  language: 'cpp' | 'javascript';
  code: string;
  verdict: ContestVerdictStatus;
  statusLabel: string; // 'Accepted' | 'Failed' | 'Wrong Answer' | 'Compilation Error' | 'Runtime Error' | 'Logic Error'
  summary: string;
  feedback?: string;
  passedCount: number;
  totalTests: number;
  testResults: ContestTestResult[];
  submittedAt: string;
}

export interface ContestRecord {
  contestKey: string; // `${dateKey}:${pathId}`
  dateKey: string; // YYYY-MM-DD
  pathId: RoadmapPathId;
  roundNumber: number;
  score: number; // 0..100
  correctCount: number; // 0..5
  totalQuestions: number; // 5
  durationSec: number;
  bestPoints: number;
  answers: Record<string, number>;
  completedAt: string;
}

export type ProblemsetLanguage =
  | 'cpp'
  | 'python'
  | 'javascript'
  | 'java'
  | 'csharp'
  | 'go'
  | 'rust';

export interface ProblemsetSubmission {
  problemId: string;
  problemName: string;
  rating: number;
  language: ProblemsetLanguage;
  code: string;
  verdict: ContestVerdictStatus;
  statusLabel: string;
  summary: string;
  feedback?: string;
  timeComplexity?: string;
  passedCount: number;
  totalTests: number;
  testResults: ContestTestResult[];
  submittedAt: string;
}

export interface UserState {
  version: 1;
  language: Language;
  motionPreference: MotionPreference;
  dailyGoalMinutes: number;
  points: number;
  streakDays: number;
  lastStudyDate: string | null;
  unlockedLevel: number; // 1..5
  passedLevels: number[];
  dailyLogs: Record<string, DailyLogEntry>;
  recentActivity: ActivityEvent[];
  awardedKeys: string[];
  courses: Record<CourseId, CourseProgress>;
  projects: Record<string, ProjectProgress>;
  musicVolume: number;
  musicMuted: boolean;
  musicTrackId: string;
  musicAutoPlay: boolean;
  musicLoopMode: 'endless' | 'single';
  musicShuffle: boolean;
  backgroundId: string; // BuiltInBackgroundId or custom IndexedDB background id
  activeProfession: RoadmapPathId;
  pathProgress: Record<RoadmapPathId, PathProgress>;
  contestHistory: Record<string, ContestRecord>;
  contestSubmissions: Record<string, ContestCodeSubmission>;
  problemsetSubmissions: Record<string, ProblemsetSubmission>;
  profile?: LearnerProfile | null;
}

export interface MusicTrack {
  id: string;
  name: string;
  mood: string;
  bpm: number;
  category?: 'remix' | 'phonk' | 'motivational';
}
