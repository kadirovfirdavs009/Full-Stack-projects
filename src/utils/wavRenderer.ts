import { MUSIC_TRACKS, REMIX_PRESETS } from './musicEngine';

/** Encodes an AudioBuffer into a standard 16-bit PCM WAV Blob. */
function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const out = new ArrayBuffer(44 + dataSize);
  const view = new DataView(out);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels: Float32Array[] = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([out], { type: 'audio/wav' });
}

/**
 * Renders one of ITGuide's original melodic electronic remix tracks into
 * a downloadable stereo WAV audio Blob using OfflineAudioContext.
 */
export async function renderLibraryTrackToWav(trackId: string, bars = 8): Promise<Blob> {
  const track = MUSIC_TRACKS.find((t) => t.id === trackId) ?? MUSIC_TRACKS[0];
  const preset = REMIX_PRESETS[track.id] ?? REMIX_PRESETS['midnight-horizon'];

  const sampleRate = 22050;
  const beatSec = 60 / track.bpm;
  const barSec = beatSec * 4;
  const durationSec = bars * barSec + 1.2;
  const totalFrames = Math.ceil(durationSec * sampleRate);

  const offline = new OfflineAudioContext(2, totalFrames, sampleRate);

  const filter = offline.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = preset.padFilterHz;
  filter.Q.value = 0.65;

  const master = offline.createGain();
  master.gain.value = 0.7;

  const echoDelay = offline.createDelay(1.0);
  echoDelay.delayTime.value = 0.33;
  const echoFeedback = offline.createGain();
  echoFeedback.gain.value = 0.36;
  const echoFilter = offline.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.value = 1500;

  echoDelay.connect(echoFilter);
  echoFilter.connect(echoFeedback);
  echoFeedback.connect(echoDelay);
  echoFilter.connect(master);

  filter.connect(master);
  master.connect(offline.destination);

  // Noise buffer for electronic hats & claps
  const noiseBuf = offline.createBuffer(1, Math.floor(sampleRate * 0.2), sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  for (let bar = 0; bar < bars; bar++) {
    const start = bar * barSec;
    const chord = preset.chords[bar % preset.chords.length];

    // Supersaw pads
    chord.forEach((freq) => {
      [-9, 9].forEach((det) => {
        const osc = offline.createOscillator();
        const g = offline.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, start);
        osc.detune.setValueAtTime(det, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.exponentialRampToValueAtTime(0.025, start + barSec * 0.18);
        g.gain.exponentialRampToValueAtTime(0.0001, start + barSec * 1.02);
        osc.connect(g);
        g.connect(filter);
        osc.start(start);
        osc.stop(start + barSec * 1.05);
      });
    });

    // Sub bass
    [0, beatSec * 2].forEach((off) => {
      const t = start + off;
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(chord[0] / 2, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.14, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + beatSec * 1.9);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + beatSec * 1.95);
    });

    // Kick
    preset.kickPattern.forEach((b, idx) => {
      const t = start + b * beatSec;
      const osc = offline.createOscillator();
      const g = offline.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(idx === 0 ? 0.16 : 0.13, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      osc.connect(g);
      g.connect(filter);
      osc.start(t);
      osc.stop(t + 0.25);
    });

    // Offbeat hats
    if (preset.hatOffbeat) {
      for (let b = 0; b < 4; b++) {
        const t = start + b * beatSec + beatSec * 0.5;
        const src = offline.createBufferSource();
        src.buffer = noiseBuf;
        const hp = offline.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6500;
        const g = offline.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.032, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
        src.connect(hp);
        hp.connect(g);
        g.connect(master);
        src.start(t);
        src.stop(t + 0.08);
      }
    }

    // Clap on 2 and 4
    if (preset.clapOnTwoFour) {
      [beatSec, beatSec * 3].forEach((off) => {
        const t = start + off;
        const src = offline.createBufferSource();
        src.buffer = noiseBuf;
        const hp = offline.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 1800;
        const g = offline.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.04, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
        src.connect(hp);
        hp.connect(g);
        g.connect(master);
        src.start(t);
        src.stop(t + 0.13);
      });
    }

    // Melodic echoed lead
    preset.melody.forEach((deg, step) => {
      if (deg === null) return;
      const t = start + step * (beatSec * 0.5);
      const freq = chord[deg % chord.length] * 2;
      const osc = offline.createOscillator();
      const osc2 = offline.createOscillator();
      const osc2g = offline.createGain();
      const g = offline.createGain();
      osc.type = 'triangle';
      osc2.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc2.frequency.setValueAtTime(freq, t);
      osc2.detune.setValueAtTime(8, t);
      osc2g.gain.value = 0.28;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(preset.leadPeak, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + beatSec * 0.72);
      osc.connect(g);
      osc2.connect(osc2g);
      osc2g.connect(g);
      g.connect(filter);
      g.connect(echoDelay);
      osc.start(t);
      osc2.start(t);
      osc.stop(t + beatSec * 0.76);
      osc2.stop(t + beatSec * 0.76);
    });
  }

  const rendered = await offline.startRendering();
  return audioBufferToWavBlob(rendered);
}
