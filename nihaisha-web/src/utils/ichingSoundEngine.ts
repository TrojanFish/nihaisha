// Procedural Web Audio & Haptic Ritual Feedback Engine for the I-Ching Deduction & Divination Stage
// - Spatial stereo bronze coin tosses (hand-shake rustle -> staggered wood-desk impact -> spinning settle taps -> Qing bell bloom)
// - Mobile/touch tactile vibration choreography via navigator.vibrate
// Zero external dependencies; respects sound/haptic toggles and browser autoplay gestures.

const SOUND_PREF_KEY = 'nihaixia_iching_sound_enabled_v1';
const HAPTIC_PREF_KEY = 'nihaixia_iching_haptic_enabled_v1';

let sharedAudioCtx: AudioContext | null = null;
let sharedNoiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function getImpactNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (sharedNoiseBuffer && sharedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return sharedNoiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially decaying white noise burst for sharp physical surface strike
    const env = Math.exp((-i / length) * 8.5);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  sharedNoiseBuffer = buffer;
  return buffer;
}

export function isIchingSoundEnabled(): boolean {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    if (raw === null) return true;
    return raw === '1';
  } catch {
    return true;
  }
}

export function setIchingSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function isIchingHapticEnabled(): boolean {
  try {
    const raw = localStorage.getItem(HAPTIC_PREF_KEY);
    if (raw === null) return true;
    return raw === '1';
  } catch {
    return true;
  }
}

export function setIchingHapticEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(HAPTIC_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function isHapticSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

function runVibrate(pattern: number | number[]): void {
  if (!isIchingHapticEnabled() || !isHapticSupported()) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore unsupported environments
  }
}

/** Creates an optional stereo panner routed to destination (graceful fallback on older browsers) */
function connectWithPan(ctx: AudioContext, node: AudioNode, pan: number): void {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), ctx.currentTime);
    node.connect(panner);
    panner.connect(ctx.destination);
  } else {
    node.connect(ctx.destination);
  }
}

/** Synthesizes one metallic ancient bronze coin strike with cast-brass inharmonic partials + click transient */
function scheduleSingleCoinClink(
  ctx: AudioContext,
  startTime: number,
  pitchShift: number,
  gainLevel: number,
  pan = 0,
  decayScale = 1
): void {
  const partials = [
    { freq: 1860 * pitchShift, gain: 0.36, decay: 0.28 * decayScale },
    { freq: 3210 * pitchShift, gain: 0.25, decay: 0.21 * decayScale },
    { freq: 4970 * pitchShift, gain: 0.17, decay: 0.14 * decayScale },
    { freq: 6690 * pitchShift, gain: 0.1, decay: 0.09 * decayScale },
  ];

  const master = ctx.createGain();
  master.gain.setValueAtTime(gainLevel, startTime);
  connectWithPan(ctx, master, pan);

  // Crisp metallic contact transient (band-pass filtered burst)
  const noise = ctx.createBufferSource();
  noise.buffer = getImpactNoiseBuffer(ctx);
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(4200 * pitchShift, startTime);
  bp.Q.setValueAtTime(3.2, startTime);
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.32, startTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.032);
  noise.connect(bp);
  bp.connect(noiseGain);
  noiseGain.connect(master);
  noise.start(startTime);

  for (const p of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, startTime);
    osc.frequency.exponentialRampToValueAtTime(p.freq * 0.994, startTime + p.decay);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(p.gain, startTime + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + p.decay);

    osc.connect(g);
    g.connect(master);
    osc.start(startTime);
    osc.stop(startTime + p.decay + 0.02);
  }
}

/** Resonant lacquer-wood casting desk impact thump */
function scheduleDeskTap(
  ctx: AudioContext,
  startTime: number,
  gainLevel: number,
  pan = 0
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(172, startTime);
  osc.frequency.exponentialRampToValueAtTime(58, startTime + 0.072);

  g.gain.setValueAtTime(0.0001, startTime);
  g.gain.linearRampToValueAtTime(gainLevel, startTime + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.088);

  osc.connect(g);
  connectWithPan(ctx, g, pan);
  osc.start(startTime);
  osc.stop(startTime + 0.095);
}

/** Resonant bronze Qing (磬) chime for moving Yao sublimation */
function scheduleBronzeChime(
  ctx: AudioContext,
  startTime: number,
  baseFreq: number,
  volume: number
): void {
  const harmonics = [
    { mult: 1, amp: 0.56, decay: 1.15 },
    { mult: 2.003, amp: 0.24, decay: 0.78 },
    { mult: 2.985, amp: 0.12, decay: 0.48 },
    { mult: 4.12, amp: 0.05, decay: 0.26 },
  ];

  for (const h of harmonics) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * h.mult, startTime);

    g.gain.setValueAtTime(0.0001, startTime);
    g.gain.linearRampToValueAtTime(volume * h.amp, startTime + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, startTime + h.decay);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + h.decay + 0.03);
  }
}

/**
 * Immersive 4-stage bronze coin toss audio + synced tactile haptic cadence:
 * 1) Airborne hand-shake clinks
 * 2) Spatial stereo 3-coin landing on lacquer casting desk
 * 3) Accelerating spin-settle micro-bounces
 * 4) Moving-Yao Qing bell resonance (when 老阳 ○ / 老阴 ×)
 */
export function playCoinTossSound(isMoving: boolean, isYang = true): void {
  // Tactile vibration choreography synced to airborne shake + 3-coin desk strikes
  if (isMoving) {
    runVibrate([10, 290, 18, 44, 15, 42, 14, 58, 26, 36, 18]);
  } else {
    runVibrate([8, 295, 16, 46, 13, 44, 11, 56, 7]);
  }

  if (!isIchingSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const t0 = ctx.currentTime + 0.01;

  // Stage 1: Hand-shake bronze coins rubbing in mid-air
  scheduleSingleCoinClink(ctx, t0, 1.06, 0.1, -0.15, 0.55);
  scheduleSingleCoinClink(ctx, t0 + 0.048, 0.95, 0.09, 0.18, 0.52);

  // Stage 2: Spatial stereo landing (left -> center -> right) aligned to CSS 3D impact
  const impactBase = t0 + 0.34;
  const coinLandings = [
    { offset: 0, pitch: 0.96, pan: -0.44, gain: 0.22, tap: 0.17 },
    { offset: 0.068, pitch: 1.07, pan: 0.0, gain: 0.2, tap: 0.15 },
    { offset: 0.132, pitch: 0.91, pan: 0.44, gain: 0.19, tap: 0.13 },
  ];

  for (const c of coinLandings) {
    scheduleDeskTap(ctx, impactBase + c.offset, c.tap, c.pan);
    scheduleSingleCoinClink(ctx, impactBase + c.offset, c.pitch, c.gain, c.pan, 1.0);
  }

  // Stage 3: Accelerating spinning-coin settle taps
  const settleTaps = [
    { offset: 0.215, pitch: 1.12, gain: 0.085, pan: -0.25 },
    { offset: 0.275, pitch: 1.04, gain: 0.06, pan: 0.28 },
    { offset: 0.322, pitch: 0.99, gain: 0.04, pan: 0.05 },
    { offset: 0.356, pitch: 1.09, gain: 0.025, pan: -0.08 },
  ];
  for (const s of settleTaps) {
    scheduleSingleCoinClink(ctx, impactBase + s.offset, s.pitch, s.gain, s.pan, 0.48);
  }

  // Stage 4: Resonant Qing chime if Moving Yao (老阳 D5 / 老阴 A4)
  if (isMoving) {
    scheduleBronzeChime(ctx, impactBase + 0.18, isYang ? 587.33 : 440.0, 0.19);
  }
}

/** Tactile sound + haptic pulse when toggling a Yao between static and moving */
export function playYaoToggleSound(nowMoving: boolean, isYang: boolean): void {
  runVibrate(nowMoving ? [18, 28, 22] : [11]);

  if (!isIchingSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const t0 = ctx.currentTime + 0.005;
  scheduleDeskTap(ctx, t0, 0.11, 0);
  if (nowMoving) {
    scheduleBronzeChime(ctx, t0 + 0.014, isYang ? 587.33 : 440.0, 0.17);
  } else {
    scheduleSingleCoinClink(ctx, t0 + 0.01, isYang ? 0.93 : 0.85, 0.085, 0, 0.65);
  }
}

/** Song-style pentatonic Guqin/Chime chord + ceremonial haptic cadence on hexagram completion */
export function playHexagramCompleteSound(): void {
  runVibrate([16, 42, 22, 42, 34]);

  if (!isIchingSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const t0 = ctx.currentTime + 0.02;
  // Pentatonic 宮商角徵 (D4 - E4 - A4 - D5)
  const notes = [293.66, 329.63, 440.0, 587.33];
  notes.forEach((freq, idx) => {
    scheduleBronzeChime(ctx, t0 + idx * 0.092, freq, 0.13);
  });
}
