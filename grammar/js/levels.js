/* Grammar Quest: 8 levels × 20 stages, and the questions of each stage.
   Each topic gets: Learn (gap fill, the rule shown first) → Practice (gap + correct sentence) → Build (word order) [→ Master].
   Review stages (🎁 chests) mix earlier topics, a Challenge mixes everything, the Boss checkpoint ends the level.
   To open the next stage a student needs 80 % (4 of 5); the Checkpoint needs 85 % (17 of 20). Pure functions: tested by Node. */
import { TOPICS, WORLDS } from './topics.js';

export const STAGE_PASS = 0.8, BOSS_PASS = 0.85;
const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const topic = id => TOPICS.find(t => t.id === id);
export const levelTopics = lv => TOPICS.filter(t => t.lv === lv);

/* every item as {s, a, w, scene} or {right, wrongs} */
const ITEMS = {};
for (const t of TOPICS) ITEMS[t.id] = t.items().map(it => Array.isArray(it) ? { s: it[0], a: it[1], w: it.slice(2) } : it).map((it, i) => ({ ...it, id: `${t.id}.${i}` }));
export const itemsOf = id => ITEMS[id];
export const bankSize = lv => levelTopics(lv).reduce((n, t) => n + ITEMS[t.id].length * 3, 0);

const full = it => it.right || it.s.replace('___', it.a).replace(/ \([a-z ]+\)/, '');
const clean = s => s.replace(/[👇👉✅❌]/gu, '').replace(/\((here|there)\)/, '').replace(/\s+/g, ' ').trim();

/* ---------- the three question kinds ---------- */
export function gapQ(it, t) {
  if (it.right) return rightQ(it, t);
  const opts = sh([it.a, ...it.w]).map(l => ({ l, ok: l === it.a }));
  return { f: 'gap', pr: it.s.replace('___', '_____'), tr: 'Boşluğu doldur. · Fill the gap.', opts, scene: it.scene, cap: full(it), ctr: '', say: full(it), hear: full(it).replace(/[👇👉✅❌]/gu, ''), tip: [t.rule, t.ruleTr], sec: 15 };
}
export function rightQ(it, t) {
  const right = full(it);
  const wrongs = it.right ? it.wrongs : it.w.map(w => it.s.replace('___', w).replace(/ \([a-z ]+\)/, ''));
  const opts = sh([right, ...wrongs.slice(0, 2)]).map(l => ({ l, ok: l === right }));
  return { f: 'right', pr: 'Which sentence is correct?', tr: 'Hangi cümle doğru?', opts, long: true, scene: it.scene, cap: right, ctr: '', say: right, tip: [t.rule, t.ruleTr], sec: 20 };
}
export function orderQ(it, t) {
  const sentence = clean(full(it));
  const words = sentence.split(' ');
  if (words.length < 3 || words.length > 9 || sentence.includes('–')) return gapQ(it, t);
  let tiles = sh(words), guard = 0;
  while (tiles.join(' ') === sentence && guard++ < 10) tiles = sh(words);
  return { f: 'order', pr: 'Put the words in order.', tr: 'Kelimeleri doğru sıraya koy.', tiles, sp: [], join: ' ', word: sentence, scene: it.scene, cap: sentence, ctr: '', say: sentence, tip: [t.rule, t.ruleTr], sec: 30 };
}
const MAKERS = { gap: gapQ, right: rightQ, order: orderQ };

/* ---------- the 20 stages of a level ---------- */
const STAGE_T = {
  learn: ['Learn', 'Öğren', '📘'], practice: ['Practice', 'Alıştırma', '✏️'], build: ['Build', 'Cümle kur', '🧱'], master: ['Master', 'Ustalaş', '🎯'],
  review: ['Treasure review', 'Hazine tekrarı', '🎁'], challenge: ['Challenge', 'Meydan okuma', '⚔️'], boss: ['Checkpoint', 'Kontrol noktası', '👑']
};
export function stagesOf(lv) {
  const T = levelTopics(lv).map(t => t.id), out = [];
  const push = (type, topics, forms, n = 5) => out.push({ id: `${lv}-${out.length + 1}`, lv, n: out.length + 1, type, topics, forms, q: n, pass: type === 'boss' ? BOSS_PASS : STAGE_PASS, t: STAGE_T[type] });
  T.forEach((id, i) => {
    push('learn', [id], ['gap']);
    push('practice', [id], ['gap', 'right']);
    push('build', [id], ['order', 'gap']);
    if (T.length === 4) push('master', [id], ['right', 'order']);
    if (i === 1) push('review', T.slice(0, 2), ['gap', 'right', 'order']);
    if (i === 3) push('review', T.slice(0, 4), ['gap', 'right', 'order']);
    if (i === 4) push('review', T.slice(), ['gap', 'right', 'order']);
  });
  push('challenge', T.slice(), ['right', 'order'], 6);
  push('boss', T.slice(), ['gap', 'right', 'order'], 20);
  return out;
}
export const STAGES = {}; for (const w of WORLDS) STAGES[w.lv] = stagesOf(w.lv);
export const stage = id => { const [lv] = id.split('-'); return STAGES[lv].find(s => s.id === id); };

/* the questions of one stage: topics in turn, forms in turn, items not repeated */
export function buildStage(st) {
  const qs = [], used = new Set();
  for (let i = 0; i < st.q; i++) {
    const tid = st.topics[i % st.topics.length], t = topic(tid), form = st.forms[i % st.forms.length];
    const pool = sh(ITEMS[tid]);
    const it = pool.find(x => !used.has(x.id)) || pool[0];
    used.add(it.id);
    const q = MAKERS[form](it, t);
    qs.push({ ...q, r: st.id, skill: tid, k: it.id, lv: st.lv });
  }
  return sh(qs);
}

/* placement: 2 gap questions per level, easiest first; the level is the first one not answered perfectly */
export function buildPlacement() {
  const qs = [];
  for (const w of WORLDS) {
    const T = sh(levelTopics(w.lv)).slice(0, 2);
    for (const t of T) { const it = sh(ITEMS[t.id])[0]; qs.push({ ...gapQ(it, t), tip: null, r: 'place', skill: t.id, k: it.id, lv: w.lv, sec: 20 }); }
  }
  return qs;
}
export function placementLevel(qs) {
  for (const w of WORLDS) { const l = qs.filter(q => q.lv === w.lv); if (l.filter(q => q.ok).length < l.length) return w.lv; }
  return WORLDS.length;
}

/* ---------- progress ---------- */
export const starsFor = (pct, st) => pct >= (st.type === 'boss' ? 0.95 : 1) ? 3 : pct >= st.pass ? 2 : 0;
export function bestLevel(s) {
  let top = s.glevel || 1;
  for (const w of WORLDS) { const boss = STAGES[w.lv][19]; if ((s.gmap || {})[boss.id] >= 2) top = Math.max(top, w.lv + 1); }
  return Math.min(top, WORLDS.length);
}
export function unlocked(s, st) {
  const top = bestLevel(s), map = s.gmap || {};
  if (st.lv > top) return false;
  if (st.lv < (s.glevel || 1)) return true;
  if (st.n === 1) return true;
  return (map[`${st.lv}-${st.n - 1}`] || 0) >= 2;
}
export function currentStage(s) {
  for (const w of WORLDS) { if (w.lv < (s.glevel || 1)) continue; for (const st of STAGES[w.lv]) if (unlocked(s, st) && !((s.gmap || {})[st.id] >= 2)) return st; }
  return STAGES[WORLDS.length][19];
}
