import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Code2,
  Lock,
  Rocket,
  Sparkles,
} from 'lucide-react';
import {
  LEVEL_1_PROJECTS,
  TRACK_1_LEVEL_PREVIEWS,
  TRACK_2_BUSINESS_GROUPS,
} from '../data/projects';
import { PROFESSION_CATALOG } from '../data/professionCourses';
import { PROFESSION_CURRICULUM } from '../data/professionCurriculum';
import type {
  PathProgress,
  ProjectItem,
  ProjectProgress,
  RoadmapPathId,
  UserState,
} from '../types/app';
import type { TranslationDict } from '../i18n/translations';
import { getTodayKey } from '../utils/storage';
import { CodeWorkbench } from './CodeWorkbench';
import type { SandboxCheckResult } from '../utils/sandbox';

interface ProjectsViewProps {
  t: TranslationDict;
  state: UserState;
  onOpenProfessionSwitcher: () => void;
  onUpdatePathProgress: (
    pathId: RoadmapPathId,
    updater: (prev: PathProgress) => PathProgress
  ) => void;
  onUpdateProject: (projectId: string, updater: (prev: ProjectProgress) => ProjectProgress) => void;
  onAward: (label: string, points: number, uniqueKey?: string) => void;
  onAskCopilot: (prompt: string, mode?: 'hint' | 'plan' | 'mentor' | 'interview') => void;
}

const EMPTY_PROG: ProjectProgress = {
  checklistDone: [],
  testsPassed: [],
  completed: false,
};

export function ProjectsView({
  t,
  state,
  onOpenProfessionSwitcher,
  onUpdatePathProgress,
  onUpdateProject,
  onAward,
  onAskCopilot,
}: ProjectsViewProps) {
  const activeProfession = state.activeProfession;
  const meta = PROFESSION_CATALOG[activeProfession];
  const curriculum = PROFESSION_CURRICULUM[activeProfession];
  const pathProg = state.pathProgress[activeProfession];
  const isWebTrack = activeProfession === 'frontend' || activeProfession === 'fullstack';
  const todayKey = getTodayKey();

  const [tab, setTab] = useState<'daily' | 'tracks' | 'weblabs'>('daily');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
    meta.dailyFiveProjects[0]?.id ?? null
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [webTrackTab, setWebTrackTab] = useState<'active' | 'track1' | 'track2'>('active');

  // Reset tab & expanded guide cleanly when switching professions
  useEffect(() => {
    setExpandedProjectId(meta.dailyFiveProjects[0]?.id ?? null);
    setSelectedId(null);
    if (!isWebTrack && tab === 'weblabs') {
      setTab('daily');
    }
  }, [activeProfession, isWebTrack, meta.dailyFiveProjects, tab]);

  const dailyDoneCount = meta.dailyFiveProjects.filter((p) =>
    pathProg.completedDailyProjects.includes(`${todayKey}:${p.id}`)
  ).length;

  const toggleDailyProject = (projectId: string, title: string, pts: number) => {
    const key = `${todayKey}:${projectId}`;
    const alreadyDone = pathProg.completedDailyProjects.includes(key);
    onUpdatePathProgress(activeProfession, (prev) => ({
      ...prev,
      completedDailyProjects: alreadyDone
        ? prev.completedDailyProjects.filter((x) => x !== key)
        : [...prev.completedDailyProjects, key],
    }));
    if (!alreadyDone) {
      onAward(`${meta.shortTitle} project: ${title}`, pts, `proj-${key}`);
    }
  };

  // --- Interactive HTML/CSS/JS starter project logic (ONLY Frontend & Full-Stack) ---
  const selectedProject: ProjectItem | null = isWebTrack
    ? LEVEL_1_PROJECTS.find((p) => p.id === selectedId) ?? null
    : null;

  const evaluateCompletion = (
    project: ProjectItem,
    checklistDone: number[],
    testsPassed: string[]
  ): boolean => {
    const allChecks = checklistDone.length >= project.checklist.length;
    const allTests = project.checks.every((c) => testsPassed.includes(c.id));
    return allChecks && allTests;
  };

  const toggleChecklist = (project: ProjectItem, idx: number) => {
    onUpdateProject(project.id, (prev) => {
      const exists = prev.checklistDone.includes(idx);
      const checklistDone = exists
        ? prev.checklistDone.filter((i) => i !== idx)
        : [...prev.checklistDone, idx];
      const completed = evaluateCompletion(project, checklistDone, prev.testsPassed);
      if (completed && !prev.completed) {
        onAward(`Project #${project.number}: ${project.title}`, project.points, `proj-${project.id}`);
      }
      return { ...prev, checklistDone, completed };
    });
  };

  const handleTestsResult = (project: ProjectItem, results: SandboxCheckResult[], code: string) => {
    const passedIds = results.filter((r) => r.passed).map((r) => r.id);
    onUpdateProject(project.id, (prev) => {
      const completed = evaluateCompletion(project, prev.checklistDone, passedIds);
      if (completed && !prev.completed) {
        onAward(`Project #${project.number}: ${project.title}`, project.points, `proj-${project.id}`);
      }
      return {
        ...prev,
        savedCode: code,
        testsPassed: passedIds,
        completed,
      };
    });
  };

  if (selectedProject) {
    const prog = state.projects[selectedProject.id] ?? EMPTY_PROG;
    const diffLabel =
      selectedProject.difficulty === 'easy'
        ? t.easy
        : selectedProject.difficulty === 'medium'
        ? t.medium
        : t.hard;

    return (
      <div className="space-y-6 anim-view-in">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a69c91] transition-colors hover:text-[#f4efe8]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {t.backToList}
        </button>

        <div
          className={`rounded-2xl border p-6 transition-colors ${
            prog.completed
              ? 'border-emerald-500/45 bg-[#121a15]'
              : 'border-[#2a241f] bg-[#141210]'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#8c8277]">
                <span className="tabular-nums">Project {selectedProject.number} of 10</span>
                <span aria-hidden="true">·</span>
                <span>{diffLabel}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {selectedProject.estimatedMinutes} {t.minutes}
                </span>
                <span aria-hidden="true">·</span>
                <span>+{selectedProject.points} pts</span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-[#f4efe8]">
                {selectedProject.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#c7bdb2]">{selectedProject.summary}</p>
            </div>

            {prog.completed && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 anim-completion-pop">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {t.projectCompleteBanner}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-1">
            <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
              <h2 className="font-display text-base font-semibold text-[#f4efe8]">
                {t.projectRequirements}
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-[#c7bdb2]">
                {selectedProject.requirements.map((r) => (
                  <li key={r}>• {r}</li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
              <h2 className="font-display text-base font-semibold text-[#f4efe8]">
                {t.projectMilestones}
              </h2>
              <ol className="mt-3 space-y-2 text-xs text-[#a69c91]">
                {selectedProject.milestones.map((m, i) => (
                  <li key={m} className="tabular-nums">
                    {i + 1}. {m}
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-[#f4efe8]">
                  {t.projectChecklist}
                </h2>
                <span className="text-xs text-[#8c8277] tabular-nums">
                  {prog.checklistDone.length}/{selectedProject.checklist.length}
                </span>
              </div>
              <ul className="mt-3 space-y-2">
                {selectedProject.checklist.map((item, idx) => {
                  const checked = prog.checklistDone.includes(idx);
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(selectedProject, idx)}
                        className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                          checked
                            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                            : 'border-[#241f1b] bg-[#191613] text-[#c7bdb2] hover:border-[#3b322a]'
                        }`}
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#685f57]" />
                        )}
                        <span>{item}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          <div className="lg:col-span-2">
            <CodeWorkbench
              t={t}
              uiLanguage={state.language}
              codeLanguage={selectedProject.language}
              initialCode={selectedProject.starterCode}
              value={prog.savedCode ?? selectedProject.starterCode}
              onChange={(code) =>
                onUpdateProject(selectedProject.id, (prev) => ({ ...prev, savedCode: code }))
              }
              checks={selectedProject.checks}
              onChecksResult={(results, code) =>
                handleTestsResult(selectedProject, results, code)
              }
              contextTitle={`Project #${selectedProject.number}: ${selectedProject.title}`}
              taskPrompt={`${selectedProject.summary}\nRequirements: ${selectedProject.requirements.join('; ')}`}
              heightClass="h-80"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 anim-view-in">
      {/* Strictly isolated Profession Projects Header */}
      <section className={`rounded-2xl border ${meta.accentBorder} bg-[#141210] p-6`}>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl space-y-2">
            <div className={`text-xs font-medium ${meta.accentText}`}>
              {meta.shortTitle} Portfolio · {meta.primaryLanguage}
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f4efe8]">
              {meta.title} Projects
            </h1>
            <p className="text-sm leading-relaxed text-[#a69c91]">
              Dedicated {meta.shortTitle} build queue with step-by-step architecture guides and
              completion checklists — zero unrelated stack projects mixed in.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="font-display text-xl font-bold text-[#f4efe8] tabular-nums">
                {dailyDoneCount} / 5
              </div>
              <div className="text-xs text-[#8c8277]">Completed today</div>
            </div>
            <button
              type="button"
              onClick={onOpenProfessionSwitcher}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 whitespace-nowrap"
            >
              <ArrowLeftRight className="h-4 w-4" />
              Change Profession
            </button>
          </div>
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[#241f1b]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              dailyDoneCount >= 5 ? 'bg-emerald-500' : 'bg-orange-500'
            }`}
            style={{ width: `${Math.min(100, (dailyDoneCount / 5) * 100)}%` }}
          />
        </div>
      </section>

      {/* Tabs — Interactive HTML/CSS/JS Labs strictly hidden on C++ & Backend */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[#2a241f] bg-[#141210] p-1.5">
        <button
          type="button"
          onClick={() => setTab('daily')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            tab === 'daily'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          {meta.shortTitle} Projects ({dailyDoneCount}/5)
        </button>

        <button
          type="button"
          onClick={() => setTab('tracks')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            tab === 'tracks'
              ? 'bg-orange-500 text-[#0c0b0a]'
              : 'text-[#a69c91] hover:text-[#f4efe8]'
          }`}
        >
          Upcoming {meta.shortTitle} Tracks
        </button>

        {isWebTrack && (
          <button
            type="button"
            onClick={() => setTab('weblabs')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'weblabs'
                ? 'bg-orange-500 text-[#0c0b0a]'
                : 'text-[#a69c91] hover:text-[#f4efe8]'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            HTML/CSS/JS Sandbox Labs (10)
          </button>
        )}
      </div>

      {/* TAB 1: Active Profession's 5 Guided Projects */}
      {tab === 'daily' && (
        <div className="space-y-4">
          {meta.dailyFiveProjects.map((proj, idx) => {
            const isDone = pathProg.completedDailyProjects.includes(`${todayKey}:${proj.id}`);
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
                      <h2 className="mt-1 font-display text-lg font-bold text-[#f4efe8]">
                        {proj.title}
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-[#a69c91]">{proj.summary}</p>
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
                      <div className="lg:col-span-2 rounded-xl border border-[#241f1b] bg-[#181512] p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#f4efe8]">
                          <Rocket className="h-3.5 w-3.5 text-orange-400" />
                          How to Build It — Step-by-Step Guide
                        </div>
                        <ol className="space-y-2">
                          {proj.howToBuild.map((step, sIdx) => (
                            <li
                              key={sIdx}
                              className="flex items-start gap-2.5 text-xs text-[#d6ccc2]"
                            >
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-orange-500/15 text-[10px] font-bold text-orange-300 tabular-nums">
                                {sIdx + 1}
                              </span>
                              <span className="leading-relaxed">{step}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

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

                    <button
                      type="button"
                      onClick={() =>
                        onAskCopilot(
                          `Walk me step-by-step through building the ${meta.title} project "${proj.title}" using ${proj.stack.join(
                            ', '
                          )}. Show folder structure, core architecture, and the first file to write.`,
                          'mentor'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#1b1815] px-4 py-2 text-xs font-medium text-orange-300 hover:border-orange-500/50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Teach Me Step-by-Step with AI Copilot
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Profession-Specific Future Project Tracks */}
      {tab === 'tracks' && (
        <div className="space-y-4">
          <p className="text-sm text-[#a69c91]">
            Long-term capstone roadmap crafted exclusively for <strong className="text-[#f4efe8]">{meta.title}</strong>.
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {curriculum.futureProjectTracks.map((track) => (
              <div
                key={track.phase}
                className="rounded-2xl border border-[#2a241f] bg-[#141210] p-5 space-y-2"
              >
                <div className={`text-xs font-semibold ${meta.accentText}`}>{track.phase}</div>
                <h3 className="font-display text-lg font-bold text-[#f4efe8]">{track.title}</h3>
                <p className="text-xs leading-relaxed text-[#a69c91]">{track.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Interactive HTML/CSS/JS Sandbox Labs (ONLY Frontend & Full-Stack) */}
      {isWebTrack && tab === 'weblabs' && (
        <div className="space-y-6">
          <div className="inline-flex rounded-xl border border-[#2a241f] bg-[#141210] p-1">
            {[
              { id: 'active' as const, label: 'Level 1 (10 active)' },
              { id: 'track1' as const, label: 'Track 1 · 100 projects' },
              { id: 'track2' as const, label: 'Track 2 · 100 business' },
            ].map((tabItem) => (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setWebTrackTab(tabItem.id)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  webTrackTab === tabItem.id
                    ? 'bg-[#26201a] text-orange-300'
                    : 'text-[#a69c91] hover:text-[#f4efe8]'
                }`}
              >
                {tabItem.label}
              </button>
            ))}
          </div>

          {webTrackTab === 'active' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {LEVEL_1_PROJECTS.map((project) => {
                const prog = state.projects[project.id] ?? EMPTY_PROG;
                const diffLabel =
                  project.difficulty === 'easy'
                    ? t.easy
                    : project.difficulty === 'medium'
                    ? t.medium
                    : t.hard;
                const allTestsPassed =
                  project.checks.length > 0 &&
                  project.checks.every((c) => prog.testsPassed.includes(c.id));

                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedId(project.id)}
                    className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors ${
                      prog.completed
                        ? 'border-emerald-500/40 bg-[#121a15] hover:border-emerald-400/60'
                        : 'border-[#2a241f] bg-[#141210] hover:border-orange-500/45'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-[#8c8277]">
                        <span>
                          {String(project.number).padStart(2, '0')} · {project.language.toUpperCase()}{' '}
                          · {diffLabel} · {project.estimatedMinutes} {t.minutes}
                        </span>
                        {prog.completed && (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t.completed}
                          </span>
                        )}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-semibold text-[#f4efe8] group-hover:text-orange-300">
                        {project.title}
                      </h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a69c91]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[#211d19] pt-3 text-xs text-[#8c8277] tabular-nums">
                      <span>
                        Checklist {prog.checklistDone.length}/{project.checklist.length} · Tests{' '}
                        {allTestsPassed ? project.checks.length : prog.testsPassed.length}/
                        {project.checks.length}
                      </span>
                      <span className="font-semibold text-orange-300">+{project.points} pts</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {webTrackTab === 'track1' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {TRACK_1_LEVEL_PREVIEWS.map((lv) => (
                <div
                  key={lv.level}
                  className={`rounded-2xl border p-5 ${
                    lv.active
                      ? 'border-orange-500/40 bg-[#17130f]'
                      : 'border-[#241f1b] bg-[#110f0d]'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#8c8277]">
                    <span>Level {lv.level} · 10 projects</span>
                    {lv.active ? (
                      <span className="text-orange-400">Active</span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" />
                        Upcoming
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#f4efe8]">
                    {lv.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#a69c91]">{lv.sample}</p>
                </div>
              ))}
            </div>
          )}

          {webTrackTab === 'track2' && (
            <div className="space-y-4">
              <p className="text-sm text-[#a69c91]">
                100 practical business apps built with HTML, CSS, JavaScript, Node.js, and a
                database.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {TRACK_2_BUSINESS_GROUPS.map((group, idx) => (
                  <div
                    key={group}
                    className="rounded-2xl border border-[#241f1b] bg-[#110f0d] p-4"
                  >
                    <div className="text-xs text-[#736a60] tabular-nums">
                      Group {idx + 1} · 10 ideas
                    </div>
                    <div className="mt-1 font-display text-sm font-semibold text-[#e8dfd4]">
                      {group}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
