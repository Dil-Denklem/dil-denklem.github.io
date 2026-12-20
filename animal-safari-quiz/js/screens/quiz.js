/* The quiz: rounds of questions, a soft 10-second timer, streaks, golden questions (double XP). */
import { A, G, R, SEC, NEXT, H, SV, IC, CHEER, OOPS } from '../data.js';
import { build, one } from '../questions.js';
import { say, fx, hush, playAnimal, preloadAnimal, hasSound } from '../audio.js';
const SOUNDQ = ['who', 'whatsay', 'tfsnd', 'verb', 'tfverb'];

import { esc } from '../ui.js';
import { go } from '../router.js';
import { cls, saveClass } from '../store.js';
import { award } from '../rewards.js';

export function quiz(root, { g, plan, turn }) {
  g = String(g);
  const qs = build(+g, plan);
  /* one golden question per round (never the very first question) */
  for (const r of new Set(qs.map(q => q.r))) {
    const idx = qs.map((q, i) => (q.r === r && i > 0 ? i : -1)).filter(i => i >= 0);
    if (idx.length) qs[one(idx)].gold = true;
  }
  const student = turn != null && cls ? cls.s[turn] : null;
  const S = { i: 0, score: 0, streak: 0, best: 0, lock: false, msg: null };
  let iv = null, end = 0, nt = null;
  const cur = () => qs[S.i];

  function bar() {
    const q = cur();
    return `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>${R[q.r].t}</b><span>${student ? esc(student.name) + ' · ' : ''}${G[g].l} · ${S.i + 1}/${qs.length}</span></div>${S.streak >= 2 ? `<span class="fire">🔥${S.streak}</span>` : ''}<div class="sc">${IC.star('#fff')}${S.score}</div></header><div class="pg">${qs.map((x, i) => `<i class="${i === S.i ? 'now' : x.ok === true ? 'ok' : x.ok === false ? 'no' : ''}"></i>`).join('')}</div>`;
  }

  /* when the clock runs out the question counts as wrong and the right answer is shown; answering in the first half earns ⚡ */
  function clockStart() { clockStop(); end = Date.now() + SEC * 1000; iv = setInterval(tick, 100); tick(); }
  function clockStop() { clearInterval(iv); iv = null; }
  function tick() {
    const rem = Math.max(0, end - Date.now()), f = rem / (SEC * 1000);
    const b = root.querySelector('#cl'), s = root.querySelector('#cs');
    if (b) { b.style.width = f * 100 + '%'; b.style.background = f > 0.5 ? 'var(--sky)' : f > 0.25 ? 'var(--or)' : 'var(--no)'; }
    if (s) s.textContent = rem > 0 ? Math.ceil(rem / 1000) + 's' : '⏰';
    if (rem <= 0) { clockStop(); const q = cur(); if (q && !S.lock) { q.late = true; finish(false, null); } }
  }
  function mascot(m) { S.msg = m; const b = root.querySelector('#bub'); if (b) b.innerHTML = `${m[0]}<small>${m[1]}</small>`; }

  function stickers(list) { return list.filter(q => q.ok).map((q, i) => `<span style="animation-delay:${i * 0.12}s">${A[q.k].e}</span>`).join(''); }

  function intro() {
    const q = cur(), r = R[q.r], n = qs.filter(x => x.r === q.r).length;
    const prev = S.i ? qs.slice(0, S.i).filter(x => x.r === qs[S.i - 1].r) : [];
    const won = prev.length ? `<div class="won"><b>Round done! · Tur bitti!</b> ${prev.filter(x => x.ok).length} / ${prev.length}<div class="stk">${stickers(prev) || '💪'}</div></div>` : '';
    root.innerHTML = bar() + `<section class="intro">${won}${student && !S.i ? `<p class="hello">${esc(student.name)}</p>` : ''}<div class="ic">${r.ic}</div><h2>${r.t}</h2><p class="tr">${r.tr}</p><p>${n} questions · ${SEC} seconds each · answer in ${SEC / 2}s for a ⚡ bonus · find the ✨ golden question!</p><p class="tr">${n} soru · her biri ${SEC} saniye · ${SEC / 2} saniyede cevapla, ⚡ kazan · ✨ altın soruyu bul!</p><button class="go" data-act="start">Go! <small>Başla!</small></button></section>`;
  }

  function optHtml(o, i) {
    return `<button class="opt" data-act="pick" data-i="${i}"><span class="key">${i + 1}</span>${o.e ? `<span class="oe">${o.e}</span>` : ''}${o.l ? `<span>${o.l}</span>` : ''}<span class="ot">${o.after}</span></button>`;
  }

  function play() {
    const q = cur(), m = S.msg || (q.gold ? ['Golden question! ×2', 'Altın soru! ×2'] : ['You can do it!', 'Yapabilirsin!']);
    const top = `<div class="top"><span class="mas" aria-hidden="true">🦁</span><div class="bub" id="bub">${m[0]}<small>${m[1]}</small></div><div class="clock"><div class="ct"><div id="cl" style="width:${q.late ? 0 : 100}%"></div></div><span id="cs">${q.late ? '⏰' : SEC + 's'}</span></div></div>`;
    let b = `${q.gold ? '<p class="goldtag">✨ Golden question · Altın soru ✨</p>' : ''}<p class="pr">${q.pr}</p><p class="tr">${q.tr}</p>`;
    if (q.box) b += `<div class="box">${q.box}<p class="rtr">${q.btr}</p></div>`;
    if (q.big) b += `<div class="big" id="mv">${q.big}</div>`;
    else if (q.word) b += `<div class="word">${q.word}</div>`;
    if (q.hear && (q.listen || q.auto || +g <= 3 || q.r === 'describe')) b += `<br><button class="hear" data-act="hear">${IC.spk}${q.listen ? 'Listen again' : 'Listen'}</button>`;
    b += `<div class="cap" id="cap"></div>`;
    if (q.home) b += `<div class="homes">${['pet', 'farm', 'wild'].map((t, i) => `<button class="home" data-act="sort" data-t="${t}"><span class="key">${i + 1}</span>${SV[t]}${H[t][0]}<small class="ot">${H[t][1]}</small></button>`).join('')}</div>`;
    else if (q.spell) b += `<div class="slots" id="slots">${q.word.split('').map((_, i) => { const t = q.sp[i]; return `<button class="slot ${t != null ? 'f' : ''}" data-act="unslot" data-i="${i}" aria-label="letter ${i + 1}">${t != null ? q.tiles[t] : ''}</button>`; }).join('')}</div><div class="tiles">${q.tiles.map((c, i) => `<button class="tile" data-act="tile" data-i="${i}" ${q.sp.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div><button class="del" data-act="back">⌫ Undo</button>`;
    else b += `<div class="opts n${q.opts.length} ${q.long ? 'long' : ''} ${q.img ? 'img' : ''} ${q.tf ? 'tf' : ''}" id="opts">${q.opts.map(optHtml).join('')}</div>`;
    b += `<div class="nx" id="nx"></div>`;
    root.innerHTML = bar() + `<main class="stage ${q.gold ? 'gold' : ''}">${top}${b}</main>`;
    if (iv) tick();
  }

  function enter() {
    S.lock = false; S.msg = null; play(); clockStart();
    const q = cur(); preloadAnimal(q.k);
    if (q.f === 'who') playAnimal(q.k, q.hear); else if (q.auto || +g <= 3) say(q.hear);
  }
  function next() {
    clearTimeout(nt); S.i++;
    if (S.i >= qs.length) return done();
    if (qs[S.i].r !== qs[S.i - 1].r) intro(); else enter();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function showNext() {
    const nx = root.querySelector('#nx');
    if (nx) nx.innerHTML = `<button class="go next" data-act="next" style="--d:${NEXT}s">Next ➜ <small>Devam</small><span class="fill"></span></button>`;
    clearTimeout(nt); nt = setTimeout(next, NEXT * 1000);
  }

  function finish(ok, el) {
    const q = cur(); q.fast = ok && end - Date.now() >= SEC * 500; clockStop(); q.ok = ok; S.lock = true;
    if (ok) { S.score++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    root.querySelector('.stage')?.classList.add('done');
    if (q.home) {
      root.querySelectorAll('.home').forEach(x => { if (x.dataset.t === A[q.k].t) x.classList.add('ok'); });
      if (el && !ok) el.classList.add('no');
      const mv = root.querySelector('#mv'), tg = root.querySelector(`.home[data-t="${A[q.k].t}"]`);
      if (mv && tg) {
        const r1 = mv.getBoundingClientRect(), r2 = tg.getBoundingClientRect();
        mv.style.animation = 'none';
        mv.style.transform = `translate(${r2.left + r2.width / 2 - (r1.left + r1.width / 2)}px,${r2.top - (r1.top + r1.height / 2)}px) scale(.35)`;
        mv.style.opacity = '.2';
      }
    } else if (q.spell) {
      const sl = root.querySelector('#slots');
      if (!ok) sl.querySelectorAll('.slot').forEach((x, i) => { x.textContent = q.word[i]; });
      sl.classList.add(ok ? 'ok' : 'no');
      root.querySelectorAll('.tile').forEach(x => { x.disabled = true; });
    } else {
      const box = root.querySelector('#opts'); box.classList.add('done');
      box.querySelectorAll('.opt').forEach((x, j) => { if (q.opts[j].ok) x.classList.add('ok'); });
      if (el && !ok) el.classList.add('no');
    }
    const cap = root.querySelector('#cap');
    if (cap) {
      cap.innerHTML = '';
      const m = document.createElement('div'); m.textContent = (q.late ? "⏰ Time's up! · Süre doldu! → " : ok ? (q.fast ? '⚡ ✓ ' : '✓ ') : '→ ') + q.cap;
      const t = document.createElement('div'); t.className = 'tr'; t.textContent = q.ctr;
      cap.append(m, t); cap.classList.toggle('bad', !ok);
    }
    const streakMsg = { 3: ['3 in a row!', 'Üst üste 3!'], 5: ['5 in a row!', 'Üst üste 5!'], 10: ['10 in a row! Wow!', 'Üst üste 10! Vay!'] }[S.streak];
    mascot(q.late ? ['Too slow! Next time!', 'Çok yavaş! Bir dahaki sefere!'] : ok ? (q.gold ? ['Golden! Double XP!', 'Altın! Çift XP!'] : streakMsg || one(CHEER)) : one(OOPS));
    const hb = root.querySelector('.bar');
    if (hb) {
      const sc = hb.querySelector('.sc'); sc.innerHTML = IC.star('#fff') + S.score;
      hb.querySelector('.fire')?.remove();
      if (S.streak >= 2) sc.insertAdjacentHTML('beforebegin', `<span class="fire">🔥${S.streak}</span>`);
    }
    const dot = root.querySelectorAll('.pg i')[S.i]; if (dot) dot.className = ok ? 'ok' : 'no';
    ok ? fx.ok() : fx.no();
    if (ok && q.gold) setTimeout(fx.coin, 300);
    setTimeout(() => { if (SOUNDQ.includes(q.f) && hasSound(q.k)) playAnimal(q.k).then(() => say(q.say)); else say(q.say); }, ok ? 350 : 450);
    showNext();
  }

  function done() {
    clockStop(); clearTimeout(nt);
    const right = qs.filter(q => q.ok), fast = right.filter(q => q.fast), late = qs.filter(q => q.late).length;
    const stats = { right: right.length, total: qs.length, fast: fast.length, best: S.best };
    const pct = right.length / qs.length, stars = pct >= 0.9 ? 3 : pct >= 0.65 ? 2 : pct > 0 ? 1 : 0;
    const rows = [...new Set(qs.map(q => q.r))].map(r => {
      const l = qs.filter(q => q.r === r);
      return { ic: R[r].ic, t: R[r].t, ok: l.filter(q => q.ok).length, n: l.length };
    });
    if (student) {
      student.score += right.length; student.fast += fast.length; student.best = Math.max(student.best, S.best);
      student.turns++; student.played = true; cls.cur = null; saveClass();
      return go('results', { mode: 'quiz', who: student.name, stars, score: `${right.length} / ${qs.length}`, sub: `⚡ ${fast.length} · 🔥 ${S.best}${late ? ` · ⏰ ${late}` : ''}`, rows, stickers: right.map(q => q.k), classTurn: true });
    }
    const xp = qs.reduce((s, q) => s + (q.ok ? (10 + (q.fast ? 5 : 0)) * (q.gold ? 2 : 1) : 0), 0);
    const res = award({ xp, right: right.map(q => q.k), fast: fast.map(q => q.k), mode: 'quiz', stats });
    go('results', { mode: 'quiz', stars, score: `${right.length} / ${qs.length}`, sub: `⚡ ${fast.length} fast · 🔥 ${S.best} in a row${late ? ` · ⏰ ${late} too slow` : ''}`, rows, stickers: right.map(q => q.k), res, box: pct >= 0.5, again: () => go('quiz', { g }) });
  }

  function choose(act, b) {
    const q = cur();
    if (act === 'pick') return finish(q.opts[+b.dataset.i].ok, b);
    if (act === 'sort') return finish(A[q.k].t === b.dataset.t, b);
  }

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act, q = cur();
    if (act === 'start') return enter();
    if (act === 'next') return next();
    if (act === 'hear') return q.f === 'who' ? playAnimal(q.k, q.hear) : say(q.hear);
    if (S.lock || !root.querySelector('.stage')) return;
    if (act === 'pick' || act === 'sort') return choose(act, b);
    if (act === 'tile') {
      q.sp.push(+b.dataset.i); play();
      if (q.sp.length === q.word.length) finish(q.sp.map(i => q.tiles[i]).join('') === q.word, null);
      return;
    }
    if (act === 'unslot') { const i = +b.dataset.i; if (i < q.sp.length) { q.sp.splice(i, 1); play(); } return; }
    if (act === 'back') { q.sp.pop(); play(); }
  };
  /* keyboard for interactive boards: 1-4 answer, Enter goes on */
  document.onkeydown = e => {
    if (e.key === 'Enter') { const b = root.querySelector('[data-act=next],[data-act=start]'); if (b) { e.preventDefault(); b.click(); } return; }
    const n = +e.key; if (!n || S.lock || !root.querySelector('.stage')) return;
    const btn = root.querySelectorAll('.opt,.home')[n - 1]; if (btn) btn.click();
  };

  intro();
  return () => { clockStop(); clearTimeout(nt); hush(); };
}
