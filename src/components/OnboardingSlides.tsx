import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Rocket,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { SeniorForgeIcon } from './SeniorForgeIcon';

interface OnboardingSlidesProps {
  onComplete: () => void;
}

interface SlideItem {
  id: string;
  kicker: string;
  title: string;
  description: string;
  highlights: string[];
  visual: React.ReactNode;
}

const SLIDES: SlideItem[] = [
  {
    id: 'competitions',
    kicker: '1 of 5 · Coding Competitions: From Practice to Podium',
    title: 'Algorithms Are Your Arena. Ready to Compete?',
    description:
      'Stop solving tutorials in the dark. Train on real-world algorithmic puzzles, climb global leaderboards, and build a portfolio that gets you noticed by top tech teams.',
    highlights: [
      'Speed under timed problem-solving pressure',
      'Sharp algorithmic logic and pattern mastery',
      'Global recognition and engineering networking',
    ],
    visual: (
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#2f2720] bg-[#14110f] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#241f1b] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15">
              <Trophy className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#f4efe8]">
                Competitive Arenas
              </div>
              <div className="text-[11px] text-[#8c8277]">From practice to podium</div>
            </div>
          </div>
          <span className="font-mono text-[11px] text-orange-300">2026</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { name: 'ICPC', note: 'Team algorithms' },
            { name: 'Meta Hacker Cup', note: 'Global rounds' },
            { name: 'Codeforces', note: 'Live contests' },
            { name: 'Kaggle', note: 'Data & ML challenges' },
          ].map((arena) => (
            <div
              key={arena.name}
              className="rounded-xl border border-[#241f1b] bg-[#1a1714] px-3.5 py-3"
            >
              <div className="text-xs font-semibold text-[#f4efe8]">{arena.name}</div>
              <div className="mt-0.5 text-[11px] text-[#8c8277]">{arena.note}</div>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'discipline',
    kicker: '2 of 5 · Discipline in Coding: Consistency Beats Talent',
    title: "The Best Coders Aren't Born. They're Built Daily.",
    description:
      "You don't need 10 hours a day to master code. You need 30 focused minutes, a clean roadmap, and the discipline to show up when it gets hard. Build the habit that builds your career.",
    highlights: [
      'One focused coding session every single day',
      'Leave burnout and tutorial hell behind',
      'Keep your daily streak flame burning',
    ],
    visual: (
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#2f2720] bg-[#14110f] p-6 shadow-2xl">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15">
            <Flame className="h-8 w-8 text-orange-500 anim-flame" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold text-[#f4efe8] tabular-nums">
              30 min / day
            </div>
            <div className="text-xs text-[#a69c91]">30-day coding streak challenge</div>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 pt-1">
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
            <div key={`${day}-${idx}`} className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-10 w-full items-center justify-center rounded-lg border text-xs font-semibold ${
                  idx < 6
                    ? 'border-orange-500/40 bg-orange-500/20 text-orange-200'
                    : 'border-emerald-500/45 bg-emerald-500/15 text-emerald-300'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span className="text-[11px] text-[#8c8277]">{day}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[#241f1b] pt-3 text-xs text-[#b8afa5]">
          <span>Quit after 3 days? Never again.</span>
          <span className="font-semibold text-orange-300">Daily discipline</span>
        </div>
      </div>
    ),
  },
  {
    id: 'jobs-2026',
    kicker: '3 of 5 · High-Demand IT Jobs (2026): Follow the Market',
    title: "The 2026 Tech Job Market Doesn't Wait.",
    description:
      "Demand for AI engineers, cybersecurity specialists, and data pros is outpacing supply. Don't train for yesterday's roles—build the high-demand skills companies are actively hiring for right now.",
    highlights: [
      'Fast-growing career paths with strong job security',
      'Senior earning potential across global & remote teams',
      'Structured roadmap built for real 2026 hiring needs',
    ],
    visual: (
      <div className="w-full max-w-md space-y-3 rounded-2xl border border-[#2f2720] bg-[#14110f] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#241f1b] pb-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#f4efe8]">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            High-Demand IT Roles (2026)
          </span>
          <span className="text-[11px] text-emerald-400">Hiring now</span>
        </div>

        <div className="space-y-2.5">
          {[
            {
              icon: Brain,
              role: 'AI & Machine Learning Engineer',
              detail: 'Model apps, automation & applied intelligence',
            },
            {
              icon: Shield,
              role: 'Cybersecurity Engineer',
              detail: 'Cloud defense, app security & threat response',
            },
            {
              icon: TrendingUp,
              role: 'Data Scientist & Analyst',
              detail: 'SQL, pipelines, metrics & decision systems',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="flex items-start gap-3 rounded-xl border border-[#241f1b] bg-[#191613] px-3.5 py-3"
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                <div>
                  <div className="text-xs font-semibold text-[#f4efe8]">{item.role}</div>
                  <div className="mt-0.5 text-[11px] text-[#8c8277]">{item.detail}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    ),
  },
  {
    id: 'purpose',
    kicker: "4 of 5 · Top-Rated IT Careers: Code with Purpose & Impact",
    title: "Don't Just Write Code. Shape What's Next.",
    description:
      'High pay is great, but building systems that protect people, guide ethical AI, and solve real business problems is what makes a career last. Discover the highest-rated paths in modern tech.',
    highlights: [
      'Combine strong technical skill with human impact',
      'Autonomy, ownership, and meaningful problem-solving',
      'Paths that grow with responsibility and trust',
    ],
    visual: (
      <div className="w-full max-w-md space-y-3 rounded-2xl border border-[#2f2720] bg-[#14110f] p-6 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-[#241f1b] pb-3 text-xs font-semibold text-[#f4efe8]">
          <HeartHandshake className="h-4 w-4 text-orange-400" />
          Careers Built on Real Impact
        </div>

        <div className="space-y-2.5">
          {[
            {
              title: 'AI Product Management',
              note: 'Bridge engineering craft and real user outcomes.',
            },
            {
              title: 'Data Governance & AI Ethics',
              note: 'Ensure intelligent systems stay fair, safe, and accountable.',
            },
            {
              title: 'Cybersecurity Defense',
              note: 'Protect people, privacy, and critical infrastructure daily.',
            },
          ].map((path) => (
            <div
              key={path.title}
              className="rounded-xl border border-[#241f1b] bg-[#191613] px-4 py-3"
            >
              <div className="text-xs font-semibold text-[#f4efe8]">{path.title}</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[#a69c91]">{path.note}</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'hackathons',
    kicker: '5 of 5 · Hackathons & Real-World Projects: Build Something Real',
    title: '48 Hours. One Team. A Working Product.',
    description:
      "Employers don't just ask what you studied—they ask what you've built. Join a hands-on hackathon, collaborate with mentors, and turn your ideas into live code.",
    highlights: [
      'Guided by AI Gemini hints and senior-style reviews',
      'Ship apps, games, tools, and business platforms',
      'Walk away with live portfolio proof of your skills',
    ],
    visual: (
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-orange-500/35 bg-[#15110d] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#2b231c] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15">
              <Rocket className="h-5 w-5 text-orange-400" />
            </div>
            <div>
              <div className="font-display text-sm font-bold text-[#f4efe8]">
                Ship Real Software
              </div>
              <div className="text-[11px] text-[#8c8277]">Idea → live product</div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-orange-500/40 bg-orange-500/15 px-2.5 py-1 text-[11px] font-semibold text-orange-200">
            <Sparkles className="h-3 w-3" />
            AI Gemini
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-[#2a221b] bg-[#1a1612] p-3.5">
            <Users className="h-4 w-4 text-orange-400" />
            <div className="mt-2 font-semibold text-[#f4efe8]">100 Advanced Builds</div>
            <div className="mt-0.5 text-[11px] text-[#8c8277]">Chat, chess, streaming, 3D</div>
          </div>
          <div className="rounded-xl border border-[#2a221b] bg-[#1a1612] p-3.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <div className="mt-2 font-semibold text-[#f4efe8]">100 Business Apps</div>
            <div className="mt-0.5 text-[11px] text-[#8c8277]">10 real-world industries</div>
          </div>
        </div>

        <div className="text-center text-xs text-[#b8afa5]">
          Ready to build your future with <span className="font-semibold text-[#f4efe8]">ITGuide</span>?
        </div>
      </div>
    ),
  },
];

const SLIDE_DURATION_MS = 4000;
const SHATTER_CLEANUP_MS = 2050;
const EXIT_DURATION_MS = 520;

export interface ShardSpec {
  id: string;
  clipPath: string;
  tx: string;
  ty: string;
  rot: string;
  sc: string;
  delay: string;
}

// 12 mathematically seamless interlocking triangular shards covering 100% of the slide stage
export const SHARDS: ShardSpec[] = [
  { id: 's1', clipPath: 'polygon(0% 0%, 36% 0%, 34% 46%)', tx: '-96px', ty: '-120px', rot: '-19deg', sc: '0.78', delay: '0ms' },
  { id: 's2', clipPath: 'polygon(0% 0%, 34% 46%, 0% 52%)', tx: '-148px', ty: '-42px', rot: '-24deg', sc: '0.76', delay: '22ms' },
  { id: 's3', clipPath: 'polygon(36% 0%, 68% 0%, 34% 46%)', tx: '-18px', ty: '-145px', rot: '14deg', sc: '0.8', delay: '14ms' },
  { id: 's4', clipPath: 'polygon(68% 0%, 66% 54%, 34% 46%)', tx: '34px', ty: '-118px', rot: '22deg', sc: '0.78', delay: '38ms' },
  { id: 's5', clipPath: 'polygon(68% 0%, 100% 0%, 66% 54%)', tx: '108px', ty: '-128px', rot: '18deg', sc: '0.78', delay: '10ms' },
  { id: 's6', clipPath: 'polygon(100% 0%, 100% 48%, 66% 54%)', tx: '154px', ty: '-48px', rot: '26deg', sc: '0.75', delay: '30ms' },
  { id: 's7', clipPath: 'polygon(0% 52%, 34% 46%, 0% 100%)', tx: '-142px', ty: '72px', rot: '-22deg', sc: '0.76', delay: '18ms' },
  { id: 's8', clipPath: 'polygon(34% 46%, 32% 100%, 0% 100%)', tx: '-74px', ty: '142px', rot: '-16deg', sc: '0.78', delay: '44ms' },
  { id: 's9', clipPath: 'polygon(34% 46%, 66% 54%, 32% 100%)', tx: '-12px', ty: '156px', rot: '12deg', sc: '0.76', delay: '8ms' },
  { id: 's10', clipPath: 'polygon(66% 54%, 64% 100%, 32% 100%)', tx: '48px', ty: '148px', rot: '19deg', sc: '0.78', delay: '34ms' },
  { id: 's11', clipPath: 'polygon(66% 54%, 100% 48%, 100% 100%)', tx: '148px', ty: '78px', rot: '24deg', sc: '0.76', delay: '24ms' },
  { id: 's12', clipPath: 'polygon(66% 54%, 100% 100%, 64% 100%)', tx: '92px', ty: '138px', rot: '-15deg', sc: '0.78', delay: '48ms' },
];

function SlideBody({ slide }: { slide: SlideItem }) {
  return (
    <div className="grid w-full grid-cols-1 items-center gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-10">
      <div className="space-y-3.5 sm:space-y-5">
        <div className="text-[11px] font-medium text-orange-400 sm:text-xs">{slide.kicker}</div>
        <h2 className="font-display text-2xl font-bold leading-[1.12] tracking-tight text-[#f4efe8] sm:text-4xl [text-wrap:balance]">
          {slide.title}
        </h2>
        <p className="max-w-lg text-xs leading-relaxed text-[#b8afa5] sm:text-base">
          {slide.description}
        </p>
        <ul className="space-y-2 pt-0.5 text-xs text-[#e8dfd4] sm:space-y-2.5 sm:text-sm">
          {slide.highlights.map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex justify-center lg:justify-end">{slide.visual}</div>
    </div>
  );
}

export function OnboardingSlides({ onComplete }: OnboardingSlidesProps) {
  const [index, setIndex] = useState(0);
  const [shatter, setShatter] = useState<{ slideIndex: number; key: number } | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  const shatterSeqRef = useRef(0);
  const shatterTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  onCompleteRef.current = onComplete;

  const isFirst = index === 0;
  const isLast = index === SLIDES.length - 1;
  const currentSlide = SLIDES[index];
  const shatteringSlide = shatter ? SLIDES[shatter.slideIndex] : null;

  const goToSlide = (targetIndex: number) => {
    if (isExiting || targetIndex === index) return;
    if (targetIndex < 0 || targetIndex >= SLIDES.length) return;

    const nextKey = ++shatterSeqRef.current;
    setShatter({ slideIndex: index, key: nextKey });
    setIndex(targetIndex);

    if (shatterTimerRef.current !== null) {
      window.clearTimeout(shatterTimerRef.current);
    }
    shatterTimerRef.current = window.setTimeout(() => {
      setShatter((curr) => (curr && curr.key === nextKey ? null : curr));
    }, SHATTER_CLEANUP_MS);
  };

  const finishWithTransition = () => {
    if (exitTimerRef.current !== null) return;
    setIsExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, EXIT_DURATION_MS);
  };

  useEffect(() => {
    return () => {
      if (shatterTimerRef.current !== null) {
        window.clearTimeout(shatterTimerRef.current);
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  // Auto-advance each slide in sequence every 4 seconds
  useEffect(() => {
    if (isExiting) return;
    const timer = window.setTimeout(() => {
      if (index < SLIDES.length - 1) {
        goToSlide(index + 1);
      } else {
        finishWithTransition();
      }
    }, SLIDE_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, isExiting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isExiting) return;
      if (e.key === 'ArrowRight' && index < SLIDES.length - 1) {
        goToSlide(index + 1);
      } else if (e.key === 'ArrowLeft' && index > 0) {
        goToSlide(index - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, isExiting]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || isExiting) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -50 && !isLast) goToSlide(index + 1);
    else if (dx > 50 && !isFirst) goToSlide(index - 1);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`fixed inset-0 z-40 flex h-dvh flex-col justify-between overflow-hidden bg-[#0c0b0a] slides-overlay-transition ${
        isExiting ? 'opacity-0 scale-[1.02] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="ITGuide introduction slides"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_26%,rgba(249,115,22,0.14),transparent_58%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 forge-subtle-grid opacity-55"
      />

      {/* Top 5-segment 4-second auto-advance progress bar */}
      <div className="relative z-30 mx-auto flex w-full max-w-5xl shrink-0 items-center gap-1.5 px-5 pt-3.5 sm:px-6">
        {SLIDES.map((s, i) => (
          <div
            key={`seg-${s.id}`}
            className="h-1 flex-1 overflow-hidden rounded-full bg-[#241f1b]"
          >
            {i < index ? (
              <div className="h-full w-full bg-orange-500/90" />
            ) : i === index ? (
              <div
                key={`active-progress-${index}`}
                className="h-full w-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300 anim-slide-timer"
              />
            ) : null}
          </div>
        ))}
      </div>

      <header className="relative z-30 mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4">
        <div className="flex items-center gap-2.5">
          <SeniorForgeIcon size={30} />
          <span className="font-display text-base font-bold tracking-tight text-[#f4efe8] sm:text-lg">
            ITGuide
          </span>
        </div>

        <button
          type="button"
          onClick={finishWithTransition}
          className="rounded-lg px-2.5 py-1 text-xs font-medium text-[#a69c91] transition-colors hover:bg-[#191613] hover:text-[#f4efe8]"
        >
          Skip intro
        </button>
      </header>

      {/* Main slide stage: incoming slide reveals underneath while previous slide shatters into 12 shards */}
      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-5 py-2 sm:px-6">
        <div className="relative flex w-full items-center lg:min-h-[360px]">
          {/* Incoming / active slide */}
          <div
            key={`active-${currentSlide.id}`}
            className={`flex w-full items-center ${shatter ? 'anim-slide-reveal' : ''}`}
          >
            <SlideBody slide={currentSlide} />
          </div>

          {/* Brief fracture flash right as pieces split apart */}
          {shatter && (
            <div
              key={`flash-${shatter.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 z-20 rounded-3xl bg-[radial-gradient(circle_at_50%_50%,rgba(251,146,60,0.42),transparent_68%)] anim-fracture-flash"
            />
          )}

          {/* Previous slide shattering into 12 geometric pieces */}
          {shatter && shatteringSlide && (
            <div
              key={`shatter-${shatter.key}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20"
            >
              {SHARDS.map((shard) => {
                const shardStyle = {
                  clipPath: shard.clipPath,
                  '--tx': shard.tx,
                  '--ty': shard.ty,
                  '--rot': shard.rot,
                  '--sc': shard.sc,
                  '--delay': shard.delay,
                } as React.CSSProperties;

                return (
                  <div
                    key={`${shatter.key}-${shard.id}`}
                    style={shardStyle}
                    className="absolute inset-0 flex items-center bg-[#0c0b0a] anim-shard-break"
                  >
                    <SlideBody slide={shatteringSlide} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Clean balanced footer — no Next button on any slide */}
      <footer className="relative z-30 mx-auto grid w-full max-w-5xl shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 pb-6 pt-3 sm:px-6 sm:pb-8">
        <div className="flex justify-start">
          {!isFirst && (
            <button
              type="button"
              onClick={() => goToSlide(index - 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2d2620] bg-[#161311]/90 px-3.5 py-2 text-xs font-medium text-[#f4efe8] transition-colors hover:bg-[#221d18] sm:px-4 sm:py-2.5 sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Back
            </button>
          )}
        </div>

        <div className="flex items-center justify-center gap-2" role="tablist" aria-label="Intro slides">
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => goToSlide(i)}
              className={`h-2 rounded-full transition-all duration-300 ease-out ${
                i === index ? 'w-8 bg-orange-500' : 'w-2 bg-[#362f29] hover:bg-[#52483f]'
              }`}
            />
          ))}
        </div>

        <div className="flex justify-end">
          {isLast && (
            <button
              type="button"
              onClick={finishWithTransition}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-[#0c0b0a] transition-colors hover:bg-orange-400 sm:px-5 sm:py-2.5 sm:text-sm"
            >
              Start Now
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
