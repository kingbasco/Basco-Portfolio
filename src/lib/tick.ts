/* A tiny synthesized "detent" click, like the notches of an analog tuning knob.
   Browsers only allow sound after the visitor has clicked or pressed a key, so the
   audio context is created lazily on the first gesture. The choice is remembered. */

const KEY = "tick-sound";
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastAt = 0;
let enabled = true;
const listeners = new Set<(on: boolean) => void>();

try {
  enabled = localStorage.getItem(KEY) !== "off";
} catch {
  /* storage unavailable: keep default */
}

function unlock() {
  if (!enabled) return;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      const len = Math.floor(ctx.sampleRate * 0.04);
      noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume();
  } catch {
    /* audio not supported */
  }
}

if (typeof window !== "undefined") {
  for (const ev of ["pointerdown", "keydown", "touchstart"]) window.addEventListener(ev, unlock, { passive: true });
}

export const soundOn = () => enabled;

export function setSound(on: boolean) {
  enabled = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    /* ignore */
  }
  if (on) unlock();
  listeners.forEach((fn) => fn(on));
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Play one notch. `major` is the heavier detent used where a timeline entry sits. */
export function tick(major = false) {
  if (!enabled || !ctx || !noise || ctx.state !== "running") return;
  const t = ctx.currentTime;
  if (t - lastAt < 0.026) return; // fast scrolling: keep it a purr, not a buzz
  lastAt = t;

  // the metallic click: a short noise burst through a resonant band-pass
  const src = ctx.createBufferSource();
  src.buffer = noise;
  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = (major ? 1900 : 3000) + Math.random() * 500;
  bp.Q.value = major ? 6 : 9;
  const g = ctx.createGain();
  const peak = major ? 0.22 : 0.12;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (major ? 0.06 : 0.03));
  src.connect(bp).connect(g).connect(ctx.destination);
  src.start(t);
  src.stop(t + 0.07);

  // the body of the knob: a soft low thunk
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(major ? 150 : 220, t);
  osc.frequency.exponentialRampToValueAtTime(major ? 70 : 120, t + 0.05);
  const og = ctx.createGain();
  og.gain.setValueAtTime(0.0001, t);
  og.gain.exponentialRampToValueAtTime(major ? 0.12 : 0.05, t + 0.003);
  og.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  osc.connect(og).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.08);
}
