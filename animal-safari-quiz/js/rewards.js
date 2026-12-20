/* XP, levels, the Safari Album (animal cards) and badges. */
import { A } from './data.js';
import { lvlKeys, dailyAnimal, sh } from './questions.js';
import { current, saveProfiles, today } from './store.js';

export const LEVELS = [
  ['Explorer', 'Kaşif'], ['Ranger', 'Korucu'], ['Tracker', 'İz sürücü'], ['Scout', 'Gözcü'],
  ['Safari guide', 'Safari rehberi'], ['Wildlife expert', 'Yaban hayatı uzmanı'], ['Animal master', 'Hayvan ustası'], ['Legend', 'Efsane']
];
/* XP needed to reach a level: 2 → 100, 3 → 300, 4 → 600, 5 → 1000 ... */
const need = l => 50 * l * (l - 1);
export function levelOf(xp) { let l = 1; while (xp >= need(l + 1)) l++; return l; }
export function levelInfo(xp) {
  const l = levelOf(xp), a = need(l), b = need(l + 1);
  return { l, title: LEVELS[Math.min(l - 1, LEVELS.length - 1)], pct: (xp - a) / (b - a), next: b };
}

/* consecutive days played, counting back from today */
export function dayStreak(days, now = new Date()) {
  let n = 0; const d = new Date(now);
  while (days.includes(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

const owned = p => Object.keys(p.cards).filter(k => p.cards[k].n > 0);
const golds = p => Object.keys(p.cards).filter(k => p.cards[k].gold);

export const BADGES = [
  { id: 'first',    ic: '👣', t: 'First steps',        tr: 'İlk adım',           d: 'Finish a game',                      test: p => p.games >= 1 },
  { id: 'streak5',  ic: '🔥', t: 'On fire',            tr: 'Alev alev',          d: '5 right answers in a row',           test: (p, c) => (c.stats.best || 0) >= 5 },
  { id: 'streak10', ic: '☄️', t: 'Unstoppable',        tr: 'Durdurulamaz',       d: '10 right answers in a row',          test: (p, c) => (c.stats.best || 0) >= 10 },
  { id: 'perfect',  ic: '💯', t: 'Perfect quiz',       tr: 'Kusursuz',           d: 'A quiz with no mistakes',            test: (p, c) => c.mode === 'quiz' && c.stats.total >= 10 && c.stats.right === c.stats.total },
  { id: 'cards10',  ic: '🃏', t: 'Collector',          tr: 'Koleksiyoncu',       d: '10 cards in your album',             test: p => owned(p).length >= 10 },
  { id: 'cards25',  ic: '📚', t: 'Big collector',      tr: 'Büyük koleksiyoncu', d: '25 cards in your album',             test: p => owned(p).length >= 25 },
  { id: 'album',    ic: '🏆', t: 'Album complete',     tr: 'Albüm tamam',        d: 'Every card of your class',           test: p => lvlKeys(+p.grade).every(k => p.cards[k] && p.cards[k].n > 0) },
  { id: 'gold3',    ic: '✨', t: 'Golden touch',       tr: 'Altın dokunuş',      d: '3 golden cards',                     test: p => golds(p).length >= 3 },
  { id: 'rush150',  ic: '🏃', t: 'Rush hero',          tr: 'Koşu kahramanı',     d: '150 points in Animal Rush',          test: p => (p.best.rush || 0) >= 150 },
  { id: 'memory3',  ic: '🧠', t: 'Memory master',      tr: 'Hafıza ustası',      d: '3 stars in Memory match',            test: (p, c) => c.mode === 'memory' && c.stats.stars === 3 },
  { id: 'team',     ic: '🪢', t: 'Team player',        tr: 'Takım oyuncusu',     d: 'Play Orange vs Blue',                test: (p, c) => c.mode === 'tug' },
  { id: 'daily',    ic: '📅', t: 'Animal of the day',  tr: 'Günün hayvanı',      d: 'Find the animal of the day',         test: p => !!p.daily },
  { id: 'days3',    ic: '🗓️', t: 'Three days in a row', tr: 'Üç gün üst üste',   d: 'Play 3 days in a row',               test: p => dayStreak(p.days) >= 3 },
  { id: 'level5',   ic: '🧭', t: 'Safari guide',       tr: 'Safari rehberi',     d: 'Reach level 5',                      test: p => levelOf(p.xp) >= 5 }
];

/* Give the current player what they earned in one game.
   right: animal keys answered correctly · fast: right within the timer · stats: mode details */
export function award({ xp = 0, right = [], fast = [], mode = 'quiz', stats = {} }) {
  const p = current(), d = today(), before = levelOf(p.xp);
  const newCards = [], newGold = [];
  for (const k of right) {
    if (!A[k]) continue;
    const c = p.cards[k] || (p.cards[k] = { n: 0, f: 0 });
    if (!c.n) newCards.push(k);
    c.n++;
  }
  for (const k of fast) {
    const c = p.cards[k];
    if (!c) continue;
    c.f = (c.f || 0) + 1;
    if (c.f >= 3 && !c.gold) { c.gold = true; newGold.push(k); }
  }
  let daily = false;
  const da = dailyAnimal(p.grade, d);
  if (p.daily !== d && right.includes(da)) { p.daily = d; xp += 50; daily = true; }
  if (!p.days.includes(d)) p.days = [...p.days, d].slice(-40);
  p.xp += Math.round(xp);
  p.games = (p.games || 0) + 1;
  if (stats.rush != null && stats.rush > (p.best.rush || 0)) p.best.rush = stats.rush;
  if (mode === 'memory' && stats.secs != null) {
    const key = 'memory' + p.grade;
    if (!p.best[key] || stats.secs < p.best[key]) p.best[key] = stats.secs;
  }
  const ctx = { mode, stats };
  const newBadges = BADGES.filter(b => !p.badges[b.id] && b.test(p, ctx));
  newBadges.forEach(b => { p.badges[b.id] = d; });
  saveProfiles();
  const after = levelOf(p.xp);
  return { xp: Math.round(xp), total: p.xp, levelUp: after > before ? levelInfo(p.xp) : null, newCards, newGold, newBadges, daily };
}

/* The mystery box: a random surprise */
export function openBox() {
  const p = current(), keys = lvlKeys(+p.grade);
  const missing = keys.filter(k => !p.cards[k] || !p.cards[k].n);
  const silver = keys.filter(k => p.cards[k] && p.cards[k].n && !p.cards[k].gold);
  const roll = Math.random();
  let r;
  if (missing.length && roll < 0.45) {
    const k = sh(missing)[0]; p.cards[k] = { n: 1, f: 0 }; r = { kind: 'card', k };
  } else if (silver.length && roll < 0.6) {
    const k = sh(silver)[0]; p.cards[k].gold = true; p.cards[k].f = Math.max(p.cards[k].f || 0, 3); r = { kind: 'gold', k };
  } else {
    const xp = [20, 30, 40, 50][Math.random() * 4 | 0]; p.xp += xp; r = { kind: 'xp', xp };
  }
  saveProfiles();
  return r;
}
