// Pure Web Audio API classical Chinese acoustic synthesizer
// Generates jade chime (玉磬), woodblock punctuation (拍板/木鱼), and gentle pentatonic guqin ambience (古琴轻韵)
// Zero external asset dependencies; gracefully no-ops if Web Audio API is unavailable.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

/** Synthesize a clear bronze/jade chime (开卷起磬 / 收卷清磬) */
export function playJadeChime(kind: 'open' | 'close' = 'open'): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const baseFreq = kind === 'open' ? 523.25 : 392.0; // C5 (宫) or G4 (徵)
    const partials = [
      { mult: 1, gain: 0.14, decay: 1.9 },
      { mult: 2.0, gain: 0.055, decay: 1.2 },
      { mult: 2.756, gain: 0.032, decay: 0.85 },
      { mult: 4.07, gain: 0.015, decay: 0.55 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * p.mult, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.gain, now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.05);
    });
  } catch {
    // Ignore audio errors silently
  }
}

/** Synthesize a crisp wooden clapper / woodblock beat (句读轻击拍板) */
export function playWoodblockBeat(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1140, now);
    osc2.frequency.exponentialRampToValueAtTime(640, now + 0.045);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(820, now);
    filter.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.11);
    osc2.stop(now + 0.11);
  } catch {
    // Ignore audio errors silently
  }
}

/** Synthesize a single warm pentatonic guqin string pluck (古琴散音轻弹) */
export function playGuqinPluck(freqHz: number, volume = 0.045): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqHz, now);
    // Subtle guqin left-hand slide (吟猱)
    osc.frequency.linearRampToValueAtTime(freqHz * 1.006, now + 0.25);
    osc.frequency.linearRampToValueAtTime(freqHz, now + 0.75);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freqHz * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 2.4);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + 2.7);
    overtone.stop(now + 2.7);
  } catch {
    // Ignore audio errors silently
  }
}

// D-major pentatonic low register (宫商角徵羽: D3, E3, F#3, A3, B3, D4, E4)
const GUQIN_PENTATONIC_HZ = [146.83, 164.81, 185.0, 220.0, 246.94, 293.66, 329.63];

export class AmbientGuqinController {
  private timer: number | null = null;
  private step = 0;

  start(): void {
    if (this.timer !== null || typeof window === 'undefined') return;
    const sequence = [0, 3, 4, 2, 3, 5, 4, 1, 3, 0];
    const tick = () => {
      const freq = GUQIN_PENTATONIC_HZ[sequence[this.step % sequence.length]];
      playGuqinPluck(freq, 0.036);
      this.step += 1;
    };
    tick();
    this.timer = window.setInterval(tick, 3100);
  }

  stop(): void {
    if (this.timer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }
}
