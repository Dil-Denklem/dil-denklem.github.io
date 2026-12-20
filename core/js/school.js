/* The school's data on this device (localStorage): teachers, classes, students and every answer.
   All the DIL & DENKLEM games share it, so the teacher area sees every game.
   Nothing is sent anywhere. Every read and write is guarded: some browsers block storage. */

const K = 'dd-school';
const SK = 'dd-settings';
const CK = 'dd-class-session';
const LOG_MAX = 20000;

function read(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
function write(key, value) {
  try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/* today's date on this device, as YYYY-MM-DD */
export function today(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const AVATARS = ['🦁', '🐯', '🐼', '🦊', '🐸', '🐵', '🐨', '🐧', '🦉', '🐬', '🐙', '🦄', '🐢', '🐝', '🦋', '🐞'];
export const randomAvatar = () => AVATARS[Math.random() * AVATARS.length | 0];

function blank(name, av, grade, classId) {
  return {
    id: uid(), name, av: av || randomAvatar(), grade: String(grade || '2'), classId: classId || null,
    glevel: null,   // grammar level, set by the placement test or the teacher
    gpass: {},      // grammar levels passed: level -> best score %
    xp: 0, games: 0,
    cards: {},      // game -> item key -> {n, f, gold}
    badges: {},     // badge id -> date
    best: {},       // best scores
    days: [],       // dates played
    daily: {}       // game -> date the item of the day was found
  };
}

let D = read(K, null);
if (!D || !Array.isArray(D.students)) D = { v: 1, teachers: [], classes: [], students: [], log: [], cur: null };

/* bring over players saved by Animal Safari V2 before the school existed */
(function migrate() {
  const old = read('dd-asq-profiles', null);
  if (!old || !Array.isArray(old.list) || D.migrated) return;
  for (const p of old.list) {
    if (p.guest) continue;
    const s = blank(p.name, p.av, p.grade, null);
    Object.assign(s, { xp: p.xp || 0, games: p.games || 0, badges: p.badges || {}, best: p.best || {}, days: p.days || [] });
    s.cards.animals = p.cards || {};
    if (p.daily) s.daily.animals = p.daily;
    D.students.push(s);
  }
  D.migrated = true;
})();

let timer = null;
export function save(now = false) {
  clearTimeout(timer);
  if (now) return write(K, D);
  timer = setTimeout(() => write(K, D), 300);
  return true;
}
try { window.addEventListener('pagehide', () => save(true)); } catch (e) {}
try { window.addEventListener('storage', e => { if (e.key === K) { const n = read(K, null); if (n && Array.isArray(n.students)) D = n; } }); } catch (e) {}

export const data = () => D;

/* ---------- students ---------- */
export function students() { return D.students; }
export function student(id) { return D.students.find(s => s.id === id) || null; }
export function current() {
  let s = D.students.find(x => x.id === D.cur);
  if (!s) {
    s = D.students.find(x => x.guest);
    if (!s) { s = blank('Guest', '🙂', '2', null); s.guest = true; D.students.unshift(s); }
    D.cur = s.id; save();
  }
  return s;
}
export function chooseStudent(id) { if (student(id)) { D.cur = id; save(); } }
export function addStudent(name, { av, grade, classId, select = false } = {}) {
  const s = blank(name, av, grade, classId);
  D.students.push(s);
  if (select) D.cur = s.id;
  save();
  return s;
}
export function updateStudent(id, fields) { const s = student(id); if (s) { Object.assign(s, fields); save(); } return s; }
export function removeStudent(id) {
  const s = student(id); if (!s || s.guest) return;
  D.students = D.students.filter(x => x.id !== id);
  D.log = D.log.filter(e => e.sid !== id);
  if (D.cur === id) D.cur = null;
  save();
}

/* ---------- classes ---------- */
export function classes() { return D.classes; }
export function klass(id) { return D.classes.find(c => c.id === id) || null; }
export function addClass(name, grade) { const c = { id: uid(), name, grade: String(grade) }; D.classes.push(c); save(); return c; }
export function updateClass(id, fields) {
  const c = klass(id); if (!c) return;
  Object.assign(c, fields);
  if (fields.grade) D.students.filter(s => s.classId === id).forEach(s => { s.grade = String(fields.grade); });
  save();
}
export function removeClass(id, withStudents = false) {
  for (const s of D.students.filter(x => x.classId === id)) { if (withStudents) removeStudent(s.id); else s.classId = null; }
  D.classes = D.classes.filter(c => c.id !== id);
  save();
}
export const classStudents = id => D.students.filter(s => s.classId === id).sort((a, b) => a.name.localeCompare(b.name));

/* ---------- teachers ---------- */
export function teachers() { return D.teachers; }
export function addTeacher(name, pinHash) { const t = { id: uid(), name, pin: pinHash }; D.teachers.push(t); save(true); return t; }
export function removeTeacher(id) { D.teachers = D.teachers.filter(t => t.id !== id); save(true); }

/* ---------- the answer log, read by the teacher area ----------
   one entry per answer: t time, sid student, g game, m mode, s skill, f question form, k item, ok, x extra (level) */
export function log(e) {
  const s = current();
  D.log.push({ t: Date.now(), sid: s.id, ...e });
  if (D.log.length > LOG_MAX) D.log.splice(0, D.log.length - LOG_MAX);
  save();
}
export function clearLog(sid) { D.log = sid ? D.log.filter(e => e.sid !== sid) : []; save(true); }

/* ---------- settings ---------- */
export const settings = read(SK, { mute: false });
export function saveSettings() { write(SK, settings); }

/* ---------- class in session (turns and leaderboard), one per game, until "End class" ---------- */
const SESS = read(CK, {});
export function session(game) { const c = SESS[game]; return c && Array.isArray(c.s) ? c : null; }
export function setSession(game, c) { if (c) SESS[game] = c; else delete SESS[game]; write(CK, SESS); }
export function saveSession() { write(CK, SESS); }

/* ---------- backup ---------- */
export function exportAll() { return JSON.stringify(D); }
export function importAll(json) {
  const n = JSON.parse(json);
  if (!n || !Array.isArray(n.students) || !Array.isArray(n.log)) throw new Error('not a DIL & DENKLEM backup');
  D = n; save(true);
}
