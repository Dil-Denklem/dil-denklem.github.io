/* Orange vs Blue: a tug of war for two teams on one screen.
   Each team has its own answer buttons. The first right answer pulls the rope; a wrong answer locks that team for the question. */
import { A, G, IC } from '../data.js';
import { BANK, mk, sh } from '../questions.js';
import { say, fx, hush, playAnimal, hasSound } from '../audio.js';
const SOUNDQ = ['who', 'whatsay', 'tfsnd', 'verb', 'tfverb'];

import { award } from '../rewards.js';
import { esc } from '../ui.js';
import { go } from '../router.js';

const FORMS = ['what', 'find', 'listen', 'which', 'odd', 'baby', 'babyrev', 'who', 'whatsay', 'verb', 'riddle', 'tfcat', 'tfbaby', 'tfsnd', 'tfverb'];
const KEYS = { a: ['a', 's', 'd', 'f'], b: ['h', 'j', 'k', 'l'] };

export function tug(root, { g }) {
  g = String(g);
  const T = { a: 'Orange', b: 'Blue', goal: 5, pos: 0, q: null, lock: { a: false, b: false }, over: false, pts: { a: 0, b: 0 }, pool: [], used: new Set() };
  let nt = null;

  function setup() {
    root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Orange vs Blue</b><span>Turuncu - Mavi · ${G[g].l}</span></div></header>
    <section class="panel tugset">
      <div class="teams"><label class="ta">🧡 Team 1<input id="na" maxlength="16" value="${esc(T.a)}"></label><label class="tb">💙 Team 2<input id="nb" maxlength="16" value="${esc(T.b)}"></label></div>
      <h2>Steps to win · Kazanmak için adım</h2>
      <div class="seg">${[3, 5, 7].map(n => `<button class="${n === T.goal ? 'on' : ''}" data-act="goal" data-n="${n}">${n}</button>`).join('')}</div>
      <p>One player from each team comes to the board. The first right answer pulls the rope one step. Pull it ${T.goal} steps to your side to win! A wrong answer locks your side for that question.</p>
      <p class="tr">Her takımdan bir oyuncu tahtaya gelir. İlk doğru cevap ipi bir adım çeker! Yanlış cevap o soruda tarafını kilitler.</p>
      <p class="tr">Keyboard: orange A S D F · blue H J K L</p>
      <div class="btns"><button class="go" data-act="begin">Start! <small>Başla!</small></button></div>
    </section>`;
  }

  function newQ() {
    if (!T.pool.length) T.pool = sh(BANK[g].filter(it => FORMS.includes(it.f)));
    let it = T.pool.find(x => !T.used.has(x.k)) || T.pool[0];
    T.pool.splice(T.pool.indexOf(it), 1); T.used.add(it.k);
    if (T.used.size > 12) T.used.clear();
    T.q = mk(it, +g); T.lock = { a: false, b: false };
    draw();
    if (T.q.f === 'who') playAnimal(T.q.k, T.q.hear); else if (T.q.auto || T.q.listen) say(T.q.hear);
  }

  function side(t) {
    const q = T.q;
    return `<div class="side s${t} ${T.lock[t] ? 'locked' : ''}"><b class="tn">${t === 'a' ? '🧡' : '💙'} ${esc(T[t])}</b>${q.opts.map((o, i) => `<button class="opt" data-act="ans" data-t="${t}" data-i="${i}"><span class="key">${KEYS[t][i].toUpperCase()}</span>${o.e ? `<span class="oe">${o.e}</span>` : ''}${o.l ? `<span>${o.l}</span>` : ''}</button>`).join('')}</div>`;
  }

  function draw(note = '') {
    const q = T.q, step = 46 / T.goal;
    root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Orange vs Blue</b><span>Pull the rope ${T.goal} steps to your side · İpi ${T.goal} adım çek</span></div></header>
    <div class="ropebox"><span class="rs ra">${esc(T.a)} <b>${T.pts.a}</b></span><div class="track"><div class="zone za"></div><div class="zone zb"></div><div class="rope"></div><div class="knot" style="left:${50 + T.pos * step}%">🎀</div></div><span class="rs rb"><b>${T.pts.b}</b> ${esc(T.b)}</span></div>
    <main class="tug">
      ${side('a')}
      <div class="qc"><p class="pr">${q.pr}</p><p class="tr">${q.tr}</p>${q.box ? `<div class="box">${q.box}</div>` : ''}${q.big ? `<div class="big sm">${q.big}</div>` : q.word ? `<div class="word">${q.word}</div>` : ''}${q.hear ? `<button class="hear" data-act="hear">${IC.spk}Listen</button>` : ''}<div class="cap" id="cap">${note}</div></div>
      ${side('b')}
    </main>`;
  }

  function reveal(winner) {
    const q = T.q;
    root.querySelectorAll('.side').forEach(s => s.querySelectorAll('.opt').forEach((x, j) => { if (q.opts[j].ok) x.classList.add('ok'); }));
    const cap = root.querySelector('#cap');
    cap.innerHTML = '';
    const m = document.createElement('div');
    m.textContent = winner ? `${T[winner]} pulls! → ${q.cap}` : `→ ${q.cap}`;
    const t = document.createElement('div'); t.className = 'tr'; t.textContent = q.ctr;
    cap.append(m, t); cap.classList.toggle('bad', !winner);
    if (SOUNDQ.includes(q.f) && hasSound(q.k)) playAnimal(q.k).then(() => say(q.say)); else say(q.say);
  }

  function answer(t, i) {
    if (T.over || !T.q || T.lock[t]) return;
    const ok = T.q.opts[i].ok;
    if (!ok) {
      T.lock[t] = true; fx.no();
      const s = root.querySelector('.s' + t); s.classList.add('locked');
      s.querySelectorAll('.opt')[i]?.classList.add('no');
      if (T.lock.a && T.lock.b) { T.lock = { a: true, b: true }; reveal(null); nt = setTimeout(newQ, 2600); }
      return;
    }
    T.lock = { a: true, b: true };
    T.pos += t === 'a' ? -1 : 1; T.pts[t]++;
    fx.ok();
    root.querySelector('.knot').style.left = `${50 + T.pos * (46 / T.goal)}%`;
    root.querySelectorAll('.rs b')[t === 'a' ? 0 : 1].textContent = T.pts[t];
    root.querySelector('.s' + t).classList.add('won');
    reveal(t);
    if (Math.abs(T.pos) >= T.goal) { T.over = true; nt = setTimeout(() => win(t), 1600); }
    else nt = setTimeout(newQ, 2400);
  }

  function win(t) {
    const res = award({ xp: 30, mode: 'tug', stats: {} });
    go('results', { mode: 'tug', stars: 3, title: [`${T[t]} wins!`, `${T[t]} kazandı!`], score: `${T.pts.a} – ${T.pts.b}`, sub: `${T.a} vs ${T.b}`, res, again: () => go('tug', { g }) });
  }

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'goal') { T.a = root.querySelector('#na').value.trim() || 'Orange'; T.b = root.querySelector('#nb').value.trim() || 'Blue'; T.goal = +b.dataset.n; setup(); }
    if (a === 'begin') { T.a = root.querySelector('#na').value.trim().slice(0, 16) || 'Orange'; T.b = root.querySelector('#nb').value.trim().slice(0, 16) || 'Blue'; fx.win(); newQ(); }
    if (a === 'ans') answer(b.dataset.t, +b.dataset.i);
    if (a === 'hear' && T.q) T.q.f === 'who' ? playAnimal(T.q.k, T.q.hear) : say(T.q.hear);
  };
  document.onkeydown = e => {
    if (!T.q || e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    for (const t of ['a', 'b']) { const i = KEYS[t].indexOf(k); if (i >= 0 && i < T.q.opts.length) { e.preventDefault(); answer(t, i); } }
  };

  setup();
  return () => { clearTimeout(nt); hush(); };
}
