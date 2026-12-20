/* Everything the game remembers lives in this browser only (localStorage).
   Nothing is sent anywhere. Every read and write is guarded: some browsers block storage. */

const PK = 'dd-asq-profiles';
const CK = 'dil-denklem-animal-quiz-class';
const SK = 'dd-asq-settings';

function read(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function write(key, value) {
  try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked: the game still works, it just forgets */ }
}

/* today's date on this device, as YYYY-MM-DD */
export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const AVATARS = ['🦁', '🐯', '🐼', '🦊', '🐸', '🐵', '🐨', '🐧', '🦉', '🐬', '🐙', '🦄'];

/* ---------- player profiles ---------- */
function blank(name, av, grade) {
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, av, grade: grade || '2',
    xp: 0, games: 0,
    cards: {},      // animal key -> {n: times answered right, f: fast answers, gold: true when golden}
    badges: {},     // badge id -> date earned
    best: {},       // best scores per mode
    days: [],       // dates played, for the 3-days-in-a-row badge
    daily: ''       // date the animal of the day was found
  };
}

let P = read(PK, null);
if (!P || !Array.isArray(P.list)) P = { cur: null, list: [] };

export function saveProfiles() { write(PK, P); }
export function profiles() { return P.list; }

export function current() {
  let p = P.list.find(x => x.id === P.cur);
  if (!p) {
    p = P.list.find(x => x.guest);
    if (!p) { p = blank('Explorer', '🦁', '2'); p.guest = true; P.list.unshift(p); }
    P.cur = p.id; saveProfiles();
  }
  return p;
}
export function addProfile(name, av, grade) {
  const p = blank(name, av, grade);
  P.list.push(p); P.cur = p.id; saveProfiles();
  return p;
}
export function chooseProfile(id) { P.cur = id; saveProfiles(); }
export function removeProfile(id) {
  P.list = P.list.filter(x => x.id !== id || x.guest);
  if (P.cur === id) P.cur = null;
  saveProfiles();
}

/* ---------- settings ---------- */
export const settings = read(SK, { mute: false });
export function saveSettings() { write(SK, settings); }

/* ---------- class in session (names + leaderboard), until "End class" ---------- */
export let cls = read(CK, null);
if (cls && !Array.isArray(cls.s)) cls = null;
export function setClass(c) { cls = c; write(CK, c); }
export function saveClass() { write(CK, cls); }
