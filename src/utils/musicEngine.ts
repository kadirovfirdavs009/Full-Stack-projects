import type { MusicTrack } from '../types/app';
import { getAudioTrackBlob } from './musicLibraryDb';

/**
 * All-remix playlist of original royalty-free atmospheric melodic electronic
 * tracks synthesized live via the Web Audio API (no copyrighted audio files).
 */
export const MUSIC_TRACKS: MusicTrack[] = [
  { id: 'shadow-phonk', name: 'Shadow Drift (Phonk)', mood: 'Deep 808 · drift cowbell', bpm: 132, category: 'phonk' },
  { id: 'night-sprint-phonk', name: 'Night Sprint (Phonk)', mood: 'Fast kick · razor bass', bpm: 138, category: 'phonk' },
  { id: 'code-warrior', name: 'Code Warrior (Phonk)', mood: 'Dark phonk · focus bounce', bpm: 128, category: 'phonk' },
  { id: 'midnight-focus', name: 'Midnight Focus (Phonk)', mood: 'Hypnotic phonk · deep sub', bpm: 122, category: 'phonk' },
  { id: 'iron-discipline', name: 'Iron Discipline', mood: 'Motivational anthem · synth rise', bpm: 124, category: 'motivational' },
  { id: 'unstoppable', name: 'Unstoppable Rise', mood: 'Cinematic drive · heavy drop', bpm: 118, category: 'motivational' },
  { id: 'midnight-horizon', name: 'Midnight Horizon (Remix)', mood: 'Soaring lead · 4/4 drop', bpm: 102, category: 'remix' },
  { id: 'neon-skyline', name: 'Neon Skyline (Remix)', mood: 'Driving synth · night pulse', bpm: 108, category: 'remix' },
  { id: 'shadow-echo', name: 'Shadow Echo (Remix)', mood: 'Emotional keys · deep bass', bpm: 98, category: 'remix' },
  { id: 'alone-in-code', name: 'Alone in Code (Remix)', mood: 'Wide pads · melodic lift', bpm: 100, category: 'remix' },
  { id: 'phantom-pulse', name: 'Phantom Pulse (Remix)', mood: 'Crisp beat · echoed lead', bpm: 112, category: 'remix' },
  { id: 'ignite-the-forge', name: 'Ignite the Forge (Remix)', mood: 'Anthemic drop · discipline', bpm: 116, category: 'remix' },
  { id: 'starlight-drift', name: 'Starlight Drift (Remix)', mood: 'Dreamy arp · soft kick', bpm: 94, category: 'remix' },
  { id: 'darkside-run', name: 'Darkside Run (Remix)', mood: 'Heavy sub · electric groove', bpm: 106, category: 'remix' },
];

export interface RemixPreset {
  chords: number[][];
  melody: (number | null)[];
  arp?: number[];
  kickPattern: number[]; // beat offsets in 0..3.5
  hatOffbeat: boolean;
  clapOnTwoFour: boolean;
  leadPeak: number;
  padFilterHz: number;
}

export const REMIX_PRESETS: Record<string, RemixPreset> = {
  // F#m - D - A - E
  'midnight-horizon': {
    chords: [
      [185.0, 220.0, 277.18, 369.99],
      [146.83, 185.0, 220.0, 293.66],
      [110.0, 164.81, 220.0, 277.18],
      [164.81, 207.65, 246.94, 329.63],
    ],
    melody: [3, 2, 1, 2, 3, null, 2, 0],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.08,
    padFilterHz: 1950,
  },
  // Cm - Ab - Eb - Bb
  'neon-skyline': {
    chords: [
      [130.81, 155.56, 196.0, 261.63],
      [103.83, 130.81, 155.56, 207.65],
      [155.56, 196.0, 233.08, 311.13],
      [116.54, 146.83, 174.61, 233.08],
    ],
    melody: [0, 2, 3, 2, 1, 2, 3, 1],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.075,
    padFilterHz: 2100,
  },
  // Am - F - C - G
  'shadow-echo': {
    chords: [
      [110.0, 130.81, 164.81, 220.0],
      [174.61, 220.0, 261.63, 349.23],
      [130.81, 164.81, 196.0, 261.63],
      [98.0, 123.47, 146.83, 196.0],
    ],
    melody: [2, null, 3, 2, 1, 0, 2, null],
    arp: [0, 2, 1, 3],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: false,
    leadPeak: 0.078,
    padFilterHz: 1750,
  },
  // Em - C - G - D
  'alone-in-code': {
    chords: [
      [164.81, 196.0, 246.94, 329.63],
      [130.81, 164.81, 196.0, 261.63],
      [98.0, 123.47, 146.83, 196.0],
      [146.83, 185.0, 220.0, 293.66],
    ],
    melody: [3, 3, 2, null, 1, 2, 3, 2],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.082,
    padFilterHz: 2050,
  },
  // Dm - Bb - F - C
  'phantom-pulse': {
    chords: [
      [146.83, 174.61, 220.0, 293.66],
      [116.54, 146.83, 174.61, 233.08],
      [174.61, 220.0, 261.63, 349.23],
      [130.81, 164.81, 196.0, 261.63],
    ],
    melody: [2, 3, 2, 0, 1, 3, 2, 1],
    arp: [0, 1, 2, 3, 2, 1],
    kickPattern: [0, 0.75, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.074,
    padFilterHz: 2250,
  },
  // Gm - Eb - Bb - F
  'ignite-the-forge': {
    chords: [
      [98.0, 146.83, 174.61, 233.08],
      [155.56, 196.0, 233.08, 311.13],
      [116.54, 146.83, 174.61, 233.08],
      [174.61, 220.0, 261.63, 349.23],
    ],
    melody: [0, 2, 3, null, 3, 2, 3, 1],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.088,
    padFilterHz: 2350,
  },
  // Bm - G - D - A
  'starlight-drift': {
    chords: [
      [123.47, 146.83, 185.0, 246.94],
      [98.0, 123.47, 146.83, 196.0],
      [146.83, 185.0, 220.0, 293.66],
      [110.0, 138.59, 164.81, 220.0],
    ],
    melody: [3, null, 2, 1, 2, null, 3, 2],
    arp: [0, 2, 3, 2, 1, 2, 3, 1],
    kickPattern: [0, 2],
    hatOffbeat: true,
    clapOnTwoFour: false,
    leadPeak: 0.07,
    padFilterHz: 1650,
  },
  // C#m - A - E - B
  'darkside-run': {
    chords: [
      [138.59, 164.81, 207.65, 277.18],
      [110.0, 138.59, 164.81, 220.0],
      [164.81, 207.65, 246.94, 329.63],
      [123.47, 155.56, 185.0, 246.94],
    ],
    melody: [0, 3, 2, 1, 0, 2, 3, null],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.082,
    padFilterHz: 2000,
  },
  // Phonk & Motivational presets (Fm, Cm, Dm, Ebm, Am, Gm)
  'shadow-phonk': {
    chords: [
      [87.31, 130.81, 155.56, 207.65],
      [77.78, 116.54, 155.56, 185.0],
      [65.41, 98.0, 130.81, 155.56],
      [73.42, 110.0, 146.83, 174.61],
    ],
    melody: [2, 2, 3, 2, 0, 2, 3, 1],
    arp: [0, 3, 2, 1, 0, 2, 3, 2],
    kickPattern: [0, 1.5, 2, 3.25],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.095,
    padFilterHz: 2400,
  },
  'night-sprint-phonk': {
    chords: [
      [98.0, 146.83, 174.61, 233.08],
      [87.31, 130.81, 155.56, 207.65],
      [77.78, 116.54, 155.56, 196.0],
      [92.5, 138.59, 164.81, 220.0],
    ],
    melody: [3, 2, 3, 0, 2, 3, 2, 1],
    arp: [3, 2, 0, 2, 3, 1],
    kickPattern: [0, 0.75, 1.5, 2.5, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.098,
    padFilterHz: 2550,
  },
  'code-warrior': {
    chords: [
      [110.0, 164.81, 196.0, 261.63],
      [92.5, 138.59, 164.81, 220.0],
      [82.41, 123.47, 164.81, 196.0],
      [98.0, 146.83, 174.61, 233.08],
    ],
    melody: [0, 3, 2, 3, 0, 2, 1, 2],
    kickPattern: [0, 1, 2.25, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.09,
    padFilterHz: 2250,
  },
  'midnight-focus': {
    chords: [
      [123.47, 146.83, 185.0, 220.0],
      [110.0, 130.81, 164.81, 196.0],
      [98.0, 123.47, 146.83, 185.0],
      [92.5, 110.0, 138.59, 164.81],
    ],
    melody: [2, null, 3, 2, 1, 0, 2, 1],
    arp: [0, 2, 1, 3, 2, 1],
    kickPattern: [0, 1.5, 2.5],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.08,
    padFilterHz: 1850,
  },
  'iron-discipline': {
    chords: [
      [130.81, 155.56, 196.0, 261.63],
      [103.83, 130.81, 155.56, 207.65],
      [155.56, 196.0, 233.08, 311.13],
      [116.54, 146.83, 174.61, 233.08],
    ],
    melody: [0, 2, 3, 3, 2, 3, 1, 2],
    arp: [0, 1, 2, 3, 2, 3],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.092,
    padFilterHz: 2450,
  },
  unstoppable: {
    chords: [
      [146.83, 174.61, 220.0, 293.66],
      [116.54, 146.83, 174.61, 233.08],
      [130.81, 164.81, 196.0, 261.63],
      [110.0, 138.59, 164.81, 220.0],
    ],
    melody: [3, 2, 1, 2, 3, 3, 2, 3],
    kickPattern: [0, 1, 2, 3],
    hatOffbeat: true,
    clapOnTwoFour: true,
    leadPeak: 0.09,
    padFilterHz: 2350,
  },
};

const BARS_PER_TRACK = 16;

type TrackChangeListener = (trackId: string) => void;
type PlayStateListener = (playing: boolean, waitingForGesture: boolean) => void;

class RemixMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private echoDelay: DelayNode | null = null;
  private echoFeedback: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private activeObjectUrl: string | null = null;
  private customTrackIds: string[] = [];
  private usingBlobPlayback = false;
  private stepTimer: number | null = null;
  private playing = false;
  private trackId = 'midnight-horizon';
  private volume = 0.35;
  private muted = false;
  private loopMode: 'endless' | 'single' = 'endless';
  private shuffle = false;
  private stepIndex = 0;
  private barsPlayedOnCurrentTrack = 0;
  private trackChangeListeners = new Set<TrackChangeListener>();
  private playStateListeners = new Set<PlayStateListener>();
  private waitingForGesture = false;

  setCustomTrackIds(ids: string[]) {
    this.customTrackIds = ids;
  }

  private getAllTrackIds(): string[] {
    const builtIn = MUSIC_TRACKS.map((t) => t.id);
    const extras = this.customTrackIds.filter((id) => !builtIn.includes(id));
    return [...builtIn, ...extras];
  }

  private ensureAudioEl(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      this.audioEl = new Audio();
      this.audioEl.preload = 'auto';
      this.audioEl.volume = this.muted ? 0 : this.volume;
      this.audioEl.muted = this.muted;
      this.audioEl.addEventListener('ended', () => {
        if (!this.playing) return;
        if (this.loopMode === 'single') {
          this.audioEl!.currentTime = 0;
          void this.audioEl!.play().catch(() => {});
        } else {
          this.nextTrack();
        }
      });
    }
    return this.audioEl;
  }

  private stopBlobPlayback() {
    this.usingBlobPlayback = false;
    if (this.audioEl) {
      this.audioEl.pause();
    }
    if (this.activeObjectUrl) {
      URL.revokeObjectURL(this.activeObjectUrl);
      this.activeObjectUrl = null;
    }
  }

  onTrackChange(listener: TrackChangeListener): () => void {
    this.trackChangeListeners.add(listener);
    return () => this.trackChangeListeners.delete(listener);
  }

  onPlayStateChange(listener: PlayStateListener): () => void {
    this.playStateListeners.add(listener);
    return () => this.playStateListeners.delete(listener);
  }

  private emitTrackChange(trackId: string) {
    this.trackChangeListeners.forEach((fn) => fn(trackId));
  }

  private emitPlayState() {
    this.playStateListeners.forEach((fn) => fn(this.playing, this.waitingForGesture));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1950;
      this.filter.Q.value = 0.65;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.46;

      this.echoDelay = this.ctx.createDelay(1.0);
      this.echoDelay.delayTime.value = 0.33;
      this.echoFeedback = this.ctx.createGain();
      this.echoFeedback.gain.value = 0.38;
      const echoFilter = this.ctx.createBiquadFilter();
      echoFilter.type = 'lowpass';
      echoFilter.frequency.value = 1500;

      this.echoDelay.connect(echoFilter);
      echoFilter.connect(this.echoFeedback);
      this.echoFeedback.connect(this.echoDelay);
      echoFilter.connect(this.masterGain);

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, Math.floor(sr * 0.25), sr);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  private playPadChord(freqs: number[], durationSec: number) {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;
    const now = ctx.currentTime;

    freqs.forEach((freq) => {
      [-9, 9].forEach((det) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime(det, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.024, now + durationSec * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec * 1.04);

        osc.connect(gain);
        gain.connect(target);
        osc.start(now);
        osc.stop(now + durationSec * 1.08);
      });
    });
  }

  private playSubBass(freq: number, delaySec: number, durationSec: number) {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq / 2, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.14, start + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(target);
    osc.start(start);
    osc.stop(start + durationSec + 0.05);
  }

  private playKick(delaySec: number, punch = 0.15) {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, start);
    osc.frequency.exponentialRampToValueAtTime(42, start + 0.12);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(punch, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.22);

    osc.connect(gain);
    gain.connect(target);
    osc.start(start);
    osc.stop(start + 0.25);
  }

  private playNoisePerc(delaySec: number, highpassHz: number, dur: number, peak: number) {
    const ctx = this.ctx;
    const target = this.masterGain;
    if (!ctx || !target || !this.noiseBuffer) return;
    const start = ctx.currentTime + delaySec;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = highpassHz;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(target);
    src.start(start);
    src.stop(start + dur + 0.02);
  }

  private playRemixLead(freq: number, delaySec: number, durationSec: number, peak: number) {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    osc2.frequency.setValueAtTime(freq, start);
    osc2.detune.setValueAtTime(8, start);

    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.3;

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(target);
    if (this.echoDelay) gain.connect(this.echoDelay);

    osc.start(start);
    osc2.start(start);
    osc.stop(start + durationSec + 0.04);
    osc2.stop(start + durationSec + 0.04);
  }

  private playPluck(freq: number, delaySec: number, durationSec: number, peak = 0.04) {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

    osc.connect(gain);
    gain.connect(target);
    if (this.echoDelay) gain.connect(this.echoDelay);
    osc.start(start);
    osc.stop(start + durationSec + 0.04);
  }

  private pickNextTrackId(direction: 1 | -1 = 1): string {
    const allIds = this.getAllTrackIds();
    const currentIndex = Math.max(0, allIds.indexOf(this.trackId));
    if (this.shuffle && allIds.length > 1) {
      let nextIdx = currentIndex;
      while (nextIdx === currentIndex) {
        nextIdx = Math.floor(Math.random() * allIds.length);
      }
      return allIds[nextIdx];
    }
    const nextIdx = (currentIndex + direction + allIds.length) % allIds.length;
    return allIds[nextIdx];
  }

  private scheduleBar() {
    if (!this.playing || this.usingBlobPlayback) return;

    if (this.loopMode === 'endless' && this.barsPlayedOnCurrentTrack >= BARS_PER_TRACK) {
      const nextId = this.pickNextTrackId(1);
      void this.playTrackInternal(nextId);
      return;
    }

    const track = MUSIC_TRACKS.find((t) => t.id === this.trackId) ?? MUSIC_TRACKS[0];
    const preset = REMIX_PRESETS[track.id] ?? REMIX_PRESETS['midnight-horizon'];
    const beatSec = 60 / track.bpm;
    const barSec = beatSec * 4;
    const chord = preset.chords[this.stepIndex % preset.chords.length];

    if (this.filter && this.ctx) {
      this.filter.frequency.setTargetAtTime(preset.padFilterHz, this.ctx.currentTime, 0.2);
    }

    this.playPadChord(chord, barSec);
    this.playSubBass(chord[0], 0, beatSec * 1.9);
    this.playSubBass(chord[0], beatSec * 2, beatSec * 1.9);

    preset.kickPattern.forEach((beat, idx) => {
      this.playKick(beat * beatSec, idx === 0 ? 0.16 : 0.13);
    });

    if (preset.hatOffbeat) {
      for (let b = 0; b < 4; b++) {
        this.playNoisePerc(b * beatSec + beatSec * 0.5, 6800, 0.06, 0.032);
      }
    }
    if (preset.clapOnTwoFour) {
      this.playNoisePerc(beatSec, 1800, 0.11, 0.042);
      this.playNoisePerc(beatSec * 3, 1800, 0.11, 0.042);
    }

    preset.melody.forEach((deg, step) => {
      if (deg === null) return;
      const freq = chord[deg % chord.length] * 2;
      this.playRemixLead(freq, step * (beatSec * 0.5), beatSec * 0.72, preset.leadPeak);
    });

    if (preset.arp) {
      preset.arp.forEach((deg, i) => {
        const freq = chord[deg % chord.length] * 2;
        this.playPluck(freq, (i / preset.arp!.length) * barSec, beatSec * 0.6, 0.036);
      });
    }

    this.stepIndex += 1;
    this.barsPlayedOnCurrentTrack += 1;
    this.stepTimer = window.setTimeout(() => this.scheduleBar(), barSec * 970);
  }

  private async playTrackInternal(id: string): Promise<boolean> {
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    this.stopBlobPlayback();

    const allIds = this.getAllTrackIds();
    const valid = allIds.includes(id) ? id : MUSIC_TRACKS[0].id;
    this.trackId = valid;
    this.stepIndex = 0;
    this.barsPlayedOnCurrentTrack = 0;
    this.emitTrackChange(valid);

    // Prefer downloaded/local blob in IndexedDB if available!
    let blob: Blob | null = null;
    try {
      blob = await getAudioTrackBlob(valid);
    } catch {
      blob = null;
    }

    if (blob) {
      const audio = this.ensureAudioEl();
      if (!audio) return false;
      this.activeObjectUrl = URL.createObjectURL(blob);
      audio.src = this.activeObjectUrl;
      audio.volume = this.muted ? 0 : this.volume;
      audio.muted = this.muted;
      this.usingBlobPlayback = true;
      try {
        await audio.play();
        this.waitingForGesture = false;
        this.playing = true;
        this.emitPlayState();
        return true;
      } catch {
        this.waitingForGesture = true;
        this.playing = false;
        this.emitPlayState();
        return false;
      }
    }

    // Fallback: live procedural remix synth playback
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
    } catch {
      // Browser blocked autoplay until user gesture
    }

    if (ctx.state !== 'running') {
      this.waitingForGesture = true;
      this.playing = false;
      this.emitPlayState();
      return false;
    }

    this.waitingForGesture = false;
    this.playing = true;
    this.emitPlayState();
    this.scheduleBar();
    return true;
  }

  async start(trackId?: string): Promise<boolean> {
    const targetId = trackId ?? this.trackId;
    if (this.playing && !trackId) {
      this.emitPlayState();
      return true;
    }
    return this.playTrackInternal(targetId);
  }

  stop() {
    this.playing = false;
    this.waitingForGesture = false;
    if (this.stepTimer !== null) {
      window.clearTimeout(this.stepTimer);
      this.stepTimer = null;
    }
    this.stopBlobPlayback();
    this.emitPlayState();
  }

  setTrack(trackId: string) {
    const allIds = this.getAllTrackIds();
    const valid = allIds.includes(trackId) ? trackId : MUSIC_TRACKS[0].id;
    this.trackId = valid;
    this.stepIndex = 0;
    this.barsPlayedOnCurrentTrack = 0;
    this.emitTrackChange(valid);
    if (this.playing) {
      void this.playTrackInternal(valid);
    }
  }

  nextTrack(): string {
    const next = this.pickNextTrackId(1);
    this.setTrack(next);
    return next;
  }

  prevTrack(): string {
    const prev = this.pickNextTrackId(-1);
    this.setTrack(prev);
    return prev;
  }

  setLoopMode(mode: 'endless' | 'single') {
    this.loopMode = mode;
  }

  setShuffle(shuffle: boolean) {
    this.shuffle = shuffle;
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.46, this.ctx.currentTime, 0.08);
    }
    if (this.audioEl && !this.muted) {
      this.audioEl.volume = this.volume;
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      const target = muted ? 0 : this.volume * 0.46;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    if (this.audioEl) {
      this.audioEl.muted = muted;
      this.audioEl.volume = muted ? 0 : this.volume;
    }
  }
}

export const musicEngine = new RemixMusicEngine();
