// Lightweight synthesized game sounds using Web Audio API (no external audio assets)

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.12,
  delay = 0,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCorrectSound(enabled: boolean, combo = 1) {
  if (!enabled) return;
  const step = Math.min(combo - 1, 6) * 35;
  playTone(523.25 + step, 0.12, 'triangle', 0.12, 0);
  playTone(659.25 + step, 0.18, 'triangle', 0.14, 0.07);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  playTone(240, 0.16, 'sawtooth', 0.07, 0);
  playTone(190, 0.22, 'sawtooth', 0.07, 0.09);
}

export function playLevelCompleteSound(enabled: boolean) {
  if (!enabled) return;
  playTone(523.25, 0.15, 'triangle', 0.13, 0);
  playTone(659.25, 0.15, 'triangle', 0.13, 0.1);
  playTone(783.99, 0.15, 'triangle', 0.13, 0.2);
  playTone(1046.5, 0.35, 'triangle', 0.15, 0.3);
}

export function playFlipSound(enabled: boolean) {
  if (!enabled) return;
  playTone(420, 0.06, 'sine', 0.06, 0);
}
