/* Class in session: names, random turns, a leaderboard. Saved on this device until "End class".
   Names typed on a phone travel to the classroom computer inside a link or a class code. */
import { G } from '../data.js';
import { one } from '../questions.js';
import { cls, setClass, saveClass } from '../store.js';
import { esc, topBar, confirmBox } from '../ui.js';
import { go } from '../router.js';
import { say, fx } from '../audio.js';
import { plan } from '../questions.js';

const NS = [5, 10, 15, 20];
let draft = { g: '2', n: 10, names: [] };

const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export function dec(s) {
  try {
    s = String(s).trim().replace(/^.*#c=/, '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    const o = JSON.parse(decodeURIComponent(escape(atob(s))));
    if (G[o.g] && Array.isArray(o.s)) return { g: String(o.g), n: NS.includes(o.n) ? o.n : 10, names: o.s.map(x => String(x).slice(0, 24)).filter(Boolean).slice(0, 60) };
  } catch (e) {}
  return null;
}
function addNames(txt) {
  for (const n of String(txt).split(/[\n,;]+/).map(s => s.trim().replace(/\s+/g, ' ').slice(0, 24)).filter(Boolean))
    if (draft.names.length < 60 && !draft.names.some(x => x.toLowerCase() === n.toLowerCase())) draft.names.push(n);
}

export function classSetup(root, params = {}) {
  if (params.draft) draft = params.draft;
  const draw = () => {
    const d = draft, code = d.names.length ? enc({ g: +d.g, n: d.n, s: d.names }) : '';
    const web = /^https?:/.test(location.protocol) && !/claude\.ai$/.test(location.hostname);
    const link = code && web ? location.href.split('#')[0] + '#c=' + code : '';
    root.innerHTML = topBar('Class in session', 'Sınıf derste') + `
    <section class="panel"><h2>1. Which class? · Hangi sınıf?</h2><div class="seg">${Object.keys(G).map(g => `<button class="${d.g === g ? 'on' : ''}" data-act="dg" data-g="${g}">${G[g].l}</button>`).join('')}</div>
    <h2>2. Questions per student · Öğrenci başına soru</h2><div class="seg">${NS.map(n => `<button class="${d.n === n ? 'on' : ''}" data-act="dn" data-n="${n}">${n}</button>`).join('')}</div>
    <h2>3. Students · Öğrenciler <span class="tr" style="display:inline">(${d.names.length})</span></h2>
    <form class="addrow" id="addf"><textarea id="nm" rows="2" placeholder="Names: one per line, or separated by commas"></textarea><button type="submit">Add</button></form>
    <div class="names">${d.names.map((n, i) => `<span>${esc(n)}<button data-act="rm" data-i="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join('')}</div>
    <details><summary>📱 Typed the names on your phone? · Telefondan aktar</summary>
      <p class="tr">On the phone: add the names, copy the ${link ? 'link' : 'code'} and send it to the classroom computer (WhatsApp, email). On the classroom computer: open the link, or paste the code here.</p>
      ${code ? `<div class="code" id="code">${esc(link || code)}</div><div class="seg"><button data-act="copy">Copy ${link ? 'link' : 'code'}</button></div>` : '<p class="tr">Add names first to get a code.</p>'}
      <form class="addrow" id="codef" style="margin-top:10px"><input id="cin" placeholder="Paste a class code or link here" autocomplete="off"><button type="submit">Load</button></form><p class="err" id="cerr"></p>
    </details>
    <div class="btns" style="margin-top:24px"><button class="go" data-act="cstart" ${d.names.length ? '' : 'disabled'}>Start class · Derse başla</button></div></section>`;
  };
  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'dg') { draft.g = b.dataset.g; draw(); }
    if (a === 'dn') { draft.n = +b.dataset.n; draw(); }
    if (a === 'rm') { draft.names.splice(+b.dataset.i, 1); draw(); }
    if (a === 'copy') {
      const t = root.querySelector('#code')?.textContent || '';
      const fail = () => { b.textContent = 'Select the text above and copy it'; };
      try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copied ✓'; }, fail); } catch (x) { fail(); }
    }
    if (a === 'cstart' && draft.names.length) {
      setClass({ g: draft.g, n: draft.n, s: draft.names.map(name => ({ name, score: 0, fast: 0, best: 0, turns: 0, played: false })), cur: null });
      go('classPick');
    }
  };
  root.onsubmit = e => {
    e.preventDefault();
    if (e.target.id === 'addf') { addNames(root.querySelector('#nm').value); draw(); root.querySelector('#nm')?.focus(); }
    if (e.target.id === 'codef') {
      const o = dec(root.querySelector('#cin').value);
      if (!o) { root.querySelector('#cerr').textContent = 'This code does not work. Copy it again. · Kod geçersiz.'; return; }
      draft = o; draw();
    }
  };
}

export function classPick(root) {
  if (!cls) return go('hub');
  let spin = null;
  const left = cls.s.map((p, i) => i).filter(i => !cls.s[i].played);
  root.innerHTML = topBar("Who's next? · Sıradaki kim?", `${G[cls.g].l} · ${cls.s.length - left.length}/${cls.s.length} played`) + `<section class="intro">${left.length
    ? `<div class="ic">🎯</div><div class="spin" id="spin"></div><p class="tr" id="turn"></p><div class="btns" id="pb" style="visibility:hidden"><button class="go" data-act="ready">Ready! <small>Hazırım!</small></button></div><p><button class="del" data-act="repick">↻ Pick someone else</button> <button class="del" data-act="board">🏆 Leaderboard</button></p>`
    : `<div class="ic">🎉</div><h2>Everyone has played!</h2><p class="tr">Herkes oynadı!</p><div class="btns"><button class="go" data-act="board">🏆 Leaderboard</button><button class="go alt" data-act="again2">New round · Yeni tur</button></div><p class="tr">A new round keeps the scores and adds to them.</p>`}</section>`;
  const land = () => {
    const el = root.querySelector('#spin'); if (!el) return;
    el.textContent = cls.s[cls.cur].name; el.classList.add('done');
    root.querySelector('#turn').textContent = 'Your turn! · Sıra sende!';
    root.querySelector('#pb').style.visibility = 'visible';
    fx.ok(); say(`${cls.s[cls.cur].name}, your turn!`);
  };
  if (left.length) {
    if (cls.cur != null && cls.s[cls.cur] && !cls.s[cls.cur].played) land();
    else {
      const chosen = one(left);
      if (left.length === 1) { cls.cur = chosen; saveClass(); land(); }
      else {
        let t = 0, delay = 60;
        const step = () => {
          const el = root.querySelector('#spin'); if (!el) return;
          el.textContent = cls.s[one(left)].name; fx.tick();
          t += delay; delay *= 1.12;
          if (t < 2200) spin = setTimeout(step, delay); else { cls.cur = chosen; saveClass(); land(); }
        };
        step();
      }
    }
  }
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'ready' && cls.cur != null) go('quiz', { g: cls.g, plan: plan(cls.g, cls.n), turn: cls.cur });
    if (a === 'repick') { cls.cur = null; saveClass(); go('classPick'); }
    if (a === 'board') go('classBoard');
    if (a === 'again2') { cls.s.forEach(p => { p.played = false; }); cls.cur = null; saveClass(); go('classPick'); }
  };
  return () => clearTimeout(spin);
}

export function classBoard(root) {
  if (!cls) return go('hub');
  const rows = cls.s.map((p, i) => ({ ...p, i })).sort((a, b) => b.score - a.score || b.fast - a.fast || b.best - a.best || a.name.localeCompare(b.name));
  const md = ['🥇', '🥈', '🥉']; let rank = 0;
  root.innerHTML = topBar('🏆 Leaderboard · Sıralama', `${G[cls.g].l} · ${cls.n} questions each`) + `
  <section class="intro"><div class="board">${rows.map(p => {
    const r = p.turns ? rank++ : -1, top = r >= 0 && r < 3 && p.score > 0;
    return `<div class="brow ${top ? 'top' : ''} ${p.turns ? '' : 'wait'}"><span class="m">${top ? md[r] : r >= 0 ? r + 1 : '·'}</span><span class="nm">${esc(p.name)}</span><span class="pts">${p.turns ? `⭐ ${p.score} · ⚡ ${p.fast} · 🔥 ${p.best}` : 'not yet · henüz değil'}</span></div>`;
  }).join('')}</div>
  <p class="tr">⭐ right answers · ⚡ fast answers (tie-break) · 🔥 best streak</p>
  <div class="btns"><button class="go" data-act="nextst">🎯 Next student</button><button class="go alt" data-act="endask">End class</button></div></section>`;
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'nextst') { if (cls.cur != null && cls.s[cls.cur]?.played) cls.cur = null; go('classPick'); }
    if (b.dataset.act === 'endask') confirmBox('End the class?', 'Ders bitsin mi? The names and the leaderboard will be deleted.', 'Yes, end class', () => { setClass(null); go('hub'); });
  };
}
