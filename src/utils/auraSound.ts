/**
 * Synthesizes a short, cinematic "aura" startup sting via the Web Audio API:
 * a deep sub-bass pulse paired with a shimmering rising harmonic chord swell.
 */
export function playAuraSound(volume = 0.55): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.max(0.05, Math.min(1, volume)) * 0.65, now);
    master.connect(ctx.destination);

    // 1. Deep cinematic aura sub-hit
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.65);
    subGain.gain.setValueAtTime(0.0001, now);
    subGain.gain.exponentialRampToValueAtTime(0.65, now + 0.035);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
    sub.connect(subGain);
    subGain.connect(master);
    sub.start(now);
    sub.stop(now + 1.4);

    // 2. Lush rising resonant chord aura (D minor 9 / fifths shimmer)
    const chord = [146.83, 220.0, 293.66, 369.99, 440.0, 587.33];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    lp.frequency.exponentialRampToValueAtTime(3400, now + 0.55);
    lp.frequency.exponentialRampToValueAtTime(980, now + 1.9);
    lp.Q.value = 1.6;
    lp.connect(master);

    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc2.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);
      osc2.frequency.setValueAtTime(freq, now + i * 0.045);
      osc2.detune.setValueAtTime((i % 2 === 0 ? 1 : -1) * 9, now);

      const g2 = ctx.createGain();
      g2.gain.value = 0.25;

      g.gain.setValueAtTime(0.0001, now + i * 0.045);
      g.gain.exponentialRampToValueAtTime(0.11, now + i * 0.045 + 0.16);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.95);

      osc.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(lp);

      osc.start(now + i * 0.045);
      osc2.start(now + i * 0.045);
      osc.stop(now + 2.05);
      osc2.stop(now + 2.05);
    });

    // 3. Bright crystalline shimmer sparkle tail
    [1174.66, 1760.0].forEach((freq, i) => {
      const chime = ctx.createOscillator();
      const g = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(freq, now + 0.2 + i * 0.12);
      g.gain.setValueAtTime(0.0001, now + 0.2 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.055, now + 0.26 + i * 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);
      chime.connect(g);
      g.connect(master);
      chime.start(now + 0.2 + i * 0.12);
      chime.stop(now + 1.9);
    });

    // Cleanly close temporary AudioContext after decay
    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 2400);

    return ctx.state === 'running';
  } catch {
    return false;
  }
}
