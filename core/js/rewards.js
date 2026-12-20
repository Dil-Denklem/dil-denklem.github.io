/* XP and levels (shared by all games), album cards (one album per game) and badges. */
import { current, save, today } from './school.js';
import { pack } from './pack.js';
import { sh } from './ui.js';

export const LEVELS = [
  ['Explorer', 'Kaşif'], ['Ranger', 'Korucu'], ['Tracker', 'İz sürücü'], ['Scout', 'Gözcü'],
  ['Guide', 'Rehber'], ['Expert', 'Uzman'], ['Master', 'Usta'], ['Legend', 'Efsane']
];
/* XP needed to reach a level: 2 → 100, 3 → 300, 4 → 600, 5 → 1000 ... */
const need = l => 50 * l * (l - 1);
export function levelOf(xp) { let l = 1; while (xp >= need(l + 1)) l++; return l; }
export function levelInfo(xp) {
  const l = levelOf(xp), a = need(l), b = need(l + 1);
  return { l, title: LEVELS[Math.min(l - 1, LEVELS.length - 1)], pct: (xp - a) / (b - a), next: b };
}
export function dayStreak(days, now = new Date()) {
  let n = 0; const d = new Date(now);
  while (days.includes(today(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export const cardsOf = (s, game) => s.cards[game] || (s.cards[game] = {});
const allCards = s => Object.values(s.cards).flatMap(c => Object.values(c));

export const BADGES = [
  { id: 'first',    ic: '👣', t: 'First steps',         tr: 'İlk adım',            d: 'Finish a game',                 test: s => s.games >= 1 },
  { id: 'streak5',  ic: '🔥', t: 'On fire',             tr: 'Alev alev',           d: '5 right answers in a row',      test: (s, c) => (c.stats.best || 0) >= 5 },
  { id: 'streak10', ic: '☄️', t: 'Unstoppable',         tr: 'Durdurulamaz',        d: '10 right answers in a row',     test: (s, c) => (c.stats.best || 0) >= 10 },
  { id: 'perfect',  ic: '💯', t: 'Perfect',             tr: 'Kusursuz',            d: 'A game with no mistakes',       test: (s, c) => c.stats.total >= 10 && c.stats.right === c.stats.total },
  { id: 'cards10',  ic: '🃏', t: 'Collector',           tr: 'Koleksiyoncu',        d: '10 album cards',                test: s => allCards(s).filter(x => x.n).length >= 10 },
  { id: 'cards40',  ic: '📚', t: 'Big collector',       tr: 'Büyük koleksiyoncu',  d: '40 album cards',                test: s => allCards(s).filter(x => x.n).length >= 40 },
  { id: 'gold3',    ic: '✨', t: 'Golden touch',        tr: 'Altın dokunuş',       d: '3 golden cards',                test: s => allCards(s).filter(x => x.gold).length >= 3 },
  { id: 'rush150',  ic: '🏃', t: 'Rush hero',           tr: 'Koşu kahramanı',      d: '150 points in a Rush game',     test: (s, c) => c.mode === 'rush' && (c.stats.rush || 0) >= 150 },
  { id: 'memory3',  ic: '🧠', t: 'Memory master',       tr: 'Hafıza ustası',       d: '3 stars in Memory match',       test: (s, c) => c.mode === 'memory' && c.stats.stars === 3 },
  { id: 'team',     ic: '🪢', t: 'Team player',         tr: 'Takım oyuncusu',      d: 'Play Orange vs Blue',           test: (s, c) => c.mode === 'tug' },
  { id: 'daily',    ic: '📅', t: 'Item of the day',     tr: 'Günün kelimesi',      d: 'Find the word of the day',      test: s => Object.keys(s.daily).length > 0 },
  { id: 'days3',    ic: '🗓️', t: 'Three days in a row', tr: 'Üç gün üst üste',     d: 'Play 3 days in a row',          test: s => dayStreak(s.days) >= 3 },
  { id: 'games3',   ic: '🎒', t: 'All-rounder',         tr: 'Çok yönlü',           d: 'Play 3 different games',        test: s => Object.keys(s.cards).filter(g => Object.keys(s.cards[g]).length).length + (s.glevel ? 1 : 0) >= 3 },
  { id: 'grammar',  ic: '📝', t: 'Grammar climber',     tr: 'Dilbilgisi tırmanıcısı', d: 'Pass a grammar level',       test: s => Object.keys(s.gpass || {}).length > 0 },
  { id: 'level5',   ic: '🧭', t: 'Guide',               tr: 'Rehber',              d: 'Reach level 5',                 test: s => levelOf(s.xp) >= 5 }
];

/* What the current student earned in one game.
   right: item keys answered right · fast: right within half the time · stats: mode details */
export function award({ xp = 0, right = [], fast = [], mode = 'quiz', stats = {} }) {
  const P = pack(), s = current(), d = today(), before = levelOf(s.xp);
  const cards = cardsOf(s, P.id), newCards = [], newGold = [];
  if (P.items) {
    for (const k of right) {
      if (!P.items[k]) continue;
      const c = cards[k] || (cards[k] = { n: 0, f: 0 });
      if (!c.n) newCards.push(k);
      c.n++;
    }
    for (const k of fast) {
      const c = cards[k]; if (!c) continue;
      c.f = (c.f || 0) + 1;
      if (c.f >= 3 && !c.gold) { c.gold = true; newGold.push(k); }
    }
  }
  let daily = false;
  if (P.daily) {
    const di = P.daily(s.grade, d);
    if (s.daily[P.id] !== d && right.includes(di)) { s.daily[P.id] = d; xp += 50; daily = true; }
  }
  if (!s.days.includes(d)) s.days = [...s.days, d].slice(-60);
  s.xp += Math.round(xp);
  s.games = (s.games || 0) + 1;
  if (stats.rush != null) { const k = 'rush-' + P.id; if (stats.rush > (s.best[k] || 0)) s.best[k] = stats.rush; }
  const ctx = { mode, stats };
  const newBadges = BADGES.filter(b => !s.badges[b.id] && b.test(s, ctx));
  newBadges.forEach(b => { s.badges[b.id] = d; });
  save();
  const after = levelOf(s.xp);
  return { xp: Math.round(xp), total: s.xp, levelUp: after > before ? levelInfo(s.xp) : null, newCards, newGold, newBadges, daily };
}

/* the mystery box: a random surprise */
export function openBox() {
  const P = pack(), s = current(), keys = P.lvlKeys ? P.lvlKeys(+s.grade) : [];
  const cards = cardsOf(s, P.id);
  const missing = keys.filter(k => !cards[k] || !cards[k].n);
  const silver = keys.filter(k => cards[k] && cards[k].n && !cards[k].gold);
  const roll = Math.random();
  let r;
  if (missing.length && roll < 0.45) { const k = sh(missing)[0]; cards[k] = { n: 1, f: 0 }; r = { kind: 'card', k }; }
  else if (silver.length && roll < 0.6) { const k = sh(silver)[0]; cards[k].gold = true; cards[k].f = Math.max(cards[k].f || 0, 3); r = { kind: 'gold', k }; }
  else { const xp = [20, 30, 40, 50][Math.random() * 4 | 0]; s.xp += xp; r = { kind: 'xp', xp }; }
  save();
  return r;
}
