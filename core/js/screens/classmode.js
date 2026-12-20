/* Class in session: pick a class (from the teacher area) or type names, then random turns and a leaderboard.
   Each turn is played as that student, so the answers reach the teacher area under their name. */
import { classes, classStudents, addClass, addStudent, session, setSession, saveSession, chooseStudent, student, current } from '../school.js';
import { esc, topBar, confirmBox, one } from '../ui.js';
import { go } from '../router.js';
import { say, fx } from '../audio.js';
import { pack } from '../pack.js';

const NS = [5, 10, 15, 20];
let draft = { classId: '', n: 10, names: [] };

export function classSetup(root) {
  const P = pack();
  const draw = () => {
    const cl = classes();
    root.innerHTML = topBar('Class in session', `Sınıf derste · ${P.title}`) + `
    <section class="panel">
      <h2>1. Which class? · Hangi sınıf?</h2>
      ${cl.length ? `<div class="seg">${cl.map(c => `<button class="${draft.classId === c.id ? 'on' : ''}" data-act="cl" data-id="${c.id}">${esc(c.name)} <small>(${classStudents(c.id).length})</small></button>`).join('')}<button class="${draft.classId === 'new' ? 'on' : ''}" data-act="cl" data-id="new">➕ Type names</button></div>`
        : `<p class="tr">No classes yet: teachers can add them in the teacher area. You can also type the names here.</p>`}
      ${!cl.length || draft.classId === 'new' ? `
      <form class="addrow" id="addf"><textarea id="nm" rows="2" placeholder="Names: one per line, or separated by commas"></textarea><button type="submit">Add</button></form>
      <div class="names">${draft.names.map((n, i) => `<span>${esc(n)}<button data-act="rm" data-i="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join('')}</div>` : ''}
      <h2>2. Questions per student · Öğrenci başına soru</h2>
      <div class="seg">${NS.map(n => `<button class="${draft.n === n ? 'on' : ''}" data-act="dn" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="btns" style="margin-top:24px"><button class="go" data-act="start">Start class · Derse başla</button></div>
      <p class="err" id="err"></p>
    </section>`;
  };
  if (!draft.classId && classes().length) draft.classId = classes()[0].id;
  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'cl') { draft.classId = b.dataset.id; draw(); }
    if (a === 'dn') { draft.n = +b.dataset.n; draw(); }
    if (a === 'rm') { draft.names.splice(+b.dataset.i, 1); draw(); }
    if (a === 'start') {
      let c = draft.classId && draft.classId !== 'new' ? classes().find(x => x.id === draft.classId) : null;
      if (!c) {
        if (!draft.names.length) { root.querySelector('#err').textContent = 'Add some names first. · Önce isim ekleyin.'; return; }
        c = addClass(`Class ${new Date().toLocaleDateString()}`, current().grade);
        draft.names.forEach(n => addStudent(n, { grade: c.grade, classId: c.id }));
        draft.names = []; draft.classId = c.id;
      }
      const list = classStudents(c.id);
      if (!list.length) { root.querySelector('#err').textContent = 'This class has no students yet. · Bu sınıfta öğrenci yok.'; return; }
      setSession(P.id, { classId: c.id, name: c.name, g: c.grade, n: draft.n, s: list.map(st => ({ id: st.id, name: st.name, score: 0, fast: 0, best: 0, turns: 0, played: false })), cur: null });
      go('classPick');
    }
  };
  root.onsubmit = e => {
    e.preventDefault();
    for (const n of root.querySelector('#nm').value.split(/[\n,;]+/).map(x => x.trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean))
      if (draft.names.length < 60 && !draft.names.some(x => x.toLowerCase() === n.toLowerCase())) draft.names.push(n);
    draw(); root.querySelector('#nm')?.focus();
  };
}

export function classPick(root) {
  const P = pack(), sess = session(P.id);
  if (!sess) return go('hub');
  let spin = null;
  const left = sess.s.filter(x => !x.played);
  root.innerHTML = topBar("Who's next? · Sıradaki kim?", `${esc(sess.name)} · ${sess.s.length - left.length}/${sess.s.length} played`) + `<section class="intro">${left.length
    ? `<div class="ic">🎯</div><div class="spin" id="spin"></div><p class="tr" id="turn"></p><div class="btns" id="pb" style="visibility:hidden"><button class="go" data-act="ready">Ready! <small>Hazırım!</small></button></div><p><button class="del" data-act="repick">↻ Pick someone else</button> <button class="del" data-act="board">🏆 Leaderboard</button></p>`
    : `<div class="ic">🎉</div><h2>Everyone has played!</h2><p class="tr">Herkes oynadı!</p><div class="btns"><button class="go" data-act="board">🏆 Leaderboard</button><button class="go alt" data-act="again2">New round · Yeni tur</button></div><p class="tr">A new round keeps the scores and adds to them.</p>`}</section>`;
  const curS = () => sess.s.find(x => x.id === sess.cur);
  const land = () => {
    const el = root.querySelector('#spin'); if (!el) return;
    el.textContent = curS().name; el.classList.add('done');
    root.querySelector('#turn').textContent = 'Your turn! · Sıra sende!';
    root.querySelector('#pb').style.visibility = 'visible';
    fx.ok(); say(`${curS().name}, your turn!`);
  };
  if (left.length) {
    if (curS() && !curS().played) land();
    else {
      const chosen = one(left);
      if (left.length === 1) { sess.cur = chosen.id; saveSession(); land(); }
      else {
        let t = 0, delay = 60;
        const step = () => {
          const el = root.querySelector('#spin'); if (!el) return;
          el.textContent = one(left).name; fx.tick();
          t += delay; delay *= 1.12;
          if (t < 2200) spin = setTimeout(step, delay); else { sess.cur = chosen.id; saveSession(); land(); }
        };
        step();
      }
    }
  }
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'ready' && curS()) { if (student(curS().id)) chooseStudent(curS().id); go('quiz', { g: sess.g, plan: P.plan(sess.g, sess.n), turn: curS().id }); }
    if (a === 'repick') { sess.cur = null; saveSession(); go('classPick'); }
    if (a === 'board') go('classBoard');
    if (a === 'again2') { sess.s.forEach(p => { p.played = false; }); sess.cur = null; saveSession(); go('classPick'); }
  };
  return () => clearTimeout(spin);
}

export function classBoard(root) {
  const P = pack(), sess = session(P.id);
  if (!sess) return go('hub');
  const rows = [...sess.s].sort((a, b) => b.score - a.score || b.fast - a.fast || b.best - a.best || a.name.localeCompare(b.name));
  const md = ['🥇', '🥈', '🥉']; let rank = 0;
  root.innerHTML = topBar('🏆 Leaderboard · Sıralama', `${esc(sess.name)} · ${sess.n} questions each`) + `
  <section class="intro"><div class="board">${rows.map(p => {
    const r = p.turns ? rank++ : -1, top = r >= 0 && r < 3 && p.score > 0;
    return `<div class="brow ${top ? 'top' : ''} ${p.turns ? '' : 'wait'}"><span class="m">${top ? md[r] : r >= 0 ? r + 1 : '·'}</span><span class="nm">${esc(p.name)}</span><span class="pts">${p.turns ? `⭐ ${p.score} · ⚡ ${p.fast} · 🔥 ${p.best}` : 'not yet · henüz değil'}</span></div>`;
  }).join('')}</div>
  <p class="tr">⭐ right answers · ⚡ fast answers (tie-break) · 🔥 best streak</p>
  <div class="btns"><button class="go" data-act="nextst">🎯 Next student</button><button class="go alt" data-act="endask">End class</button></div></section>`;
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'nextst') { if (sess.cur && sess.s.find(x => x.id === sess.cur)?.played) sess.cur = null; go('classPick'); }
    if (b.dataset.act === 'endask') confirmBox('End the class?', 'Ders bitsin mi? The turns and the leaderboard will be cleared (answers stay in the teacher area).', 'Yes, end class', () => { setSession(P.id, null); go('hub'); });
  };
}
