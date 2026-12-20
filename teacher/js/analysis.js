/* Turns the answer log into progress and needs. Pure functions (no page), so Node tests can check them.
   A log entry: {t time, sid student, g game, m mode, s skill, f form, k item, ok, late?, x level?} */
import { TOPICS } from '../../grammar/js/topics.js';
import { itemsOf, STAGES } from '../../grammar/js/levels.js';

export const GAMES = {
  animals: { name: 'Animal Safari', ic: '🦁', url: '../animal-safari-quiz-v2/' },
  clothes: { name: 'Clothes', ic: '👕', url: '../clothes/' },
  body: { name: 'Body Parts', ic: '🖐️', url: '../body/' },
  grammar: { name: 'Grammar Quest', ic: '📝', url: '../grammar/' }
};
const EXTRA = { count: 'Numbers and plurals', spell: 'Spelling (missing letter)', build: 'Word order (sentences)' };
const SKILLS = {
  animals: { sort: 'Pet, farm or wild', name: 'Animal names', baby: 'Baby animals', sound: 'Animal sounds', describe: 'Riddles and descriptions', ...EXTRA },
  clothes: { where: 'Where you wear it', name: 'Clothes names', weather: 'Clothes and weather', pair: 'A pair of…', describe: 'Riddles', ...EXTRA, colour: 'Colours' },
  body: { name: 'Body part names', where: 'Where it is', plural: 'Plurals (feet, teeth)', use: 'What we use it for', describe: 'Riddles and aches', ...EXTRA }
};
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));

export function skillName(g, s) {
  if (g === 'grammar') return TOPIC[s] ? `L${TOPIC[s].lv} · ${TOPIC[s].t}` : s;
  if (s === 'sort') return g === 'animals' ? SKILLS.animals.sort : 'Sorting (Rush)';
  if (s === 'memory') return 'Memory match';
  return (SKILLS[g] && SKILLS[g][s]) || s;
}
export function itemName(g, k) {
  if (g !== 'grammar' || !k) return k || '';
  const [tid, i] = String(k).split('.'), it = (itemsOf(tid) || [])[+i];
  if (!it) return k;
  return it.right || it.s.replace('___', `[${it.a}]`);
}

/* advice for a weak skill: where to practise */
export function advice(g, s) {
  if (g === 'grammar' && TOPIC[s]) {
    const t = TOPIC[s], st = STAGES[t.lv].filter(x => x.topics.length === 1 && x.topics[0] === s).map(x => x.id);
    return { en: `Replay Grammar Quest stages ${st[0]}–${st[st.length - 1]} (${t.t}). Rule: ${t.rule}`, tr: `Grammar Quest ${st[0]}–${st[st.length - 1]} aşamalarını tekrar oynayın. Kural: ${t.ruleTr}` };
  }
  const game = GAMES[g] ? GAMES[g].name : g;
  const tip = {
    name: ['Start with Learn mode, then Memory match and the quiz.', 'Önce Öğren modu, sonra Hafıza oyunu ve quiz.'],
    sort: ['Play Rush and the "where" questions; talk about the groups first.', 'Rush oyununu oynayın; önce grupları konuşun.'],
    where: ['Play Rush and the "where" questions; talk about the groups first.', 'Rush oyununu oynayın; önce grupları konuşun.'],
    baby: ['Use Learn mode (baby names are on each card) and Memory match.', 'Öğren modunu (yavru isimleri kartlarda) ve Hafıza oyununu kullanın.'],
    sound: ['Use Learn mode with sound on, then the sound questions.', 'Sesi açık Öğren modu, sonra ses soruları.'],
    plural: ['Practise one / two with the body picture; stress feet and teeth.', 'Tekil/çoğul alıştırması; feet ve teeth üzerinde durun.'],
    count: ['Count real things in class (pens, chairs) out loud: "three pens"; point out the -s and the words that change (mice, feet).', 'Sınıfta nesneleri sayın (three pens); -s ekine ve değişen kelimelere (mice, feet) dikkat çekin.'],
    colour: ['Play "I spy something blue" with clothes in the room, then replay the colour questions.', 'Sınıftaki kıyafetlerle "I spy something blue" oynayın, sonra renk sorularını tekrar edin.'],
    spell: ['Use Learn mode and say each word letter by letter; then the missing-letter questions.', 'Öğren modunda kelimeleri harf harf söyleyin; sonra eksik harf soruları.'],
    build: ['Say short model sentences together ("This is my hat."), then let the student build them on the board.', 'Kısa örnek cümleleri birlikte söyleyin (This is my hat.), sonra öğrenci tahtada kursun.'],
    describe: ['Read the riddles aloud together before the quiz.', 'Quizden önce bilmeceleri birlikte okuyun.']
  }[s] || ['Replay the quiz at this class level.', 'Bu sınıf seviyesinde quizi tekrar oynayın.'];
  return { en: `${game}: ${tip[0]}`, tr: `${game}: ${tip[1]}` };
}

const pct = (ok, n) => n ? Math.round(ok / n * 100) : null;
const DAY = 86400000;

/* accuracy per game and skill; trend compares the last 7 days with the time before */
export function skillStats(log, now = Date.now()) {
  const map = {};
  for (const e of log) {
    if (!e.s || e.m === 'placement') continue;
    const key = `${e.g}|${e.s}`;
    const r = map[key] || (map[key] = { g: e.g, s: e.s, n: 0, ok: 0, rn: 0, rok: 0, on: 0, ook: 0, last: 0 });
    r.n++; if (e.ok) r.ok++;
    if (now - e.t < 7 * DAY) { r.rn++; if (e.ok) r.rok++; } else { r.on++; if (e.ok) r.ook++; }
    r.last = Math.max(r.last, e.t);
  }
  return Object.values(map).map(r => ({ ...r, name: skillName(r.g, r.s), pct: pct(r.ok, r.n), recent: pct(r.rok, r.rn), before: pct(r.ook, r.on), trend: r.rn >= 3 && r.on >= 3 ? pct(r.rok, r.rn) - pct(r.ook, r.on) : null }))
    .sort((a, b) => a.g.localeCompare(b.g) || a.name.localeCompare(b.name));
}
export const weakSkills = (stats, min = 4, below = 60) => stats.filter(r => r.n >= min && r.pct < below).sort((a, b) => a.pct - b.pct);
export const strongSkills = (stats, min = 5, above = 85) => stats.filter(r => r.n >= min && r.pct >= above).sort((a, b) => b.pct - a.pct);

/* items answered wrong most often */
export function missedItems(log, top = 8) {
  const map = {};
  for (const e of log) {
    if (!e.k || e.m === 'placement') continue;
    const key = `${e.g}|${e.k}`;
    const r = map[key] || (map[key] = { g: e.g, k: e.k, n: 0, wrong: 0 });
    r.n++; if (!e.ok) r.wrong++;
  }
  return Object.values(map).filter(r => r.wrong >= 2).sort((a, b) => b.wrong - a.wrong || b.wrong / b.n - a.wrong / a.n).slice(0, top).map(r => ({ ...r, name: itemName(r.g, r.k) }));
}

/* answers per day, for the last n days */
export function activity(log, days = 14, now = new Date()) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - i);
    const a = d.getTime(), b = a + DAY, l = log.filter(e => e.t >= a && e.t < b);
    out.push({ day: d, n: l.length, ok: l.filter(e => e.ok).length });
  }
  return out;
}

/* a class: each student's accuracy per skill, and the skills where the class as a whole struggles */
export function classMatrix(log, students, game) {
  const skills = [...new Set(log.filter(e => e.g === game && e.s && e.m !== 'placement').map(e => e.s))].sort((a, b) => skillName(game, a).localeCompare(skillName(game, b)));
  const rows = students.map(st => {
    const l = log.filter(e => e.sid === st.id && e.g === game && e.m !== 'placement');
    const cells = skills.map(s => { const x = l.filter(e => e.s === s); return { n: x.length, pct: pct(x.filter(e => e.ok).length, x.length) }; });
    return { st, cells, n: l.length, pct: pct(l.filter(e => e.ok).length, l.length) };
  });
  return { skills: skills.map(s => ({ s, name: skillName(game, s) })), rows };
}
export function classNeeds(log, students, min = 3) {
  const ids = new Set(students.map(s => s.id));
  const stats = skillStats(log.filter(e => ids.has(e.sid)));
  return stats.filter(r => r.n >= min * 2 && r.pct < 65).map(r => {
    const struggling = students.filter(st => { const l = log.filter(e => e.sid === st.id && e.g === r.g && e.s === r.s); return l.length >= min && pct(l.filter(e => e.ok).length, l.length) < 60; });
    return { ...r, struggling };
  }).sort((a, b) => a.pct - b.pct);
}

export function toCSV(log, studentName, className) {
  const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['date', 'time', 'student', 'class', 'game', 'mode', 'skill', 'item', 'correct', 'too slow', 'level']];
  for (const e of log) {
    const d = new Date(e.t);
    rows.push([d.toLocaleDateString('en-CA'), d.toLocaleTimeString('en-GB'), studentName(e.sid), className(e.sid), GAMES[e.g] ? GAMES[e.g].name : e.g, e.m, skillName(e.g, e.s), itemName(e.g, e.k), e.ok ? 1 : 0, e.late ? 1 : 0, e.x || '']);
  }
  return rows.map(r => r.map(q).join(',')).join('\n');
}
