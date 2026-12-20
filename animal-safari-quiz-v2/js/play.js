/* Animal Safari's real animal recordings (list and credits in sounds.js). */
import { settings } from '../../core/js/school.js';
import { say, hush, audioCtx } from '../../core/js/audio.js';
import { SOUND, BASE } from './sounds.js';

/* ---------- real animal recordings ----------
   playAnimal(key, fallbackText) plays the animal's real recording (see sounds.js) and resolves when it ends.
   With no recording, no internet or any error, it says fallbackText with the browser voice instead. */
const buffers = {};
async function load(k) {
  if (!buffers[k]) {
    buffers[k] = fetch(BASE + SOUND[k].src)
      .then(r => { if (!r.ok) throw new Error('sound ' + r.status); return r.arrayBuffer(); })
      .then(b => new Promise((ok, no) => audioCtx().decodeAudioData(b, ok, no)));
    buffers[k].catch(() => { delete buffers[k]; });
  }
  return buffers[k];
}
export const hasSound = k => !!SOUND[k];
export function preloadAnimal(k) { if (SOUND[k] && !settings.mute) load(k).catch(() => {}); }
export async function playAnimal(k, fallbackText) {
  if (settings.mute) return;
  const s = SOUND[k];
  const fallback = () => new Promise(done => { say(fallbackText); setTimeout(done, 900); });
  if (!s) return fallback();
  try {
    const buf = await Promise.race([load(k), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))]);
    const c = audioCtx(), src = c.createBufferSource(), g = c.createGain();
    const len = Math.min(s.len, Math.max(0.2, buf.duration - s.start));
    const vol = Math.min(6, 0.9 / Math.max(s.peak, 0.05));
    const t = c.currentTime + 0.02;
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + Math.max(0, len - 0.15));
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    src.buffer = buf; src.connect(g).connect(c.destination);
    hush();
    src.start(t, s.start, len);
    await new Promise(done => { src.onended = done; setTimeout(done, (len + 0.3) * 1000); });
  } catch (e) {
    return fallback();
  }
}
