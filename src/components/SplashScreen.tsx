import { useEffect, useRef, useState } from 'react';
import { SeniorForgeIcon } from './SeniorForgeIcon';
import { playAuraSound } from '../utils/auraSound';

interface SplashScreenProps {
  onDone: () => void;
  motionOff: boolean;
}

export function SplashScreen({ onDone, motionOff }: SplashScreenProps) {
  const [fading, setFading] = useState(false);
  const auraPlayedRef = useRef(false);

  const triggerAura = () => {
    if (auraPlayedRef.current) return;
    const ok = playAuraSound(0.6);
    if (ok) auraPlayedRef.current = true;
  };

  useEffect(() => {
    // Fire the sudden aura sound immediately on mount (and again on first tap if browser holds audio)
    triggerAura();

    if (motionOff) {
      const quick = window.setTimeout(() => onDone(), 950);
      return () => window.clearTimeout(quick);
    }
    const t1 = window.setTimeout(() => setFading(true), 2250);
    const t2 = window.setTimeout(() => onDone(), 2750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [motionOff, onDone]);

  return (
    <div
      onClick={triggerAura}
      onPointerDown={triggerAura}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0c0b0a] px-6 transition-opacity duration-500 ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-label="ITGuide starting screen"
    >
      {/* Dynamic aura forge glow backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(249,115,22,0.22),rgba(234,88,12,0.07)_34%,transparent_68%)]"
      />

      <div className="relative flex flex-col items-center text-center">
        {/* Animated logo with expanding aura shockwave rings */}
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-44 w-44 rounded-full border-2 border-orange-400/55 anim-aura-ring sm:h-52 sm:w-52"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-44 w-44 rounded-full border border-amber-300/40 anim-aura-ring-delay sm:h-52 sm:w-52"
          />
          <div
            aria-hidden="true"
            className="absolute -inset-12 rounded-full bg-orange-500/24 blur-3xl anim-ember-glow"
          />
          <SeniorForgeIcon
            size={180}
            className="relative h-36 w-36 drop-shadow-[0_28px_70px_rgba(249,115,22,0.34)] anim-aura-logo sm:h-44 sm:w-44"
          />
        </div>

        {/* Animated brand title */}
        <h1 className="mt-8 font-display text-5xl font-bold text-[#f4efe8] anim-aura-title sm:text-6xl">
          IT<span className="text-orange-400">Guide</span>
        </h1>

        {/* Subtle glowing forge underline */}
        <div
          aria-hidden="true"
          className="mt-3 h-px w-36 bg-gradient-to-r from-transparent via-orange-400/80 to-transparent anim-aura-subtitle"
        />

        <p className="mt-3 max-w-sm text-sm font-medium tracking-wide text-[#b8afa5] anim-aura-subtitle sm:text-base">
          Forge your path to senior developer
        </p>

        {/* Smooth loading progress bar */}
        <div className="mt-9 h-1 w-44 overflow-hidden rounded-full bg-[#241f1b]">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-300 anim-aura-progress" />
        </div>
      </div>
    </div>
  );
}
