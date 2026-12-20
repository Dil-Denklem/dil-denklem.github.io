/* Teacher area: PIN login, classes and students, progress per skill, needs and advice, data export.
   Everything stays on this device (the smartboard). The PIN keeps students out of this area;
   it is a classroom lock, not strong security. */
import * as S from '../../core/js/school.js';
import { esc, confirmBox, toast } from '../../core/js/ui.js';
import { levelInfo } from '../../core/js/rewards.js';
import { WORLDS } from '../../grammar/js/topics.js';
import { STAGES, currentStage } from '../../grammar/js/levels.js';
import { GAMES, skillStats, weakSkills, strongSkills, missedItems, activity, classMatrix, classNeeds, advice, toCSV, skillName } from './analysis.js';

const app = document.getElementById('app');
const SESSION = 'dd-teacher-session';
const DAY = 86400000;
let view = { name: 'overview' };

/* ---------- PIN ---------- */
async function hash(pin) {
  const text = 'dil-denklem:' + pin;
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return 's' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  } catch (e) { let h = 2166136261; for (const c of text) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return 'f' + (h >>> 0).toString(16); }
}
function session() { try { const s = JSON.parse(sessionStorage.getItem(SESSION)); return s && s.until > Date.now() ? s : null; } catch (e) { return null; } }
function setSession(t) { try { t ? sessionStorage.setItem(SESSION, JSON.stringify({ id: t.id, name: t.name, until: Date.now() + 3 * 3600000 })) : sessionStorage.removeItem(SESSION); } catch (e) {} }

const head = (title, sub = '') => `<header class="tbar"><div><b>${title}</b><span>${sub}</span></div>${session() ? `<nav>${[['overview', '🏠 Overview'], ['classes', '🏫 Classes'], ['data', '💾 Data']].map(([v, l]) => `<button class="${view.name === v ? 'on' : ''}" data-go="${v}">${l}</button>`).join('')}<button data-act="logout">🔒 Log out</button></nav>` : ''}</header>`;
const bar = p => p == null ? '<span class="na">–</span>' : `<span class="pbar"><i style="width:${p}%;background:${col(p)}"></i></span><b>${p}%</b>`;
const col = p => p == null ? '#ced4da' : p < 50 ? '#e03131' : p < 70 ? '#f76707' : p < 85 ? '#f59f00' : '#2f9e44';
const ago = t => { if (!t) return 'never'; const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };
const logOf = sid => S.data().log.filter(e => e.sid === sid);
const studentName = id => (S.student(id) || {}).name || '(deleted)';
const className = id => { const s = S.student(id); const c = s && S.klass(s.classId); return c ? c.name : ''; };

function render() {
  if (!session()) return login();
  ({ overview, classes, klass, student, data })[view.name]();
  window.scrollTo?.(0, 0);
}
function go(name, extra = {}) { view = { name, ...extra }; render(); }

/* ---------- login ---------- */
function login() {
  const T = S.teachers();
  app.innerHTML = head('Teacher area · Öğretmen alanı', 'DIL & DENKLEM') + `<section class="tpanel narrow">
    ${T.length ? `<h2>Who are you? · Kimsiniz?</h2><div class="tlist">${T.map(t => `<button class="tcard" data-act="pick" data-id="${t.id}">👩‍🏫 ${esc(t.name)}</button>`).join('')}</div>
      <form id="pinf" class="tform" hidden><label>PIN<input id="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="8" required></label><button class="go">Log in · Giriş</button><p class="err" id="err"></p></form>
      <details><summary>Add another teacher · Öğretmen ekle</summary><p class="tr">Log in first, then add teachers in 💾 Data.</p></details>`
    : `<h2>Create the first teacher account</h2><p class="tr">İlk öğretmen hesabını oluşturun. The PIN keeps students out of this area. It is saved (scrambled) on this device only and cannot be recovered, so remember it.</p>
      <form id="newt" class="tform"><label>Name · Ad<input id="tn" maxlength="30" required autocomplete="off"></label><label>PIN (4–8 digits)<input id="p1" type="password" inputmode="numeric" pattern="[0-9]{4,8}" maxlength="8" required autocomplete="new-password"></label><label>PIN again · Tekrar<input id="p2" type="password" inputmode="numeric" maxlength="8" required autocomplete="new-password"></label><button class="go">Create · Oluştur</button><p class="err" id="err"></p></form>`}
    <p class="tr center"><a href="../">← Back to the games · Oyunlara dön</a></p></section>`;
  let who = null;
  app.onclick = e => { const b = e.target.closest('[data-act=pick]'); if (b) { who = S.teachers().find(t => t.id === b.dataset.id); app.querySelectorAll('.tcard').forEach(x => x.classList.toggle('on', x === b)); const f = app.querySelector('#pinf'); f.hidden = false; f.querySelector('#pin').focus(); } };
  app.onsubmit = async e => {
    e.preventDefault();
    const err = app.querySelector('#err');
    if (e.target.id === 'newt') {
      const n = app.querySelector('#tn').value.trim(), p1 = app.querySelector('#p1').value, p2 = app.querySelector('#p2').value;
      if (!/^\d{4,8}$/.test(p1)) { err.textContent = 'The PIN needs 4 to 8 digits.'; return; }
      if (p1 !== p2) { err.textContent = 'The two PINs are different.'; return; }
      const t = S.addTeacher(n, await hash(p1)); setSession(t); go('overview');
    }
    if (e.target.id === 'pinf' && who) {
      if (await hash(app.querySelector('#pin').value) === who.pin) { setSession(who); go('overview'); }
      else { err.textContent = 'Wrong PIN. · Yanlış PIN.'; app.querySelector('#pin').value = ''; }
    }
  };
}

/* ---------- overview ---------- */
function overview() {
  const D = S.data(), now = Date.now(), week = D.log.filter(e => now - e.t < 7 * DAY), today = D.log.filter(e => now - e.t < DAY);
  const real = S.students().filter(s => !s.guest);
  const act = activity(D.log), max = Math.max(1, ...act.map(a => a.n));
  app.innerHTML = head(`Hello, ${esc(session().name)}`, 'Overview · Genel bakış') + `<section class="tpanel">
    <div class="kpis"><div><b>${real.length}</b><span>students · öğrenci</span></div><div><b>${S.classes().length}</b><span>classes · sınıf</span></div><div><b>${week.length}</b><span>answers this week</span></div><div><b>${week.length ? Math.round(week.filter(e => e.ok).length / week.length * 100) + '%' : '–'}</b><span>right this week</span></div><div><b>${new Set(today.map(e => e.sid)).size}</b><span>played today</span></div></div>
    <h2>Activity · Son 14 gün</h2>
    <div class="act">${act.map(a => `<div title="${a.day.toLocaleDateString()} · ${a.n} answers"><i style="height:${a.n / max * 100}%"></i><small>${a.day.getDate()}</small></div>`).join('')}</div>
    <h2>Classes · Sınıflar</h2>
    ${S.classes().length ? `<div class="ccards">${S.classes().map(c => {
      const st = S.classStudents(c.id), ids = new Set(st.map(s => s.id)), l = D.log.filter(e => ids.has(e.sid) && e.m !== 'placement');
      const needs = classNeeds(D.log, st).slice(0, 3);
      return `<button class="ccard" data-act="class" data-id="${c.id}"><b>${esc(c.name)}</b><small>Grade ${c.grade} · ${st.length} students · ${l.length} answers</small>${bar(l.length ? Math.round(l.filter(e => e.ok).length / l.length * 100) : null)}${needs.length ? `<span class="needs">Needs: ${needs.map(n => esc(n.name)).join(', ')}</span>` : '<span class="needs ok">No class-wide weak point yet</span>'}</button>`;
    }).join('')}</div>` : `<p class="tr">No classes yet. Add one in 🏫 Classes. · Henüz sınıf yok.</p>`}
    ${real.filter(s => !s.classId).length ? `<h2>Players without a class</h2><div class="chips">${real.filter(s => !s.classId).map(s => `<button data-act="student" data-id="${s.id}">${esc(s.name)}</button>`).join('')}</div>` : ''}
  </section>`;
  app.onclick = common(e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'class') go('klass', { id: b.dataset.id });
    if (b.dataset.act === 'student') go('student', { id: b.dataset.id });
  });
}

/* ---------- classes ---------- */
function classes() {
  app.innerHTML = head('Classes · Sınıflar') + `<section class="tpanel">
    <form id="addc" class="tform row"><label>Class name<input id="cn" maxlength="30" placeholder="4-A Monday" required autocomplete="off"></label><label>Grade<select id="cg"><option value="2">2nd</option><option value="3">3rd</option><option value="4">4th</option><option value="5">5th & 6th</option></select></label><button class="go">Add class</button></form>
    <div class="ccards">${S.classes().map(c => `<button class="ccard" data-act="class" data-id="${c.id}"><b>${esc(c.name)}</b><small>Grade ${c.grade} · ${S.classStudents(c.id).length} students</small></button>`).join('') || '<p class="tr">No classes yet.</p>'}</div></section>`;
  app.onclick = common(e => { const b = e.target.closest('[data-act=class]'); if (b) go('klass', { id: b.dataset.id }); });
  app.onsubmit = e => { e.preventDefault(); const c = S.addClass(app.querySelector('#cn').value.trim(), app.querySelector('#cg').value); S.save(true); go('klass', { id: c.id }); };
}

function klass() {
  const c = S.klass(view.id); if (!c) return go('classes');
  const st = S.classStudents(c.id), D = S.data(), game = view.game || 'animals';
  const M = classMatrix(D.log, st, game), needs = classNeeds(D.log, st);
  app.innerHTML = head(esc(c.name), `Grade ${c.grade} · ${st.length} students`) + `<section class="tpanel">
    <div class="trow"><form id="addn" class="tform grow"><label>Add students (one per line or commas)<textarea id="names" rows="2"></textarea></label><button class="go">Add</button></form>
      <div class="tform"><label>Grade<select id="grade">${['2', '3', '4', '5'].map(g => `<option value="${g}" ${c.grade === g ? 'selected' : ''}>${g === '5' ? '5th & 6th' : g}</option>`).join('')}</select></label><button class="del" data-act="delclass">Delete class</button></div></div>
    <h2>Class needs · Sınıfın ihtiyaçları</h2>
    ${needs.length ? `<div class="needlist">${needs.slice(0, 6).map(n => { const a = advice(n.g, n.s); return `<div class="need"><span class="gi">${GAMES[n.g]?.ic || ''}</span><div><b>${esc(n.name)}</b> ${bar(n.pct)}<small>${n.struggling.length} student(s) below 60%: ${n.struggling.map(s => esc(s.name)).join(', ') || '–'}</small><p>💡 ${esc(a.en)}</p><p class="tr">${esc(a.tr)}</p></div></div>`; }).join('')}</div>` : '<p class="tr">Not enough answers yet, or no skill below 65% for the class. · Yeterli veri yok ya da zayıf konu yok.</p>'}
    <h2>Progress by skill · Beceri tablosu</h2>
    <div class="seg">${Object.entries(GAMES).map(([g, x]) => `<button class="${g === game ? 'on' : ''}" data-act="game" data-g="${g}">${x.ic} ${x.name}</button>`).join('')}</div>
    ${M.skills.length ? `<div class="scroll"><table class="heat"><thead><tr><th>Student</th><th>All</th>${M.skills.map(s => `<th title="${esc(s.name)}"><span>${esc(s.name)}</span></th>`).join('')}</tr></thead><tbody>${M.rows.map(r => `<tr><th><button data-act="student" data-id="${r.st.id}">${esc(r.st.name)}</button></th><td style="background:${col(r.pct)}">${r.pct ?? '–'}</td>${r.cells.map(x => `<td style="background:${col(x.pct)}" title="${x.n} answers">${x.pct ?? ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="tr">% right · red &lt; 50 · orange &lt; 70 · yellow &lt; 85 · green ≥ 85 · blank = not played</p>` : `<p class="tr">No answers in ${GAMES[game].name} yet for this class.</p>`}
    <h2>Students · Öğrenciler</h2>
    <div class="slist">${st.map(s => { const l = logOf(s.id); const last = l.length ? l[l.length - 1].t : 0; return `<div class="srow"><button data-act="student" data-id="${s.id}">${esc(s.av)} <b>${esc(s.name)}</b></button><small>${l.length} answers · last ${ago(last)} · grammar level ${s.glevel || '–'}</small></div>`; }).join('') || '<p class="tr">No students yet.</p>'}</div>
  </section>`;
  app.onclick = common(e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'student') go('student', { id: b.dataset.id, back: c.id });
    if (a === 'game') go('klass', { id: c.id, game: b.dataset.g });
    if (a === 'delclass') confirmBox(`Delete ${c.name}?`, 'The students stay (without a class) with their progress. · Öğrenciler kalır.', 'Delete class', () => { S.removeClass(c.id); S.save(true); go('classes'); });
  });
  app.onchange = e => { if (e.target.id === 'grade') { S.updateClass(c.id, { grade: e.target.value }); S.save(true); toast('Grade saved', 'Sınıf kaydedildi', '✅'); } };
  app.onsubmit = e => {
    e.preventDefault();
    const names = app.querySelector('#names').value.split(/[\n,;]+/).map(x => x.trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean);
    const have = new Set(st.map(s => s.name.toLowerCase()));
    names.filter(n => !have.has(n.toLowerCase())).forEach(n => S.addStudent(n, { grade: c.grade, classId: c.id }));
    S.save(true); go('klass', { id: c.id, game });
  };
}

/* ---------- one student ---------- */
function student() {
  const s = S.student(view.id); if (!s) return go('overview');
  const l = logOf(s.id), stats = skillStats(l), weak = weakSkills(stats), strong = strongSkills(stats), missed = missedItems(l);
  const L = levelInfo(s.xp), c = S.klass(s.classId), act = activity(l), max = Math.max(1, ...act.map(a => a.n));
  const passed = Object.values(s.gmap || {}).filter(v => v >= 2).length, cur = s.glevel ? currentStage(s) : null;
  const byGame = Object.keys(GAMES).map(g => ({ g, list: stats.filter(r => r.g === g) })).filter(x => x.list.length);
  app.innerHTML = head(`${esc(s.av)} ${esc(s.name)}`, `${c ? esc(c.name) + ' · ' : ''}Level ${L.l} · ${s.xp} XP · ${l.length} answers`) + `<section class="tpanel">
    <p><button class="del" data-act="back">← Back</button></p>
    <div class="kpis"><div><b>${l.length ? Math.round(l.filter(e => e.ok).length / l.length * 100) + '%' : '–'}</b><span>right overall</span></div><div><b>${s.glevel || '–'}</b><span>grammar level</span></div><div><b>${passed}/160</b><span>grammar stages won</span></div><div><b>${Object.values(s.cards).reduce((n, g) => n + Object.keys(g).length, 0)}</b><span>album cards</span></div><div><b>${ago(l.length ? l[l.length - 1].t : 0)}</b><span>last played</span></div></div>
    <h2>Needs · İhtiyaçlar</h2>
    ${weak.length ? `<div class="needlist">${weak.slice(0, 5).map(r => { const a = advice(r.g, r.s); return `<div class="need"><span class="gi">${GAMES[r.g]?.ic || ''}</span><div><b>${esc(r.name)}</b> ${bar(r.pct)} <small>${r.n} answers${r.trend != null ? ` · ${r.trend >= 0 ? '↗' : '↘'} ${r.trend > 0 ? '+' : ''}${r.trend} pts this week` : ''}</small><p>💡 ${esc(a.en)}</p><p class="tr">${esc(a.tr)}</p></div></div>`; }).join('')}</div>` : `<p class="tr">${l.length < 10 ? 'Not enough answers yet (at least a few games). · Yeterli veri yok.' : 'No weak skill: well done! · Zayıf beceri yok.'}</p>`}
    ${strong.length ? `<p><b>Strong ·  Güçlü:</b> ${strong.slice(0, 6).map(r => `${esc(r.name)} (${r.pct}%)`).join(' · ')}</p>` : ''}
    ${missed.length ? `<h2>Most missed · En çok yanlış</h2><ul class="missed">${missed.map(m => `<li>${GAMES[m.g]?.ic || ''} <b>${esc(m.name)}</b> <small>${m.wrong} wrong of ${m.n}</small></li>`).join('')}</ul>` : ''}
    <h2>All skills · Tüm beceriler</h2>
    ${byGame.map(({ g, list }) => `<h3>${GAMES[g].ic} ${GAMES[g].name}</h3><div class="skills">${list.map(r => `<div class="sk"><span>${esc(r.name)}</span>${bar(r.pct)}<small>${r.n}${r.trend != null ? ` · ${r.trend >= 0 ? '↗' : '↘'}` : ''}</small></div>`).join('')}</div>`).join('') || '<p class="tr">No answers yet.</p>'}
    <h2>Activity · Son 14 gün</h2>
    <div class="act">${act.map(a => `<div title="${a.day.toLocaleDateString()} · ${a.n} answers"><i style="height:${a.n / max * 100}%"></i><small>${a.day.getDate()}</small></div>`).join('')}</div>
    <h2>Grammar Quest</h2>
    <p>${s.glevel ? `Level ${s.glevel} (${WORLDS[s.glevel - 1].cefr}) · next stage <b>${cur ? cur.id : '–'}</b> · ${passed} stages won` : 'Not started (no placement test yet).'}</p>
    <div class="tform row"><label>Set grammar level<select id="glevel"><option value="">–</option>${WORLDS.map(w => `<option value="${w.lv}" ${s.glevel === w.lv ? 'selected' : ''}>${w.lv} · ${w.name} (${w.cefr})</option>`).join('')}</select></label>
    <label>Class<select id="cls"><option value="">(none)</option>${S.classes().map(k => `<option value="${k.id}" ${s.classId === k.id ? 'selected' : ''}>${esc(k.name)}</option>`).join('')}</select></label></div>
    <p class="tr">Setting the level opens it and every level below it.</p>
    <div class="btns"><button class="del" data-act="clear">Clear ${esc(s.name)}'s answers</button><button class="del danger" data-act="remove">Delete student</button></div>
  </section>`;
  app.onclick = common(e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'back') view.back ? go('klass', { id: view.back }) : go('overview');
    if (a === 'clear') confirmBox(`Clear ${s.name}'s answers?`, 'Progress tables restart; XP, album and grammar stages stay.', 'Clear', () => { S.clearLog(s.id); go('student', { id: s.id, back: view.back }); });
    if (a === 'remove') confirmBox(`Delete ${s.name}?`, 'Their answers, album and progress are deleted.', 'Delete', () => { S.removeStudent(s.id); S.save(true); view.back ? go('klass', { id: view.back }) : go('overview'); });
  });
  app.onchange = e => {
    if (e.target.id === 'glevel') { S.updateStudent(s.id, { glevel: e.target.value ? +e.target.value : null }); S.save(true); toast('Grammar level saved', 'Seviye kaydedildi', '✅'); go('student', view); }
    if (e.target.id === 'cls') { const k = S.klass(e.target.value); S.updateStudent(s.id, { classId: k ? k.id : null, ...(k ? { grade: k.grade } : {}) }); S.save(true); toast('Class saved', 'Sınıf kaydedildi', '✅'); }
  };
}

/* ---------- data ---------- */
function data() {
  const D = S.data();
  app.innerHTML = head('Data · Veri') + `<section class="tpanel">
    <h2>Export answers · Cevapları dışa aktar</h2>
    <p class="tr">${D.log.length} answers saved on this device (the newest 20,000 are kept).</p>
    <div class="btns"><button class="go" data-act="csv">⬇ Download CSV (Excel)</button><button class="go alt" data-act="copycsv">Copy CSV</button></div>
    <h2>Backup · Yedek</h2>
    <p class="tr">Save everything (classes, students, answers, progress) to a file, or move it to another device.</p>
    <div class="btns"><button class="go" data-act="backup">⬇ Download backup</button><label class="go alt filebtn">⬆ Restore backup<input type="file" id="restore" accept=".json,application/json" hidden></label></div>
    <h2>Teachers · Öğretmenler</h2>
    <div class="slist">${S.teachers().map(t => `<div class="srow"><b>👩‍🏫 ${esc(t.name)}</b>${t.id !== session().id ? `<button class="del" data-act="rmt" data-id="${t.id}">Remove</button>` : '<small>(you)</small>'}</div>`).join('')}</div>
    <form id="addt" class="tform row"><label>Name<input id="tn" maxlength="30" required autocomplete="off"></label><label>PIN (4–8 digits)<input id="tp" type="password" inputmode="numeric" maxlength="8" required autocomplete="new-password"></label><button class="go">Add teacher</button><p class="err" id="err"></p></form>
    <h2>Privacy · Gizlilik</h2>
    <p class="tr">Names and answers are stored only in this browser, on this device. Nothing is sent to a server. Use first names only. Deleting a student deletes their data; "Clear all answers" empties the progress tables.</p>
    <div class="btns"><button class="del danger" data-act="clearall">Clear all answers</button></div>
  </section>`;
  const file = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
  const csv = () => toCSV(D.log, studentName, className);
  app.onclick = common(e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, stamp = S.today();
    if (a === 'csv') file(`dil-denklem-answers-${stamp}.csv`, '\ufeff' + csv(), 'text/csv');
    if (a === 'copycsv') { try { navigator.clipboard.writeText(csv()).then(() => toast('Copied', 'Kopyalandı', '📋')); } catch (x) { toast('Copy not allowed here', '', '⚠️'); } }
    if (a === 'backup') file(`dil-denklem-backup-${stamp}.json`, S.exportAll(), 'application/json');
    if (a === 'rmt') confirmBox('Remove this teacher?', '', 'Remove', () => { S.removeTeacher(b.dataset.id); go('data'); });
    if (a === 'clearall') confirmBox('Clear all answers?', 'All progress tables restart. Students, XP and albums stay.', 'Clear all', () => { S.clearLog(); go('data'); });
  });
  app.onchange = e => {
    if (e.target.id !== 'restore' || !e.target.files[0]) return;
    const r = new FileReader();
    r.onload = () => confirmBox('Restore this backup?', 'It replaces everything on this device.', 'Restore', () => { try { S.importAll(r.result); toast('Backup restored', 'Yedek geri yüklendi', '✅'); go('overview'); } catch (x) { toast('Not a DIL & DENKLEM backup', '', '⚠️'); } });
    r.readAsText(e.target.files[0]);
  };
  app.onsubmit = async e => {
    e.preventDefault();
    const n = app.querySelector('#tn').value.trim(), p = app.querySelector('#tp').value;
    if (!/^\d{4,8}$/.test(p)) { app.querySelector('#err').textContent = 'The PIN needs 4 to 8 digits.'; return; }
    S.addTeacher(n, await hash(p)); toast('Teacher added', 'Öğretmen eklendi', '✅'); go('data');
  };
}

function common(fn) {
  return e => {
    const nav = e.target.closest('[data-go]'); if (nav) return go(nav.dataset.go);
    if (e.target.closest('[data-act=logout]')) { setSession(null); view = { name: 'overview' }; return render(); }
    fn(e);
  };
}
render();
