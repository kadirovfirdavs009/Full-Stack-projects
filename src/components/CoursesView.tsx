import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Code2,
  ExternalLink,
  HelpCircle,
  Lock,
  Play,
  Sparkles,
  Wrench,
  Youtube,
} from 'lucide-react';
import { COURSE_MODULES } from '../data/courses';
import { PROFESSION_CATALOG } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';
import type { CourseId, PathProgress, RoadmapPathId, UserState } from '../types/app';
import type { TranslationDict } from '../i18n/translations';
import { CodeWorkbench } from './CodeWorkbench';
import type { SandboxCheckResult } from '../utils/sandbox';

type CourseTab = 'lesson' | 'playground' | 'exercises' | 'quiz' | 'exam' | 'mini';
type WorkspaceSection = 'topics' | 'plan' | 'weblab';

interface CoursesViewProps {
  t: TranslationDict;
  state: UserState;
  activeCourseId: CourseId;
  onSelectCourse: (id: CourseId) => void;
  onOpenProfessionSwitcher: () => void;
  onUpdatePathProgress: (
    pathId: RoadmapPathId,
    updater: (prev: PathProgress) => PathProgress
  ) => void;
  onAward: (label: string, points: number, uniqueKey?: string) => void;
  onUpdateCourseProgress: (
    courseId: CourseId,
    updater: (prev: UserState['courses'][CourseId]) => UserState['courses'][CourseId]
  ) => void;
  onExamActiveChange: (active: boolean) => void;
  onAskCopilot: (prompt: string, mode?: 'hint' | 'plan' | 'mentor' | 'interview') => void;
}

export function CoursesView({
  t,
  state,
  activeCourseId,
  onSelectCourse,
  onOpenProfessionSwitcher,
  onUpdatePathProgress,
  onAward,
  onUpdateCourseProgress,
  onExamActiveChange,
  onAskCopilot,
}: CoursesViewProps) {
  const activeProfession = state.activeProfession;
  const meta = PROFESSION_CATALOG[activeProfession];
  const curriculum = PROFESSION_CURRICULUM[activeProfession];
  const prog = state.pathProgress[activeProfession];
  const isWebTrack = activeProfession === 'frontend' || activeProfession === 'fullstack';

  const [section, setSection] = useState<WorkspaceSection>('topics');
  const [playingVideoTopicId, setPlayingVideoTopicId] = useState<string | null>(null);

  // Reset sub-section and active video player when swapping professions
  useEffect(() => {
    setPlayingVideoTopicId(null);
    if (!isWebTrack && section === 'weblab') {
      setSection('topics');
      onExamActiveChange(false);
    }
  }, [activeProfession, isWebTrack, section, onExamActiveChange]);

  const completedTopicsCount = curriculum.topics.filter((topic) =>
    prog.completedLessons.includes(topic.id)
  ).length;
  const completionPct =
    curriculum.topics.length > 0
      ? Math.round((completedTopicsCount / curriculum.topics.length) * 100)
      : 0;

  const toggleTopicComplete = (topicId: string, title: string, points: number) => {
    const alreadyDone = prog.completedLessons.includes(topicId);
    onUpdatePathProgress(activeProfession, (prev) => ({
      ...prev,
      completedLessons: alreadyDone
        ? prev.completedLessons.filter((id) => id !== topicId)
        : [...prev.completedLessons, topicId],
    }));
    if (!alreadyDone) {
      onAward(`${meta.shortTitle} topic: ${title}`, points, `topic-done-${topicId}`);
    }
  };

  // --- Interactive HTML/CSS/JS Web Lab state (ONLY accessible inside Frontend & Full-Stack) ---
  const course = COURSE_MODULES.find((c) => c.id === activeCourseId) ?? COURSE_MODULES[0];
  const progress = state.courses[course.id];

  const [tab, setTab] = useState<CourseTab>('lesson');
  const [predictChoice, setPredictChoice] = useState<number | null>(null);
  const [predictChecked, setPredictChecked] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(course.practiceTasks[0].id);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [examTimeLeft, setExamTimeLeft] = useState(course.exam.durationMinutes * 60);
  const [examLastResults, setExamLastResults] = useState<SandboxCheckResult[] | null>(null);
  const [examSubmitted, setExamSubmitted] = useState(false);

  useEffect(() => {
    setPredictChoice(null);
    setPredictChecked(false);
    setActiveTaskId(course.practiceTasks[0].id);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setExamStarted(false);
    setExamTimeLeft(course.exam.durationMinutes * 60);
    setExamLastResults(null);
    setExamSubmitted(false);
    onExamActiveChange(false);
  }, [course.id, course.exam.durationMinutes, course.practiceTasks, onExamActiveChange]);

  useEffect(() => {
    onExamActiveChange(
      isWebTrack && section === 'weblab' && tab === 'exam' && examStarted && !examSubmitted
    );
  }, [isWebTrack, section, tab, examStarted, examSubmitted, onExamActiveChange]);

  useEffect(() => {
    if (!examStarted || examSubmitted) return;
    const id = window.setInterval(() => {
      setExamTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [examStarted, examSubmitted]);

  const formatClock = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const webLabTabs: { id: CourseTab; label: string; done?: boolean }[] = [
    { id: 'lesson', label: t.tabLesson, done: progress.lessonRead },
    { id: 'playground', label: t.tabPlayground },
    {
      id: 'exercises',
      label: t.tabExercises,
      done: progress.predictSolved && progress.bugFixed,
    },
    { id: 'quiz', label: t.tabQuiz, done: progress.quizPassed },
    { id: 'exam', label: t.tabExam, done: progress.examPassed },
    { id: 'mini', label: t.tabMiniProject, done: progress.miniProjectDone },
  ];

  const handlePredictSubmit = () => {
    if (predictChoice === null) return;
    setPredictChecked(true);
    if (predictChoice === course.predictOutput.correctIndex) {
      onUpdateCourseProgress(course.id, (prev) => ({ ...prev, predictSolved: true }));
      onAward(
        `${course.title} Module 1: Predict the output`,
        course.predictOutput.points,
        `predict-${course.id}-m1`
      );
    }
  };

  const handleBugChecks = (results: SandboxCheckResult[], code: string) => {
    onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedBugCode: code }));
    if (results.length > 0 && results.every((r) => r.passed)) {
      onUpdateCourseProgress(course.id, (prev) => ({ ...prev, bugFixed: true }));
      onAward(
        `${course.title} Module 1: Fixed the bug`,
        course.fixTheBug.points,
        `bug-${course.id}-m1`
      );
    }
  };

  const handleTaskChecks = (taskId: string, points: number, title: string, results: SandboxCheckResult[]) => {
    if (results.length > 0 && results.every((r) => r.passed)) {
      onUpdateCourseProgress(course.id, (prev) => ({
        ...prev,
        tasksSolved: prev.tasksSolved.includes(taskId) ? prev.tasksSolved : [...prev.tasksSolved, taskId],
      }));
      onAward(`${course.title}: ${title}`, points, `task-${taskId}`);
    }
  };

  const handleQuizSubmit = () => {
    const qs = course.quiz.questions;
    let correct = 0;
    const weak = new Set<string>();
    qs.forEach((q) => {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
      else weak.add(q.concept);
    });
    const score = Math.round((correct / qs.length) * 100);
    const passed = score >= course.quiz.passingScore;
    setQuizSubmitted(true);

    onUpdateCourseProgress(course.id, (prev) => ({
      ...prev,
      bestQuizScore: prev.bestQuizScore === null ? score : Math.max(prev.bestQuizScore, score),
      quizPassed: prev.quizPassed || passed,
      quizWeakPoints: passed ? [] : Array.from(weak),
    }));

    if (passed) {
      onAward(
        `${course.title} Module 1 Quiz passed (${score}%)`,
        course.quiz.points,
        `quiz-${course.id}-m1`
      );
    }
  };

  const handleExamChecks = (results: SandboxCheckResult[], code: string) => {
    setExamLastResults(results);
    onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedExamCode: code }));
  };

  const handleExamSubmit = () => {
    const res = examLastResults ?? [];
    const passedCount = res.filter((r) => r.passed).length;
    const score =
      course.exam.checks.length > 0
        ? Math.round((passedCount / course.exam.checks.length) * 100)
        : 0;
    const passed = score >= course.exam.passingScore;
    const weak = new Set<string>();
    course.exam.checks.forEach((check) => {
      const matched = res.find((r) => r.id === check.id);
      if (!matched || !matched.passed) weak.add(check.concept);
    });

    setExamSubmitted(true);
    setExamStarted(false);
    onUpdateCourseProgress(course.id, (prev) => ({
      ...prev,
      bestExamScore: prev.bestExamScore === null ? score : Math.max(prev.bestExamScore, score),
      examPassed: prev.examPassed || passed,
      examWeakPoints: passed ? [] : Array.from(weak),
    }));

    if (passed) {
      onAward(
        `${course.title} Module 1 Timed Exam passed (${score}%)`,
        course.exam.points,
        `exam-${course.id}-m1`
      );
    }
  };

  const handleMiniChecks = (results: SandboxCheckResult[], code: string) => {
    onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedMiniCode: code }));
    if (results.length > 0 && results.every((r) => r.passed)) {
      onUpdateCourseProgress(course.id, (prev) => ({ ...prev, miniProjectDone: true }));
      onAward(
        `${course.title} Mini Project: ${course.miniProject.title}`,
        course.miniProject.points,
        `mini-${course.id}-m1`
      );
    }
  };

  const activeTask =
    course.practiceTasks.find((tk) => tk.id === activeTaskId) ?? course.practiceTasks[0];

  return (
    <div className="space-y-6 anim-view-in">
      {/* Strictly isolated Profession Courses Header */}
      <section className={`rounded-2xl border ${meta.accentBorder} bg-[#141210] p-6`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className={`text-xs font-medium ${meta.accentText}`}>
              {meta.badgeText} · {meta.primaryLanguage}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8]">
              {meta.title} Courses
            </h1>
            <p className="text-sm leading-relaxed text-[#a69c91]">
              Every topic below is dedicated strictly to {meta.title} — complete with video previews,
              direct YouTube links, W3Schools topic explanations, and structured study milestones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenProfessionSwitcher}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 whitespace-nowrap"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Change Profession
            </button>
            <button
              type="button"
              onClick={() =>
                onAskCopilot(
                  `Create a tailored study guide for the ${meta.title} topics: ${curriculum.topics
                    .map((tp) => tp.title)
                    .join(', ')}. Include key exercises and common pitfalls.`,
                  'plan'
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2.5 text-xs font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-orange-400" />
              AI Study Plan
            </button>
          </div>
        </div>

        {/* Completion Progress Bar */}
        <div className="mt-5 flex flex-col gap-3 border-t border-[#241f1b] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-[#a69c91]">
            <span className="font-semibold text-[#f4efe8] tabular-nums">
              {completedTopicsCount} / {curriculum.topics.length} topics completed
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums text-orange-300 font-medium">{completionPct}% mastery</span>
          </div>
          <div className="h-2 w-full sm:w-64 overflow-hidden rounded-full bg-[#241f1b]">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                completionPct === 100 ? 'bg-emerald-500' : 'bg-orange-500'
              }`}
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* Section Switcher — Web Sandbox Lab strictly hidden on C++ & Backend */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#2a241f] bg-[#141210] p-1.5">
        <button
          type="button"
          onClick={() => setSection('topics')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            section === 'topics'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Topic Roadmap ({completedTopicsCount}/{curriculum.topics.length})
        </button>

        <button
          type="button"
          onClick={() => setSection('plan')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            section === 'plan'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" />
          4-Week Program &amp; Tools
        </button>

        {isWebTrack && (
          <button
            type="button"
            onClick={() => setSection('weblab')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'weblab'
                ? 'bg-orange-500 text-[#0c0b0a]'
                : 'text-[#a69c91] hover:text-[#f4efe8]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Interactive Web Lab (HTML/CSS/JS)
          </button>
        )}
      </div>

      {/* SECTION 1: Profession-Specific Topics with Video Previews & W3Schools Explanations */}
      {section === 'topics' && (
        <div className="space-y-5">
          {curriculum.topics.map((topic) => {
            const done = prog.completedLessons.includes(topic.id);
            const isPlaying = playingVideoTopicId === topic.id;
            const thumbUrl = `https://i.ytimg.com/vi/${topic.video.videoId}/hqdefault.jpg`;
            const watchUrl = `https://www.youtube.com/watch?v=${topic.video.videoId}`;
            const embedUrl = `https://www.youtube-nocookie.com/embed/${topic.video.videoId}?autoplay=1&rel=0`;

            return (
              <article
                key={topic.id}
                className={`rounded-2xl border bg-[#141210] overflow-hidden transition-colors ${
                  done ? 'border-emerald-500/40' : 'border-[#2a241f]'
                }`}
              >
                <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
                  {/* Video Preview Column */}
                  <div className="lg:col-span-5 flex flex-col gap-2.5">
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#2a241f] bg-[#0c0b0a]">
                      {isPlaying ? (
                        <iframe
                          src={embedUrl}
                          title={topic.video.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingVideoTopicId(topic.id)}
                          aria-label={`Play video preview for ${topic.title}`}
                          className="group relative h-full w-full text-left"
                        >
                          <img
                            src={thumbUrl}
                            alt={topic.video.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-500 text-[#0c0b0a] shadow-2xl transition-transform group-hover:scale-110">
                              <Play className="h-6 w-6 fill-current ml-0.5" />
                            </span>
                          </div>
                          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <div className="truncate text-xs font-semibold text-[#f4efe8]">
                                {topic.video.title}
                              </div>
                              <div className="text-[11px] text-[#c7bdb2]">
                                {topic.video.channel} · {topic.video.duration}
                              </div>
                            </div>
                          </div>
                        </button>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={watchUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#2f2822] bg-[#1a1613] px-3 py-2 text-xs font-medium text-[#f4efe8] transition-colors hover:border-red-500/45 hover:text-red-200 whitespace-nowrap"
                      >
                        <Youtube className="h-3.5 w-3.5 text-red-400" />
                        Watch on YouTube
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                      {isPlaying && (
                        <button
                          type="button"
                          onClick={() => setPlayingVideoTopicId(null)}
                          className="rounded-lg border border-[#2f2822] bg-[#1a1613] px-3 py-2 text-xs font-medium text-[#a69c91] hover:text-[#f4efe8]"
                        >
                          Close preview
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Topic Details, W3Schools Link & Actions Column */}
                  <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#8c8277]">
                          <span className={`font-semibold tabular-nums ${meta.accentText}`}>
                            Topic {String(topic.order).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{topic.level}</span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {topic.duration}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-orange-300 tabular-nums">+{topic.points} pts</span>
                        </div>
                        {done && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            Completed
                          </span>
                        )}
                      </div>

                      <h2 className="font-display text-xl font-bold text-[#f4efe8]">
                        {topic.title}
                      </h2>
                      <p className="text-sm leading-relaxed text-[#c7bdb2]">{topic.summary}</p>

                      {/* Key concepts list */}
                      <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                        {topic.keyConcepts.map((concept) => (
                          <div
                            key={concept}
                            className="flex items-center gap-2 rounded-lg border border-[#241f1b] bg-[#191613] px-3 py-2 text-xs text-[#d6ccc2]"
                          >
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                            <span>{concept}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Links & Completion Controls */}
                    <div className="space-y-3 border-t border-[#241f1b] pt-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={topic.w3schoolsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          {topic.w3schoolsLabel}
                          <ExternalLink className="h-3 w-3 opacity-80" />
                        </a>

                        {topic.extraDocUrl && topic.extraDocLabel && (
                          <a
                            href={topic.extraDocUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#2f2822] bg-[#1a1613] px-3.5 py-2 text-xs font-medium text-[#d6ccc2] transition-colors hover:border-orange-500/45 hover:text-orange-200"
                          >
                            {topic.extraDocLabel}
                            <ExternalLink className="h-3 w-3 opacity-75" />
                          </a>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleTopicComplete(topic.id, topic.title, topic.points)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                            done
                              ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                              : 'bg-orange-500 text-[#0c0b0a] hover:bg-orange-400'
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {done ? 'Completed' : 'Mark Completed'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onAskCopilot(
                              `Explain the ${meta.title} topic "${topic.title}" clearly with practical code examples, covering: ${topic.keyConcepts.join(
                                ', '
                              )}. Include 2 quick practice exercises.`,
                              'mentor'
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2 text-xs font-medium text-orange-300 transition-colors hover:border-orange-500/50"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Ask AI Tutor
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* SECTION 2: 4-Week Mastery Program & Recommended Tools */}
      {section === 'plan' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#f4efe8]">
                {meta.shortTitle} 4-Week Mastery Program
              </h2>
              <p className="mt-1 text-xs text-[#a69c91]">
                Follow this weekly blueprint to turn topics into real shipped {meta.shortTitle} projects.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {curriculum.weeklyPlan.map((wk) => (
                <div
                  key={wk.week}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[#2a241f] bg-[#141210] p-5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold ${meta.accentText}`}>Week {wk.week}</span>
                      <span className="text-[#8c8277]">{wk.dailyTarget}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#f4efe8]">{wk.title}</h3>
                    <p className="text-xs leading-relaxed text-[#a69c91]">{wk.focus}</p>
                    <ul className="space-y-1.5 pt-1">
                      {wk.goals.map((g) => (
                        <li key={g} className="flex items-start gap-2 text-xs text-[#d6ccc2]">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-[#241f1b] bg-[#191613] px-3.5 py-2.5 text-xs">
                    <span className="text-[#8c8277]">Milestone: </span>
                    <span className="font-medium text-emerald-300">{wk.milestone}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-orange-400" />
              <h2 className="font-display text-xl font-bold text-[#f4efe8]">
                Recommended {meta.shortTitle} Tools &amp; Platforms
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {curriculum.tools.map((tool) => (
                <a
                  key={tool.name}
                  href={tool.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col justify-between gap-2 rounded-2xl border border-[#2a241f] bg-[#141210] p-4 transition-colors hover:border-orange-500/45 hover:bg-[#191613]"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={meta.accentText}>{tool.category}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#736a60] group-hover:text-orange-400" />
                    </div>
                    <div className="mt-1.5 font-display text-base font-bold text-[#f4efe8]">
                      {tool.name}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">
                      {tool.description}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* SECTION 3: Interactive HTML/CSS/JS Web Sandbox (ONLY Frontend & Full-Stack) */}
      {isWebTrack && section === 'weblab' && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 border-b border-[#241f1b] pb-4 lg:flex-row lg:items-center">
            <div>
              <div className="text-xs text-sky-300">Interactive Browser Sandbox</div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[#f4efe8]">
                HTML · CSS · JavaScript Live Coding Lab
              </h2>
            </div>

            <div className="inline-flex rounded-xl border border-[#2a241f] bg-[#141210] p-1 shrink-0">
              {COURSE_MODULES.map((c) => {
                const active = c.id === course.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onSelectCourse(c.id)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-orange-500 text-[#0c0b0a]'
                        : 'text-[#a69c91] hover:text-[#f4efe8]'
                    }`}
                  >
                    {c.order}. {c.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs text-[#8c8277]">
                  {course.title} · {course.durationLabel}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-[#f4efe8]">
                  {course.moduleLabel}
                </h3>
                <p className="mt-1 max-w-3xl text-sm text-[#a69c91]">{course.summary}</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-orange-300">
                <Sparkles className="h-4 w-4" />
                <span>AI mentor built into every code editor</span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#211d19] pt-4">
              {webLabTabs.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-[#26201a] text-orange-300'
                        : 'text-[#a69c91] hover:bg-[#1c1815] hover:text-[#f4efe8]'
                    }`}
                  >
                    {item.done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {tab === 'lesson' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-6">
                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#f4efe8]">
                    <BookOpen className="h-4 w-4 text-orange-400" />
                    Simple Lesson
                  </div>
                  {course.lesson.overview.map((p, idx) => (
                    <p key={idx} className="text-sm leading-relaxed text-[#d6ccc2]">
                      {p}
                    </p>
                  ))}

                  <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                    {course.lesson.keyPoints.map((kp) => (
                      <div
                        key={kp.title}
                        className="rounded-xl border border-[#241f1b] bg-[#191613] p-4"
                      >
                        <div className="font-mono text-xs font-semibold text-orange-300">
                          {kp.title}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#a69c91]">{kp.detail}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-3">
                  <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                    Real-life example: {course.lesson.realLifeExample.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#c7bdb2]">
                    {course.lesson.realLifeExample.story}
                  </p>
                  {course.lesson.realLifeExample.code && (
                    <pre className="overflow-x-auto rounded-xl border border-[#241f1b] bg-[#0c0b0a] p-4 font-mono text-xs leading-relaxed text-[#f4efe8]">
                      <code>{course.lesson.realLifeExample.code}</code>
                    </pre>
                  )}
                </section>

                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
                  <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                    Step-by-step guide
                  </h3>
                  <ol className="mt-4 space-y-3">
                    {course.lesson.steps.map((step, idx) => (
                      <li key={step.title} className="flex gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-orange-500/15 font-mono text-xs font-semibold text-orange-300 tabular-nums">
                          {idx + 1}
                        </span>
                        <div>
                          <div className="text-sm font-medium text-[#f4efe8]">{step.title}</div>
                          <p className="text-xs leading-relaxed text-[#a69c91]">{step.detail}</p>
                        </div>
                      </li>
                    ))}
                  </ol>

                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#211d19] pt-5">
                    {progress.lessonRead ? (
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 anim-completion-pop">
                        <CheckCircle2 className="h-4 w-4" />
                        {t.lessonCompleted}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateCourseProgress(course.id, (prev) => ({
                            ...prev,
                            lessonRead: true,
                          }));
                          onAward(
                            `${course.title} Module 1: Lesson completed`,
                            25,
                            `lesson-${course.id}-m1`
                          );
                        }}
                        className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400"
                      >
                        {t.markLessonDone}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setTab('playground')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#2a241f] bg-[#1c1815] px-4 py-2.5 text-sm font-medium text-[#f4efe8] hover:bg-[#25201b]"
                    >
                      <Code2 className="h-4 w-4 text-orange-400" />
                      Open Playground
                    </button>
                  </div>
                </section>
              </div>

              <div className="space-y-6">
                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
                  <h3 className="font-display text-base font-semibold text-[#f4efe8]">Cheat sheet</h3>
                  <dl className="mt-3 space-y-2.5">
                    {course.lesson.cheatSheet.map((row) => (
                      <div
                        key={row.syntax}
                        className="border-b border-[#211d19] pb-2 last:border-b-0 last:pb-0"
                      >
                        <dt className="font-mono text-xs text-orange-300">{row.syntax}</dt>
                        <dd className="mt-0.5 text-xs text-[#a69c91]">{row.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                </section>

                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
                  <div className="flex items-center gap-2 font-display text-base font-semibold text-[#f4efe8]">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    Common mistakes
                  </div>
                  <ul className="mt-3 space-y-3">
                    {course.lesson.commonMistakes.map((m) => (
                      <li key={m.mistake} className="text-xs leading-relaxed">
                        <div className="font-medium text-[#e8dfd4]">{m.mistake}</div>
                        <div className="mt-0.5 text-[#a69c91]">Fix: {m.fix}</div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
                  <div className="flex items-center gap-2 font-display text-base font-semibold text-[#f4efe8]">
                    <HelpCircle className="h-4 w-4 text-orange-400" />
                    Interview questions
                  </div>
                  <div className="mt-3 space-y-2">
                    {course.lesson.interviewQuestions.map((qa) => (
                      <details
                        key={qa.question}
                        className="group rounded-xl border border-[#241f1b] bg-[#191613] px-3 py-2.5"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-[#f4efe8]">
                          <span>{qa.question}</span>
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8c8277] transition-transform group-open:rotate-180" />
                        </summary>
                        <p className="mt-2 text-xs leading-relaxed text-[#a69c91]">{qa.answer}</p>
                      </details>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#241f1b] bg-[#110f0d] p-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-[#8c8277]">
                    <Lock className="h-3.5 w-3.5" />
                    Next modules
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-[#a69c91]">
                    {course.upcomingModules.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-[#211d19] pt-2.5 text-xs text-orange-300/80">
                    Final project: {course.finalProjectName}
                  </p>
                </section>
              </div>
            </div>
          )}

          {tab === 'playground' && (
            <div className="space-y-4">
              <p className="text-sm text-[#a69c91]">
                Experiment freely inside the isolated sandbox. Use the built-in AI mentor anytime for
                explanations, hints, or a code review.
              </p>
              <CodeWorkbench
                t={t}
                uiLanguage={state.language}
                codeLanguage={course.lesson.playgroundLanguage}
                initialCode={course.lesson.playgroundStarter}
                value={progress.savedCode ?? course.lesson.playgroundStarter}
                onChange={(val) =>
                  onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedCode: val }))
                }
                contextTitle={`${course.title} Module 1 Playground`}
                taskPrompt={course.summary}
                heightClass="h-80"
              />
            </div>
          )}

          {tab === 'exercises' && (
            <div className="space-y-6">
              <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                    1. Predict the output
                  </h3>
                  {progress.predictSolved && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Solved
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[#c7bdb2]">{course.predictOutput.prompt}</p>
                <pre className="mt-3 overflow-x-auto rounded-xl border border-[#241f1b] bg-[#0c0b0a] p-4 font-mono text-xs text-[#f4efe8]">
                  <code>{course.predictOutput.code}</code>
                </pre>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {course.predictOutput.options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setPredictChoice(idx);
                        setPredictChecked(false);
                      }}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                        predictChoice === idx
                          ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                          : 'border-[#2a241f] bg-[#191613] text-[#c7bdb2] hover:border-[#3c332b]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={predictChoice === null}
                    onClick={handlePredictSubmit}
                    className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] hover:bg-orange-400 disabled:opacity-40"
                  >
                    Check answer (+{course.predictOutput.points} pts)
                  </button>
                  {predictChecked && (
                    <span
                      className={`text-xs font-medium ${
                        predictChoice === course.predictOutput.correctIndex
                          ? 'text-emerald-400 anim-completion-pop'
                          : 'text-red-400'
                      }`}
                    >
                      {predictChoice === course.predictOutput.correctIndex
                        ? `Correct! ${course.predictOutput.explanation}`
                        : `Not quite. ${course.predictOutput.explanation}`}
                    </span>
                  )}
                </div>
              </section>

              <section className="space-y-3 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                    2. Fix the bug
                  </h3>
                  {progress.bugFixed && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Fixed
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#c7bdb2]">{course.fixTheBug.prompt}</p>
                <p className="text-xs text-[#8c8277]">Hint: {course.fixTheBug.hint}</p>
                <CodeWorkbench
                  t={t}
                  uiLanguage={state.language}
                  codeLanguage={course.fixTheBug.language}
                  initialCode={course.fixTheBug.buggyCode}
                  value={progress.savedBugCode ?? course.fixTheBug.buggyCode}
                  onChange={(val) =>
                    onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedBugCode: val }))
                  }
                  checks={course.fixTheBug.checks}
                  onChecksResult={handleBugChecks}
                  contextTitle={`${course.title} Fix the Bug`}
                  taskPrompt={course.fixTheBug.prompt}
                  heightClass="h-56"
                />
              </section>

              <section className="space-y-4 rounded-2xl border border-[#2a241f] bg-[#141210] p-6">
                <h3 className="font-display text-lg font-semibold text-[#f4efe8]">
                  3. Practice tasks
                </h3>

                <div className="flex flex-wrap gap-2">
                  {course.practiceTasks.map((tk) => {
                    const solved = progress.tasksSolved.includes(tk.id);
                    const selected = tk.id === activeTask.id;
                    const diffLabel =
                      tk.difficulty === 'easy'
                        ? t.easy
                        : tk.difficulty === 'medium'
                        ? t.medium
                        : t.hard;
                    return (
                      <button
                        key={tk.id}
                        type="button"
                        onClick={() => setActiveTaskId(tk.id)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors ${
                          selected
                            ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                            : 'border-[#2a241f] bg-[#191613] text-[#a69c91] hover:text-[#f4efe8]'
                        }`}
                      >
                        {solved && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                        <span>{diffLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tk.title}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="text-sm text-[#c7bdb2]">{activeTask.description}</div>
                <CodeWorkbench
                  key={activeTask.id}
                  t={t}
                  uiLanguage={state.language}
                  codeLanguage={course.lesson.playgroundLanguage}
                  initialCode={activeTask.starterCode}
                  checks={activeTask.checks}
                  onChecksResult={(results) =>
                    handleTaskChecks(activeTask.id, activeTask.points, activeTask.title, results)
                  }
                  contextTitle={`${course.title} Practice: ${activeTask.title}`}
                  taskPrompt={activeTask.description}
                  heightClass="h-56"
                />
              </section>
            </div>
          )}

          {tab === 'quiz' && (
            <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#f4efe8]">
                    {course.title} Module 1 Quiz
                  </h3>
                  <p className="mt-1 text-xs text-[#8c8277]">
                    Pass threshold: {course.quiz.passingScore}% · +{course.quiz.points} pts
                    {progress.bestQuizScore !== null && ` · Best score: ${progress.bestQuizScore}%`}
                  </p>
                </div>
                {progress.quizPassed && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.passed}
                  </span>
                )}
              </div>

              <div className="space-y-5">
                {course.quiz.questions.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="space-y-2.5 border-b border-[#211d19] pb-5 last:border-b-0"
                  >
                    <div className="text-xs text-[#8c8277]">{q.concept}</div>
                    <p className="text-sm font-medium text-[#f4efe8]">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = quizAnswers[q.id] === optIdx;
                        const showRight = quizSubmitted && optIdx === q.correctIndex;
                        const showWrong =
                          quizSubmitted && selected && optIdx !== q.correctIndex;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
                              setQuizSubmitted(false);
                            }}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                              showRight
                                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-100'
                                : showWrong
                                ? 'border-red-500 bg-red-500/15 text-red-100'
                                : selected
                                ? 'border-orange-500 bg-orange-500/15 text-[#f4efe8]'
                                : 'border-[#2a241f] bg-[#191613] text-[#c7bdb2] hover:border-[#3c332b]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && quizAnswers[q.id] !== q.correctIndex && (
                      <p className="text-xs text-amber-300">{q.explanation}</p>
                    )}
                  </div>
                ))}
              </div>

              {quizSubmitted &&
                (() => {
                  const correct = course.quiz.questions.filter(
                    (q) => quizAnswers[q.id] === q.correctIndex
                  ).length;
                  const score = Math.round((correct / course.quiz.questions.length) * 100);
                  const passed = score >= course.quiz.passingScore;
                  return (
                    <div
                      className={`rounded-xl border p-4 ${
                        passed
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 anim-completion-pop'
                          : 'border-red-500/40 bg-red-500/10 text-red-200'
                      }`}
                    >
                      <div className="font-display text-base font-semibold tabular-nums">
                        {passed ? t.quizPassedTitle : t.quizFailedTitle} ({score}%)
                      </div>
                      {!passed && progress.quizWeakPoints.length > 0 && (
                        <div className="mt-2 text-xs">
                          <span className="font-semibold">{t.weakPointsTitle}:</span>{' '}
                          {progress.quizWeakPoints.join(', ')}
                        </div>
                      )}
                      {!passed && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuizSubmitted(false);
                            setTab('lesson');
                          }}
                          className="mt-3 rounded-lg bg-[#2a241f] px-3 py-1.5 text-xs font-medium text-[#f4efe8] hover:bg-[#3a312a]"
                        >
                          {t.retryAfterReview}
                        </button>
                      )}
                    </div>
                  );
                })()}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={Object.keys(quizAnswers).length < course.quiz.questions.length}
                  onClick={handleQuizSubmit}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-40"
                >
                  {t.submitQuiz}
                </button>
              </div>
            </div>
          )}

          {tab === 'exam' && (
            <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#f4efe8]">
                    {course.exam.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#8c8277]">
                    {course.exam.durationMinutes} {t.minutes} · Pass threshold:{' '}
                    {course.exam.passingScore}% · +{course.exam.points} pts
                    {progress.bestExamScore !== null && ` · Best score: ${progress.bestExamScore}%`}
                  </p>
                </div>
                {examStarted && !examSubmitted && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/10 px-3.5 py-2 font-mono text-sm font-semibold text-orange-300 tabular-nums">
                    <Clock className="h-4 w-4" />
                    {t.timeRemaining}: {formatClock(examTimeLeft)}
                  </div>
                )}
              </div>

              <p className="whitespace-pre-line text-sm leading-relaxed text-[#d6ccc2]">
                {course.exam.instructions}
              </p>

              {!examStarted && !examSubmitted ? (
                <div className="space-y-3 rounded-xl border border-[#241f1b] bg-[#191613] p-5">
                  <p className="text-xs text-amber-300">{t.examMusicPaused}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setExamStarted(true);
                      setExamSubmitted(false);
                      setExamTimeLeft(course.exam.durationMinutes * 60);
                      setExamLastResults(null);
                    }}
                    className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400"
                  >
                    {t.startExam}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <CodeWorkbench
                    t={t}
                    uiLanguage={state.language}
                    codeLanguage={course.exam.language}
                    initialCode={course.exam.starterCode}
                    value={progress.savedExamCode ?? course.exam.starterCode}
                    onChange={(val) =>
                      onUpdateCourseProgress(course.id, (prev) => ({
                        ...prev,
                        savedExamCode: val,
                      }))
                    }
                    checks={course.exam.checks.map((c) => ({
                      id: c.id,
                      label: c.label,
                      testScript: c.testScript,
                    }))}
                    onChecksResult={handleExamChecks}
                    contextTitle={course.exam.title}
                    taskPrompt={course.exam.instructions}
                    isExamMode={true}
                    heightClass="h-64"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={!examLastResults}
                      onClick={handleExamSubmit}
                      className="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 disabled:opacity-40"
                    >
                      {t.submitExam}
                    </button>
                    {!examLastResults && (
                      <span className="text-xs text-[#8c8277]">
                        Click &ldquo;{t.runTests}&rdquo; above first to evaluate your exam code.
                      </span>
                    )}
                  </div>

                  {examSubmitted && (
                    <div
                      className={`rounded-xl border p-4 ${
                        examLastResults &&
                        Math.round(
                          (examLastResults.filter((r) => r.passed).length /
                            course.exam.checks.length) *
                            100
                        ) >= course.exam.passingScore
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200 anim-completion-pop'
                          : 'border-red-500/40 bg-red-500/10 text-red-200'
                      }`}
                    >
                      {(() => {
                        const sc = examLastResults
                          ? Math.round(
                              (examLastResults.filter((r) => r.passed).length /
                                course.exam.checks.length) *
                                100
                            )
                          : 0;
                        const ok = sc >= course.exam.passingScore;
                        return (
                          <>
                            <div className="font-display text-base font-semibold tabular-nums">
                              {ok ? t.examPassedTitle : t.examFailedTitle} ({sc}%)
                            </div>
                            {!ok && progress.examWeakPoints.length > 0 && (
                              <div className="mt-1.5 text-xs">
                                <span className="font-semibold">{t.weakPointsTitle}:</span>{' '}
                                {progress.examWeakPoints.join(', ')}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setExamSubmitted(false);
                                setExamStarted(false);
                                if (!ok) setTab('lesson');
                              }}
                              className="mt-3 rounded-lg bg-[#2a241f] px-3 py-1.5 text-xs font-medium text-[#f4efe8] hover:bg-[#3a312a]"
                            >
                              {ok ? 'Retake exam' : t.retryAfterReview}
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {tab === 'mini' && (
            <div className="rounded-2xl border border-[#2a241f] bg-[#141210] p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-orange-400">Module 1 Mini Project</div>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#f4efe8]">
                    {course.miniProject.title}
                  </h3>
                </div>
                {progress.miniProjectDone && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-400 anim-completion-pop">
                    <CheckCircle2 className="h-4 w-4" />
                    {t.completed}
                  </span>
                )}
              </div>

              <p className="text-sm text-[#c7bdb2]">{course.miniProject.description}</p>
              <ul className="space-y-1.5 text-xs text-[#a69c91]">
                {course.miniProject.requirements.map((req) => (
                  <li key={req}>• {req}</li>
                ))}
              </ul>

              <CodeWorkbench
                t={t}
                uiLanguage={state.language}
                codeLanguage={course.miniProject.language}
                initialCode={course.miniProject.starterCode}
                value={progress.savedMiniCode ?? course.miniProject.starterCode}
                onChange={(val) =>
                  onUpdateCourseProgress(course.id, (prev) => ({ ...prev, savedMiniCode: val }))
                }
                checks={course.miniProject.checks}
                onChecksResult={handleMiniChecks}
                contextTitle={course.miniProject.title}
                taskPrompt={course.miniProject.description}
                heightClass="h-64"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
