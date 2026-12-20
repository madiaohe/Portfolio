/**
 * Studio-grade micro-mechanical detent synthesizer using Web Audio API.
 * Models the tactile acoustic signature of a precision Braun / Leica / Swiss
 * rotary or linear optical vernier:
 *   - 'minor': crisp 8ms fine-tick micro-impulse
 *   - 'major': slightly deeper 14ms station detent lock
 *
 * Scoped strictly to the three optical-instrument pages (Home, About, Writing).
 * Lazily unlocks on real user gestures and stays silent during passive renders.
 */

export type DialTickKind = 'minor' | 'major';

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let lastPlayMs = 0;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureContext(): AudioContext | null {
  if (audioCtx) return audioCtx;
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    audioCtx = new Ctor();
    // Pre-generate a short 24ms white-noise burst once for crisp detent transients.
    const length = Math.max(1, Math.floor(audioCtx.sampleRate * 0.024));
    const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buffer;
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Call inside user-initiated input handlers (pointerdown, touchstart, keydown, wheel)
 * on optical dial pages so Web Audio unlocks with zero latency.
 */
export function unlockDialAudio(): void {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Plays a restrained, physical-sounding mechanical detent click.
 * Automatically rate-limited so rapid flicks produce a silky clockwork cascade.
 */
export function playDialTick(kind: DialTickKind = 'minor'): void {
  if (
    typeof document !== 'undefined' &&
    document.visibilityState === 'hidden'
  ) {
    return;
  }
  const ctx = ensureContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
    return;
  }
  if (ctx.state !== 'running') return;

  const nowMs = performance.now();
  const minGap = kind === 'major' ? 42 : 62;
  if (nowMs - lastPlayMs < minGap) return;
  lastPlayMs = nowMs;

  const t = ctx.currentTime;
  const jitter = 0.96 + Math.random() * 0.08; // subtle organic clockwork variance
  const isMajor = kind === 'major';

  // 1. Crisp band-passed transient burst (metal spring meeting detent notch).
  if (noiseBuffer) {
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime((isMajor ? 2350 : 3400) * jitter, t);
    filter.Q.setValueAtTime(isMajor ? 3.2 : 4.4, t);

    const nGain = ctx.createGain();
    const peak = isMajor ? 0.052 : 0.026;
    const decay = isMajor ? 0.009 : 0.0055;
    nGain.gain.setValueAtTime(0.0001, t);
    nGain.gain.linearRampToValueAtTime(peak, t + 0.0007);
    nGain.gain.exponentialRampToValueAtTime(0.0001, t + decay);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);

    noise.start(t);
    noise.stop(t + decay + 0.003);
  }

  // 2. Subtle machined body resonance (warm weight without electronic beeping).
  const osc = ctx.createOscillator();
  osc.type = isMajor ? 'sine' : 'triangle';
  const startFreq = (isMajor ? 820 : 1220) * jitter;
  const endFreq = (isMajor ? 240 : 460) * jitter;
  const bodyDur = isMajor ? 0.013 : 0.0075;

  osc.frequency.setValueAtTime(startFreq, t);
  osc.frequency.exponentialRampToValueAtTime(endFreq, t + bodyDur);

  const oGain = ctx.createGain();
  const bodyPeak = isMajor ? 0.032 : 0.012;
  oGain.gain.setValueAtTime(0.0001, t);
  oGain.gain.linearRampToValueAtTime(bodyPeak, t + 0.0006);
  oGain.gain.exponentialRampToValueAtTime(0.0001, t + bodyDur);

  osc.connect(oGain);
  oGain.connect(ctx.destination);

  osc.start(t);
  osc.stop(t + bodyDur + 0.003);
}
