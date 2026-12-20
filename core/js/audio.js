/* Spoken English (the browser's own voices) and small sound effects (made with Web Audio, no files).
   playClip() plays a decoded recording for a game pack (Animal Safari's real animal sounds). */
import { settings } from './school.js';

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
let voice = null, ctx = null;

function pickVoice() {
  try {
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en[-_]US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
  } catch (e) { voice = null; }
}
if (canSpeak) { try { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; } catch (e) {} }

export function say(text) {
  if (settings.mute || !text || !canSpeak) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; if (voice) u.voice = voice; u.rate = 0.85;
    speechSynthesis.speak(u);
  } catch (e) {}
}
export function hush() { try { speechSynthesis.cancel(); } catch (e) {} }

function play(freqs, type, vol, step, len = 0.28) {
  if (settings.mute) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime;
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + i * step;
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + len + 0.02);
    });
  } catch (e) {}
}

export const fx = {
  ok:   () => play([523, 659, 784], 'triangle', 0.25, 0.11),
  no:   () => play([220, 175], 'square', 0.08, 0.11),
  coin: () => play([988, 1319], 'square', 0.07, 0.07, 0.15),
  flip: () => play([620], 'sine', 0.12, 0.05, 0.12),
  pop:  () => play([440, 880], 'sine', 0.14, 0.06, 0.15),
  win:  () => play([523, 659, 784, 1047, 784, 1047], 'triangle', 0.22, 0.12),
  tick: () => play([1200], 'sine', 0.05, 0.05, 0.06)
};


export function audioCtx() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
