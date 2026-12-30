import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Flame,
  FolderGit2,
  Home,
  ListChecks,
  Map,
  Settings,
  Trophy,
  User,
} from 'lucide-react';
import type {
  AppView,
  ContestCodeSubmission,
  ContestRecord,
  CourseId,
  Language,
  LearnerProfile,
  PathProgress,
  ProblemsetSubmission,
  ProjectProgress,
  RoadmapPathId,
  UserState,
} from './types/app';
import { getTranslations } from './i18n/translations';
import {
  awardActivity,
  createInitialState,
  loadUserState,
  logStudyMinutes,
  saveUserState,
} from './utils/storage';
import { musicEngine } from './utils/musicEngine';
import { listAudioTrackMeta } from './utils/musicLibraryDb';
import { getCustomAvatarBlob } from './utils/mediaDb';
import { SeniorForgeIcon } from './components/SeniorForgeIcon';
import { EmberBackground } from './components/EmberBackground';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingSlides } from './components/OnboardingSlides';
import { OnboardingQuestionnaire } from './components/OnboardingQuestionnaire';
import { PortfolioPathLaunchScreen } from './components/PortfolioPathLaunchScreen';
import { DashboardView } from './components/DashboardView';
import { RoadmapView } from './components/RoadmapView';
import { CoursesView } from './components/CoursesView';
import { ProjectsView } from './components/ProjectsView';
import { ContestView } from './components/ContestView';
import { ProblemsetView } from './components/ProblemsetView';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import {
  GeminiCopilot,
  type CopilotAgentMode,
  type CopilotSeedPrompt,
} from './components/GeminiCopilot';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import {
  auth,
  loadCloudUserAccount,
  signOutFirebase,
  syncCloudUserAccount,
} from './firebase';
import { ProfessionSwitcherModal } from './components/ProfessionSwitcherModal';
import { PROFESSION_CATALOG } from './data/professionCourses';

export default function App() {
  const [state, setState] = useState<UserState>(() => loadUserState());
  const [view, setView] = useState<AppView>('dashboard');
  const [activeCourseId, setActiveCourseId] = useState<CourseId>('html');
  const [showSplash, setShowSplash] = useState(true);
  const [showSlides, setShowSlides] = useState(false);
  const [showQuestionnaire, setShowQuestionnaire] = useState(false);
  const [showPortfolioLaunch, setShowPortfolioLaunch] = useState(false);

  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicWaitingForGesture, setMusicWaitingForGesture] = useState(false);
  const [userPausedManually, setUserPausedManually] = useState(false);
  const [examActive, setExamActive] = useState(false);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState(0);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotSeed, setCopilotSeed] = useState<CopilotSeedPrompt | null>(null);
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [professionModalOpen, setProfessionModalOpen] = useState(false);

  const t = getTranslations(state.language);

  // Persist user state to localStorage
  useEffect(() => {
    saveUserState(state);
  }, [state]);

  // Subscribe to Firebase Google Auth and hydrate cloud progress summary
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
      setGoogleUser(fbUser);
      if (fbUser) {
        void loadCloudUserAccount(fbUser.uid)
          .then((cloud) => {
            if (!cloud) return;
            setState((prev) => ({
              ...prev,
              points: Math.max(prev.points, cloud.points || 0),
              streakDays: Math.max(prev.streakDays, cloud.streakDays || 0),
              unlockedLevel: Math.min(5, Math.max(prev.unlockedLevel, cloud.unlockedLevel || 1)),
              backgroundId: prev.backgroundId || cloud.backgroundId || 'embers',
            }));
          })
          .catch(() => {
            // Structured error already logged inside loadCloudUserAccount
          });
      }
    });
    return unsubscribe;
  }, []);

  // Debounced cloud sync of compact summary fields (never stores blobs/base64)
  useEffect(() => {
    if (!googleUser || !googleUser.emailVerified) return;
    const timer = window.setTimeout(() => {
      void syncCloudUserAccount({
        uid: googleUser.uid,
        displayName: state.profile
          ? `${state.profile.firstName} ${state.profile.lastName}`.trim()
          : googleUser.displayName || 'Developer',
        email: googleUser.email || undefined,
        photoUrl: googleUser.photoURL || undefined,
        studyPath: state.profile?.studyPath,
        points: state.points,
        streakDays: state.streakDays,
        unlockedLevel: state.unlockedLevel,
        backgroundId: state.backgroundId,
      }).catch(() => {
        // Structured error already logged inside syncCloudUserAccount
      });
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [
    googleUser,
    state.profile?.firstName,
    state.profile?.lastName,
    state.profile?.studyPath,
    state.points,
    state.streakDays,
    state.unlockedLevel,
    state.backgroundId,
  ]);

  // Load custom profile picture from IndexedDB when available
  useEffect(() => {
    if (!state.profile?.hasCustomAvatar) {
      setCustomAvatarUrl(null);
      return;
    }
    let cancelled = false;
    let objectUrl: string | null = null;
    void getCustomAvatarBlob()
      .then((blob) => {
        if (cancelled || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setCustomAvatarUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setCustomAvatarUrl(null);
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [state.profile?.hasCustomAvatar, avatarVersion]);

  // Apply motion preference attribute to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-motion', state.motionPreference);
  }, [state.motionPreference]);

  // Sync volume, mute, loop mode, and shuffle with music engine
  useEffect(() => {
    musicEngine.setVolume(state.musicVolume);
    musicEngine.setMuted(state.musicMuted);
    musicEngine.setLoopMode(state.musicLoopMode);
    musicEngine.setShuffle(state.musicShuffle);
  }, [state.musicVolume, state.musicMuted, state.musicLoopMode, state.musicShuffle]);

  // Listen for auto-advanced tracks and live playback state
  useEffect(() => {
    void listAudioTrackMeta()
      .then((list) => {
        musicEngine.setCustomTrackIds(
          list.filter((tr) => tr.source !== 'library').map((tr) => tr.id)
        );
      })
      .catch(() => {});

    const offTrack = musicEngine.onTrackChange((nextTrackId) => {
      setState((prev) =>
        prev.musicTrackId === nextTrackId ? prev : { ...prev, musicTrackId: nextTrackId }
      );
    });
    const offState = musicEngine.onPlayStateChange((playing, waiting) => {
      setMusicPlaying(playing);
      setMusicWaitingForGesture(waiting);
    });
    return () => {
      offTrack();
      offState();
    };
  }, []);

  // Automatically start the endless discipline & calm playlist when enabled
  useEffect(() => {
    if (!state.musicAutoPlay || examActive || userPausedManually) return;

    let unlocked = false;
    const tryStart = async () => {
      const ok = await musicEngine.start(state.musicTrackId);
      if (ok) unlocked = true;
    };

    void tryStart();

    const unlockOnGesture = (event: Event) => {
      if (unlocked || examActive || userPausedManually || !state.musicAutoPlay) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('[data-music-control]')) {
        cleanup();
        return;
      }
      void musicEngine.start(state.musicTrackId).then((ok) => {
        if (ok) {
          unlocked = true;
          cleanup();
        }
      });
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('touchstart', unlockOnGesture);
    };

    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });
    window.addEventListener('touchstart', unlockOnGesture, { passive: true });

    return () => {
      cleanup();
    };
  }, [state.musicAutoPlay, examActive, userPausedManually]);

  // Pause music by default when entering an active exam
  const handleExamActiveChange = useCallback((active: boolean) => {
    setExamActive(active);
    if (active) {
      musicEngine.stop();
      setMusicPlaying(false);
    }
  }, []);

  const showToast = useCallback((text: string) => {
    const id = Date.now();
    setToast({ text, id });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3000);
  }, []);

  const handleAward = useCallback(
    (label: string, points: number, uniqueKey?: string) => {
      setState((prev) => {
        const res = awardActivity(prev, label, points, uniqueKey);
        if (res.awarded) {
          showToast(`+${points} pts · ${label}`);
        }
        return res.state;
      });
    },
    [showToast]
  );

  const handleLogMinutes = useCallback(
    (minutes: number) => {
      setState((prev) => logStudyMinutes(prev, minutes));
      showToast(`+${minutes * 2} pts · Logged ${minutes}m study`);
    },
    [showToast]
  );

  const handlePassLevel = useCallback(
    (levelId: number, score: number) => {
      setState((prev) => {
        const passedLevels = prev.passedLevels.includes(levelId)
          ? prev.passedLevels
          : [...prev.passedLevels, levelId];
        const unlockedLevel = Math.min(5, Math.max(prev.unlockedLevel, levelId + 1));
        const rewarded = awardActivity(
          { ...prev, passedLevels, unlockedLevel },
          `Passed Roadmap Level ${levelId} (${score}%)`,
          120,
          `roadmap-level-${levelId}`
        );
        return rewarded.state;
      });
      showToast(`Level ${levelId} passed! Next level unlocked.`);
    },
    [showToast]
  );

  const handleUpdateCourseProgress = useCallback(
    (
      courseId: CourseId,
      updater: (prev: UserState['courses'][CourseId]) => UserState['courses'][CourseId]
    ) => {
      setState((prev) => ({
        ...prev,
        courses: {
          ...prev.courses,
          [courseId]: updater(prev.courses[courseId]),
        },
      }));
    },
    []
  );

  const handleUpdateProject = useCallback(
    (projectId: string, updater: (prev: ProjectProgress) => ProjectProgress) => {
      setState((prev) => {
        const current = prev.projects[projectId] ?? {
          checklistDone: [],
          testsPassed: [],
          completed: false,
        };
        return {
          ...prev,
          projects: {
            ...prev.projects,
            [projectId]: updater(current),
          },
        };
      });
    },
    []
  );

  const handleUpdatePathProgress = useCallback(
    (pathId: RoadmapPathId, updater: (prev: PathProgress) => PathProgress) => {
      setState((prev) => {
        const current = prev.pathProgress[pathId] ?? {
          completedLessons: [],
          lessonTestScores: {},
          completedDailyProjects: [],
          solvedDailyChallenges: [],
        };
        return {
          ...prev,
          pathProgress: {
            ...prev.pathProgress,
            [pathId]: updater(current),
          },
        };
      });
    },
    []
  );

  const handleAskCopilot = useCallback(
    (prompt: string, mode: CopilotAgentMode = 'mentor') => {
      setCopilotSeed({ id: Date.now(), text: prompt, mode });
      setCopilotOpen(true);
    },
    []
  );

  const handleSaveContestResult = useCallback(
    (record: ContestRecord, isFirstToday: boolean) => {
      const xpReward = Math.max(40, Math.round(record.bestPoints / 4));
      setState((prev) => {
        const existing = prev.contestHistory[record.contestKey];
        const keepBest =
          existing &&
          (existing.score > record.score ||
            (existing.score === record.score && existing.durationSec <= record.durationSec));
        const nextHistory = {
          ...prev.contestHistory,
          [record.contestKey]: keepBest ? existing : record,
        };
        if (isFirstToday) {
          const res = awardActivity(
            { ...prev, contestHistory: nextHistory },
            `Daily Contest #${record.roundNumber} (${record.correctCount}/${record.totalQuestions})`,
            xpReward,
            `contest-${record.contestKey}`,
            Math.max(1, Math.round(record.durationSec / 60))
          );
          return res.state;
        }
        return { ...prev, contestHistory: nextHistory };
      });
      if (isFirstToday) {
        showToast(
          `+${xpReward} pts · Daily Contest #${record.roundNumber} (${record.correctCount}/${record.totalQuestions})`
        );
      } else {
        showToast(`Practice finished · ${record.correctCount}/${record.totalQuestions} (${record.score}%)`);
      }
    },
    [showToast]
  );

  const handleSaveCodeSubmission = useCallback(
    (
      submission: ContestCodeSubmission,
      questionPoints: number,
      isFirstAcceptedToday: boolean
    ) => {
      setState((prev) => {
        const nextSubmissions = {
          ...prev.contestSubmissions,
          [submission.submissionKey]: submission,
        };
        if (submission.verdict === 'accepted' && isFirstAcceptedToday) {
          const xp = Math.max(25, Math.round(questionPoints / 3));
          const res = awardActivity(
            { ...prev, contestSubmissions: nextSubmissions },
            `Accepted: ${submission.questionId} (${submission.language === 'cpp' ? 'C++' : 'JS'})`,
            xp,
            `contest-ac-${submission.submissionKey}`
          );
          return res.state;
        }
        return { ...prev, contestSubmissions: nextSubmissions };
      });
      if (submission.verdict === 'accepted') {
        showToast(
          isFirstAcceptedToday
            ? `Accepted! +${Math.max(25, Math.round(questionPoints / 3))} pts`
            : 'Accepted! All test cases passed.'
        );
      } else {
        showToast(`Failed (${submission.statusLabel}) — ${submission.passedCount}/${submission.totalTests} passed`);
      }
    },
    [showToast]
  );

  const handleSaveProblemsetSubmission = useCallback(
    (submission: ProblemsetSubmission, isFirstAccepted: boolean) => {
      const xp = Math.max(25, Math.round(submission.rating / 20));
      setState((prev) => {
        const nextSubmissions = {
          ...prev.problemsetSubmissions,
          [submission.problemId]: submission,
        };
        if (submission.verdict === 'accepted' && isFirstAccepted) {
          const res = awardActivity(
            { ...prev, problemsetSubmissions: nextSubmissions },
            `Accepted ${submission.problemId} (${submission.problemName})`,
            xp,
            `problemset-ac-${submission.problemId}`
          );
          return res.state;
        }
        return { ...prev, problemsetSubmissions: nextSubmissions };
      });
      if (submission.verdict === 'accepted') {
        showToast(
          isFirstAccepted
            ? `Accepted ${submission.problemId}! +${xp} pts`
            : `Accepted ${submission.problemId}! All samples passed.`
        );
      } else {
        showToast(
          `Failed ${submission.problemId} (${submission.statusLabel}) — ${submission.passedCount}/${submission.totalTests} passed`
        );
      }
    },
    [showToast]
  );

  const toggleMusic = async () => {
    if (musicPlaying) {
      setUserPausedManually(true);
      musicEngine.stop();
    } else {
      setUserPausedManually(false);
      await musicEngine.start(state.musicTrackId);
    }
  };

  const handleNextTrack = async () => {
    const next = musicEngine.nextTrack();
    setState((prev) => ({ ...prev, musicTrackId: next }));
    if (!musicPlaying && !examActive) {
      setUserPausedManually(false);
      await musicEngine.start(next);
    }
  };

  const handlePrevTrack = async () => {
    const prevId = musicEngine.prevTrack();
    setState((prev) => ({ ...prev, musicTrackId: prevId }));
    if (!musicPlaying && !examActive) {
      setUserPausedManually(false);
      await musicEngine.start(prevId);
    }
  };

  const isCppPath = state.activeProfession === 'cpp';

  useEffect(() => {
    if (!isCppPath && (view === 'contest' || view === 'problemset')) {
      setView('dashboard');
    }
  }, [isCppPath, view]);

  const navItems: { id: AppView; label: string; icon: typeof Home }[] = [
    { id: 'dashboard', label: t.navDashboard, icon: Home },
    { id: 'roadmap', label: t.navRoadmap, icon: Map },
    { id: 'courses', label: t.navCourses, icon: BookOpen },
    { id: 'projects', label: t.navProjects, icon: FolderGit2 },
    ...(isCppPath
      ? [
          { id: 'contest' as AppView, label: t.navContest, icon: Trophy },
          { id: 'problemset' as AppView, label: t.navProblemset, icon: ListChecks },
        ]
      : []),
    { id: 'settings', label: t.navSettings, icon: Settings },
  ];

  return (
    <div className="relative min-h-screen bg-[#0c0b0a] text-[#f4efe8] forge-subtle-grid">
      {showSplash && (
        <SplashScreen
          motionOff={state.motionPreference === 'off'}
          onDone={() => {
            setShowSplash(false);
            setShowSlides(true);
          }}
        />
      )}

      {!showSplash && showSlides && (
        <OnboardingSlides
          onComplete={() => {
            setShowSlides(false);
            if (!state.profile) {
              setShowQuestionnaire(true);
            } else {
              setShowPortfolioLaunch(true);
            }
          }}
        />
      )}

      {!showSplash && !showSlides && showQuestionnaire && (
        <OnboardingQuestionnaire
          onComplete={(profile: LearnerProfile) => {
            setState((prev) => ({
              ...prev,
              profile,
              activeProfession: profile.studyPath,
            }));
            setShowQuestionnaire(false);
            setShowPortfolioLaunch(true);
            showToast(`Welcome to ITGuide, ${profile.firstName}!`);
          }}
        />
      )}

      {!showSplash && !showSlides && !showQuestionnaire && showPortfolioLaunch && (
        <PortfolioPathLaunchScreen
          state={state}
          avatarUrl={customAvatarUrl || state.profile?.avatarUrl || googleUser?.photoURL || null}
          onSelectPath={(pathId) => {
            setState((prev) => ({
              ...prev,
              activeProfession: pathId,
            }));
            setView('dashboard');
            setShowPortfolioLaunch(false);
            showToast(`Entered ${PROFESSION_CATALOG[pathId].title}`);
          }}
          onContinueCurrent={() => {
            setShowPortfolioLaunch(false);
          }}
          onOpenProfileSetup={() => {
            setShowPortfolioLaunch(false);
            setShowQuestionnaire(true);
          }}
        />
      )}

      <EmberBackground
        motionPreference={state.motionPreference}
        backgroundId={state.backgroundId}
      />

      {/* Top Bar — 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-[#241f1b] bg-[#0c0b0a]/88 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand mark */}
          <button
            type="button"
            onClick={() => setView('dashboard')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left"
          >
            <SeniorForgeIcon size={30} className="shrink-0" />
            <span className="font-display text-lg font-bold tracking-tight text-[#f4efe8]">
              {t.brand}
            </span>
          </button>

          {/* Zone 2: Primary nav links */}
          <nav className="hidden items-center gap-4 lg:gap-5 md:flex">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`border-b-2 py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-orange-500 text-[#f4efe8]'
                      : 'border-transparent text-[#a69c91] hover:text-[#f4efe8]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setView('courses')}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 whitespace-nowrap shrink-0"
          >
            {t.startStudying}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-6 md:pb-14">
        {/* Compact workspace utility strip: Streak + Music + Language */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs text-[#a69c91]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#f4efe8] tabular-nums">
              <Flame
                className={`h-4 w-4 ${
                  state.streakDays > 0 ? 'text-orange-500 anim-flame' : 'text-[#5c534b]'
                }`}
              />
              {state.streakDays} {state.streakDays === 1 ? t.day : t.days}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {state.points} {t.points.toLowerCase()}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setView('profile')}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                view === 'profile'
                  ? 'border-orange-500/60 bg-orange-500/15 text-orange-200'
                  : 'border-[#332a22] bg-[#161311] text-[#f4efe8] hover:border-orange-500/50 hover:text-orange-200'
              }`}
            >
              {customAvatarUrl || state.profile?.avatarUrl || googleUser?.photoURL ? (
                <img
                  src={customAvatarUrl || state.profile?.avatarUrl || googleUser?.photoURL || ''}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 rounded-full object-cover"
                />
              ) : (
                <User className="h-3.5 w-3.5 text-orange-400" />
              )}
              <span>{t.navProfile}</span>
            </button>

            <button
              type="button"
              onClick={() => setProfessionModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#332a22] bg-[#161311] px-3 py-1.5 text-[11px] font-semibold text-[#f4efe8] transition-colors hover:border-orange-500/50 hover:text-orange-200 whitespace-nowrap shrink-0"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-orange-400" />
              <span>{PROFESSION_CATALOG[state.activeProfession].shortTitle}</span>
              <span className="text-[#6f665d]">·</span>
              <span className="text-orange-300">Change Profession</span>
            </button>

            <div className="inline-flex rounded-xl border border-[#2a241f] bg-[#141210] p-1">
              {(['en', 'tj', 'ru'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, language: lang }))}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${
                    state.language === lang
                      ? 'bg-[#2a241f] text-orange-300'
                      : 'text-[#8c8277] hover:text-[#f4efe8]'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active View */}
        {view === 'dashboard' && (
          <DashboardView
            t={t}
            state={state}
            customAvatarUrl={customAvatarUrl}
            onNavigate={setView}
            onOpenProfessionSwitcher={() => setProfessionModalOpen(true)}
            onLogMinutes={handleLogMinutes}
          />
        )}

        {view === 'roadmap' && (
          <RoadmapView
            t={t}
            state={state}
            onPassLevel={handlePassLevel}
            onOpenCourses={() => setView('courses')}
            onOpenProfessionSwitcher={() => setProfessionModalOpen(true)}
            onUpdatePathProgress={handleUpdatePathProgress}
            onAward={handleAward}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {view === 'courses' && (
          <CoursesView
            t={t}
            state={state}
            activeCourseId={activeCourseId}
            onSelectCourse={setActiveCourseId}
            onOpenProfessionSwitcher={() => setProfessionModalOpen(true)}
            onUpdatePathProgress={handleUpdatePathProgress}
            onAward={handleAward}
            onUpdateCourseProgress={handleUpdateCourseProgress}
            onExamActiveChange={handleExamActiveChange}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {view === 'projects' && (
          <ProjectsView
            t={t}
            state={state}
            onOpenProfessionSwitcher={() => setProfessionModalOpen(true)}
            onUpdatePathProgress={handleUpdatePathProgress}
            onUpdateProject={handleUpdateProject}
            onAward={handleAward}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {isCppPath && view === 'contest' && (
          <ContestView
            t={t}
            state={state}
            onOpenProfessionSwitcher={() => setProfessionModalOpen(true)}
            onSaveContestResult={handleSaveContestResult}
            onSaveCodeSubmission={handleSaveCodeSubmission}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {isCppPath && view === 'problemset' && (
          <ProblemsetView
            state={state}
            onSaveSubmission={handleSaveProblemsetSubmission}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            t={t}
            state={state}
            customAvatarUrl={customAvatarUrl}
            musicPlaying={musicPlaying}
            musicWaitingForGesture={musicWaitingForGesture}
            examActive={examActive}
            onToggleMusic={() => void toggleMusic()}
            onPrevTrack={() => void handlePrevTrack()}
            onNextTrack={() => void handleNextTrack()}
            onSelectTrack={(trackId) => {
              setState((prev) => ({ ...prev, musicTrackId: trackId }));
              musicEngine.setTrack(trackId);
              if (!musicPlaying && !examActive) {
                setUserPausedManually(false);
                void musicEngine.start(trackId);
              }
            }}
            onToggleShuffle={() =>
              setState((prev) => ({ ...prev, musicShuffle: !prev.musicShuffle }))
            }
            onToggleLoopMode={() =>
              setState((prev) => ({
                ...prev,
                musicLoopMode: prev.musicLoopMode === 'endless' ? 'single' : 'endless',
              }))
            }
            onToggleMute={() =>
              setState((prev) => ({ ...prev, musicMuted: !prev.musicMuted }))
            }
            onVolumeChange={(vol) =>
              setState((prev) => ({ ...prev, musicVolume: vol, musicMuted: vol === 0 }))
            }
            onLibraryChanged={(ids) => musicEngine.setCustomTrackIds(ids)}
            onUpdatePrefs={(patch) => setState((prev) => ({ ...prev, ...patch }))}
            onAvatarChanged={(hasCustom) => {
              setState((prev) => ({
                ...prev,
                profile: prev.profile ? { ...prev.profile, hasCustomAvatar: hasCustom } : prev.profile,
              }));
              setAvatarVersion((v) => v + 1);
            }}
            onGitHubConnected={(ghUser) => {
              setState((prev) => ({
                ...prev,
                profile: prev.profile
                  ? {
                      ...prev.profile,
                      authProvider: 'github',
                      githubLogin: ghUser.githubLogin,
                      avatarUrl: ghUser.avatarUrl ?? prev.profile.avatarUrl,
                      email: ghUser.email || prev.profile.email,
                    }
                  : prev.profile,
              }));
              showToast(`GitHub connected as @${ghUser.githubLogin ?? 'account'}`);
            }}
            onImportState={(next) => {
              setState(next);
              showToast('Progress backup imported.');
            }}
            onResetState={() => setState(createInitialState())}
            onSignOut={async () => {
              try {
                await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
              } catch {
                // Ignore network errors while clearing local profile
              }
              try {
                await signOutFirebase();
              } catch {
                // Ignore if no Firebase session was active
              }
              setState((prev) => ({ ...prev, profile: null }));
              setShowQuestionnaire(true);
            }}
            onOpenProfile={() => setView('profile')}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            state={state}
            customAvatarUrl={customAvatarUrl}
            googlePhotoUrl={googleUser?.photoURL ?? null}
            onUpdateNickname={(nickname) => {
              setState((prev) => ({
                ...prev,
                profile: prev.profile
                  ? { ...prev.profile, nickname: nickname || undefined }
                  : {
                      aims: [],
                      role: 'student',
                      grade: 'adult',
                      firstName: 'Developer',
                      lastName: '',
                      nickname: nickname || undefined,
                      email: '',
                      authProvider: 'email',
                      studyPath: prev.activeProfession,
                      completedAt: new Date().toISOString(),
                    },
              }));
              showToast(nickname ? `Nickname updated to @${nickname}` : 'Nickname cleared.');
            }}
            onAvatarChange={(hasCustomAvatar) => {
              setAvatarVersion((v) => v + 1);
              setState((prev) => ({
                ...prev,
                profile: prev.profile
                  ? { ...prev.profile, hasCustomAvatar }
                  : {
                      aims: [],
                      role: 'student',
                      grade: 'adult',
                      firstName: 'Developer',
                      lastName: '',
                      email: '',
                      authProvider: 'email',
                      hasCustomAvatar,
                      studyPath: prev.activeProfession,
                      completedAt: new Date().toISOString(),
                    },
              }));
            }}
            onOpenSettings={() => setView('settings')}
            onOpenProfileSetup={() => setShowQuestionnaire(true)}
            onSelectPath={(nextPath) => {
              setState((prev) => ({ ...prev, activeProfession: nextPath }));
              setView('dashboard');
              showToast(`Switched to ${PROFESSION_CATALOG[nextPath].title}`);
            }}
          />
        )}
      </main>

      <ProfessionSwitcherModal
        open={professionModalOpen}
        activeProfession={state.activeProfession}
        state={state}
        onSelect={(nextPath) => {
          setState((prev) => ({
            ...prev,
            activeProfession: nextPath,
            profile: prev.profile ? { ...prev.profile, studyPath: nextPath } : prev.profile,
          }));
          if (nextPath !== 'cpp' && (view === 'contest' || view === 'problemset')) {
            setView('dashboard');
          }
          showToast(`Switched to ${PROFESSION_CATALOG[nextPath].title} roadmap.`);
        }}
        onClose={() => setProfessionModalOpen(false)}
      />

      <GeminiCopilot
        open={copilotOpen}
        onOpenChange={setCopilotOpen}
        language={state.language}
        pathLabel={PROFESSION_CATALOG[state.activeProfession].title}
        pendingPrompt={copilotSeed}
        onConsumePendingPrompt={() => setCopilotSeed(null)}
      />

      {/* Completion Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-40 -translate-x-1/2 rounded-xl border border-emerald-500/45 bg-[#121c16] px-4 py-2.5 text-xs font-medium text-emerald-200 shadow-2xl anim-completion-pop md:bottom-6"
        >
          {toast.text}
        </div>
      )}

      {/* Mobile Bottom Nav (< 768px) — compact, stays under 15% viewport cap */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#241f1b] bg-[#0c0b0a]/95 backdrop-blur-md md:hidden"
      >
        <div className={isCppPath ? 'grid grid-cols-7' : 'grid grid-cols-5'}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`flex flex-col items-center gap-1 py-2.5 font-medium transition-colors ${
                  isCppPath ? 'text-[9px]' : 'text-[11px]'
                } ${active ? 'text-orange-400' : 'text-[#8c8277]'}`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-full px-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
