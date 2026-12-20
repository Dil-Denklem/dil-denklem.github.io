/* The quiz engine shared by every game.
   Question fields it understands (made by each game's questions.js):
   pr/tr prompt and Turkish help · box text box (btr its Turkish, shown after) · big picture · word big word
   svg picture (body); with tap, the student touches the part named q.part · scene two pictures placed by a preposition
   opts answer options [{l,e,after,ok}] (tf, long, img change the layout) · home: sort into P.cats, answer q.cat
   tiles + word + join: build the answer from tiles (letters for spelling, words for sentences)
   cap/ctr answer and its Turkish · say spoken after · hear/auto/listen spoken prompt · tip rule shown after (grammar)
   skill/f/k/lv: what the teacher area records */
import { SEC, NEXT, IC, CHEER, OOPS, esc, one } from '../ui.js';
import { say, fx, hush } from '../audio.js';
import { go } from '../router.js';
import { pack } from '../pack.js';
import { session, saveSession, student, log } from '../school.js';
import { award } from '../rewards.js';

const SCENE = {
  in: 'left:50%;top:58%;transform:translate(-50%,-50%) scale(.55);z-index:2',
  on: 'left:50%;top:6%;transform:translateX(-50%)',
  under: 'left:50%;bottom:-6%;transform:translateX(-50%) scale(.8)',
  'next to': 'left:80%;top:38%;transform:translateX(-50%)',
  behind: 'left:62%;top:14%;transform:translateX(-50%) scale(.8);z-index:0;opacity:.85',
  'in front of': 'left:42%;top:46%;transform:translateX(-50%) scale(1.05);z-index:3'
};

export function quiz(root, params) {
  const P = pack();
  const g = String(params.g || '2');
  const mode = params.mode || (params.turn != null ? 'class' : 'quiz');
  const qs = params.qs || P.build(+g, params.plan);
  if (!params.noGold) for (const r of new Set(qs.map(q => q.r))) {
    const idx = qs.map((q, i) => (q.r === r && i > 0 ? i : -1)).filter(i => i >= 0);
    if (idx.length) qs[one(idx)].gold = true;
  }
  const sess = params.turn != null ? session(P.id) : null;
  const turn = sess ? sess.s.find(x => x.id === params.turn) : null;
  const S = { i: 0, score: 0, streak: 0, best: 0, lock: false, msg: null };
  let iv = null, end = 0, dur = SEC * 1000, nt = null;
  const cur = () => qs[S.i];
  const R = k => k === 'review' ? { t: 'Fix your mistakes', tr: 'Hatalarını düzelt: yanlış yaptığın soruları tekrar dene', ic: '🔁' } : P.R[k] || { t: k, tr: '', ic: '⭐' };
  const pic = e => P.art(e);

  function bar() {
    const q = cur();
    return `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>${R(q.r).t}</b><span>${turn ? esc(turn.name) + ' · ' : ''}${params.sub || (P.G[g] ? P.G[g].l : '')} · ${S.i + 1}/${qs.length}</span></div>${S.streak >= 2 ? `<span class="fire">🔥${S.streak}</span>` : ''}<div class="sc">${IC.star('#fff')}${S.score}</div></header><div class="pg">${qs.map((x, i) => `<i class="${i === S.i ? 'now' : x.ok === true ? 'ok' : x.ok === false ? 'no' : ''}"></i>`).join('')}</div>`;
  }

  /* when the clock runs out the question counts as wrong; answering in the first half earns ⚡ */
  function clockStart(sec) { clockStop(); dur = sec * 1000; end = Date.now() + dur; iv = setInterval(tick, 100); tick(); }
  function clockStop() { clearInterval(iv); iv = null; }
  function tick() {
    const rem = Math.max(0, end - Date.now()), f = rem / dur;
    const b = root.querySelector('#cl'), s = root.querySelector('#cs');
    if (b) { b.style.width = f * 100 + '%'; b.style.background = f > 0.5 ? 'var(--sky)' : f > 0.25 ? 'var(--or)' : 'var(--no)'; }
    if (s) s.textContent = rem > 0 ? Math.ceil(rem / 1000) + 's' : '⏰';
    if (rem <= 0) { clockStop(); const q = cur(); if (q && !S.lock) { q.late = true; finish(false, null); } }
  }
  function mascot(m) { S.msg = m; const b = root.querySelector('#bub'); if (b) b.innerHTML = `${m[0]}<small>${m[1]}</small>`; }
  const stickers = list => list.filter(q => q.ok && P.items && P.items[q.k]).map((q, i) => `<span style="animation-delay:${i * 0.12}s">${pic(P.items[q.k].e)}</span>`).join('');

  function intro() {
    const q = cur(), r = R(q.r), n = qs.filter(x => x.r === q.r).length, sec = q.sec || SEC;
    const prev = S.i ? qs.slice(0, S.i).filter(x => x.r === qs[S.i - 1].r) : [];
    const won = prev.length ? `<div class="won"><b>Round done! · Tur bitti!</b> ${prev.filter(x => x.ok).length} / ${prev.length}<div class="stk">${stickers(prev) || '💪'}</div></div>` : '';
    root.innerHTML = bar() + `<section class="intro">${won}${turn && !S.i ? `<p class="hello">${esc(turn.name)}</p>` : ''}<div class="ic">${r.ic}</div><h2>${r.t}</h2><p class="tr">${r.tr}</p>${r.rule ? `<p class="rule">${r.rule}</p><p class="tr">${r.ruleTr || ''}</p>` : ''}<p>${n} questions · ${sec} seconds each · answer fast for a ⚡ bonus${params.noGold ? '' : ' · find the ✨ golden question!'}</p><p class="tr">${n} soru · her biri ${sec} saniye</p><button class="go" data-act="start">Go! <small>Başla!</small></button></section>`;
  }

  const optHtml = (o, i) => `<button class="opt" data-act="pick" data-i="${i}"><span class="key">${i + 1}</span>${o.e ? `<span class="oe">${pic(o.e)}</span>` : ''}${o.l ? `<span>${o.l}</span>` : ''}${o.after ? `<span class="ot">${o.after}</span>` : ''}</button>`;
  const sceneHtml = sc => `<div class="scene"><span class="sb">${sc.b}</span><span class="sa" style="${SCENE[sc.rel] || ''}">${sc.a}</span></div>`;

  function play() {
    const q = cur(), m = S.msg || (q.gold ? ['Golden question! ×2', 'Altın soru! ×2'] : ['You can do it!', 'Yapabilirsin!']);
    const top = `<div class="top"><span class="mas" aria-hidden="true">${P.mascot || '🦁'}</span><div class="bub" id="bub">${m[0]}<small>${m[1]}</small></div><div class="clock"><div class="ct"><div id="cl" style="width:${q.late ? 0 : 100}%"></div></div><span id="cs">${q.late ? '⏰' : (q.sec || SEC) + 's'}</span></div></div>`;
    let b = `${q.gold ? '<p class="goldtag">✨ Golden question · Altın soru ✨</p>' : ''}<p class="pr">${q.pr}</p><p class="tr">${q.tr || ''}</p>`;
    if (q.box) b += `<div class="box">${q.box}${q.btr ? `<p class="rtr">${q.btr}</p>` : ''}</div>`;
    if (q.scene) b += sceneHtml(q.scene);
    if (q.count) b += `<div class="many n${q.count.n}" id="mv" aria-label="${q.count.n} pictures">${Array.from({ length: q.count.n }, (_, i) => `<span style="animation-delay:${i * 0.08}s">${pic(q.count.e)}</span>`).join('')}</div>`;
    else if (q.paint) b += `<svg class="defs" aria-hidden="true" width="0" height="0"><filter id="tint" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${q.paint.m}"/></filter></svg><div class="big paint" id="mv"><span style="filter:url(#tint)">${pic(q.paint.e)}</span></div>`;
    else if (q.svg) b += `<div class="svgq ${q.tap ? 'tap' : ''}" id="svgq">${q.svg}</div>`;
    else if (q.big) b += `<div class="big" id="mv">${pic(q.big)}</div>`;
    else if (q.word && !q.tiles) b += `<div class="word">${q.word}</div>`;
    if (q.hear && (q.listen || q.auto || +g <= 3 || params.speakAll)) b += `<br><button class="hear" data-act="hear">${IC.spk}${q.listen ? 'Listen again' : 'Listen'}</button>`;
    b += `<div class="cap" id="cap"></div>`;
    if (q.home) {
      const cats = q.cats || P.catList;
      b += `<div class="homes n${cats.length}">${cats.map((t, i) => `<button class="home" data-act="sort" data-t="${t}"><span class="key">${i + 1}</span><span class="hi">${P.cats[t][2]}</span>${P.cats[t][0]}<small class="ot">${P.cats[t][1]}</small></button>`).join('')}</div>`;
    } else if (q.tiles) {
      const words = q.join === ' ';
      b += `<div class="slots ${words ? 'words' : ''}" id="slots">${words
        ? `<div class="sentence">${q.sp.map(i => `<button class="wtile f" data-act="unslot" data-i="${q.sp.indexOf(i)}">${q.tiles[i]}</button>`).join('') || '<span class="hint">Tap the words in order · Kelimelere sırayla dokun</span>'}</div>`
        : q.word.split('').map((_, i) => { const t = q.sp[i]; return `<button class="slot ${t != null ? 'f' : ''}" data-act="unslot" data-i="${i}" aria-label="letter ${i + 1}">${t != null ? q.tiles[t] : ''}</button>`; }).join('')}</div>
        <div class="tiles ${words ? 'words' : ''}">${q.tiles.map((c, i) => `<button class="${words ? 'wtile' : 'tile'}" data-act="tile" data-i="${i}" ${q.sp.includes(i) ? 'disabled' : ''}>${c}</button>`).join('')}</div><button class="del" data-act="back">⌫ Undo</button>`;
    } else if (q.opts) {
      b += `<div class="opts n${q.opts.length} ${q.long ? 'long' : ''} ${q.img ? 'img' : ''} ${q.tf ? 'tf' : ''}" id="opts">${q.opts.map(optHtml).join('')}</div>`;
    }
    b += `<div class="tipbox" id="tip"></div><div class="nx" id="nx"></div>`;
    root.innerHTML = bar() + `<main class="stage ${q.gold ? 'gold' : ''}">${top}${b}</main>`;
    if (iv) tick();
  }

  function speakPrompt(q) {
    if (q.f === 'who' && P.play) return P.play(q.k, q.hear);
    if (q.hear && (q.auto || q.listen || +g <= 3 || params.speakAll)) say(q.hear);
  }
  function enter() { S.lock = false; S.msg = null; play(); clockStart(cur().sec || SEC); const q = cur(); if (P.preload) P.preload(q.k); speakPrompt(q); }
  function next() {
    clearTimeout(nt); S.i++;
    if (S.i >= qs.length) {
      /* optional (params.review): the questions answered wrong come back once at the end */
      if (S.rev == null && params.review) {
        const wrong = qs.filter(q => q.ok === false);
        if (wrong.length) {
          S.rev = qs.length;
          for (const q of wrong.slice(0, 8)) qs.push(Object.assign({}, q, { r: 'review', rev: true, ok: undefined, late: false, fast: false, gold: false, sp: q.tiles ? [] : q.sp, opts: q.opts ? [...q.opts].sort(() => Math.random() - 0.5) : q.opts }));
          return intro();
        }
      }
      return done();
    }
    if (qs[S.i].r !== qs[S.i - 1].r) intro(); else enter();
    try { window.scrollTo(0, 0); } catch (e) {}
  }
  function showNext() {
    const nx = root.querySelector('#nx');
    const wait = cur().tip ? NEXT + 3 : NEXT;
    if (nx) nx.innerHTML = `<button class="go next" data-act="next" style="--d:${wait}s">Next ➜ <small>Devam</small><span class="fill"></span></button>`;
    clearTimeout(nt); nt = setTimeout(next, wait * 1000);
  }

  function finish(ok, el) {
    const q = cur(); q.fast = ok && end - Date.now() >= dur / 2; clockStop(); q.ok = ok; S.lock = true;
    if (ok) { if (!q.rev) S.score++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    root.querySelector('.stage')?.classList.add('done');
    if (q.home) {
      root.querySelectorAll('.home').forEach(x => { if (x.dataset.t === q.cat) x.classList.add('ok'); });
      if (el && !ok) el.classList.add('no');
      const mv = root.querySelector('#mv'), tg = root.querySelector(`.home[data-t="${q.cat}"]`);
      if (mv && tg) {
        const r1 = mv.getBoundingClientRect(), r2 = tg.getBoundingClientRect();
        mv.style.animation = 'none';
        mv.style.transform = `translate(${r2.left + r2.width / 2 - (r1.left + r1.width / 2)}px,${r2.top - (r1.top + r1.height / 2)}px) scale(.35)`;
        mv.style.opacity = '.2';
      }
    } else if (q.tiles) {
      const sl = root.querySelector('#slots');
      if (q.join === ' ') { if (!ok) sl.innerHTML = `<div class="sentence">${q.word.split(' ').map(w => `<span class="wtile f">${w}</span>`).join('')}</div>`; }
      else if (!ok) sl.querySelectorAll('.slot').forEach((x, i) => { x.textContent = q.word[i]; });
      sl.classList.add(ok ? 'ok' : 'no');
      root.querySelectorAll('.tile,.wtile').forEach(x => { x.disabled = true; });
    } else if (q.tap) {
      root.querySelectorAll(`#svgq [data-part="${q.part}"]`).forEach(x => x.classList.add('hit-ok'));
      if (el && !ok) root.querySelectorAll(`#svgq [data-part="${el.dataset.part}"]`).forEach(x => x.classList.add('hit-no'));
    } else if (q.opts) {
      const box = root.querySelector('#opts'); box.classList.add('done');
      box.querySelectorAll('.opt').forEach((x, j) => { if (q.opts[j].ok) x.classList.add('ok'); });
      if (el && !ok) el.classList.add('no');
    }
    const cap = root.querySelector('#cap');
    if (cap) {
      cap.innerHTML = '';
      const m = document.createElement('div'); m.textContent = (q.late ? "⏰ Time's up! · Süre doldu! → " : ok ? (q.fast ? '⚡ ✓ ' : '✓ ') : '→ ') + q.cap;
      const t = document.createElement('div'); t.className = 'tr'; t.textContent = q.ctr || '';
      cap.append(m, t); cap.classList.toggle('bad', !ok);
    }
    if (q.tip) { const tb = root.querySelector('#tip'); tb.innerHTML = `<b>💡 ${q.tip[0]}</b><small>${q.tip[1] || ''}</small>`; tb.classList.add('show'); }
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
    setTimeout(() => { if (P.play && P.soundForms.includes(q.f)) P.play(q.k).then(() => say(q.say)); else say(q.say); }, ok ? 350 : 450);
    log({ g: P.id, m: q.rev ? 'review' : mode, s: q.skill || (P.SK && P.SK[q.f]) || q.r, f: q.f, k: q.k, ok, ...(q.late ? { late: 1 } : {}), ...(q.lv ? { x: q.lv } : {}) });
    showNext();
  }

  function done() {
    clockStop(); clearTimeout(nt);
    const main = S.rev != null ? qs.slice(0, S.rev) : qs, fixed = S.rev != null ? qs.slice(S.rev).filter(q => q.ok).length : 0;
    const right = main.filter(q => q.ok), fast = right.filter(q => q.fast), late = main.filter(q => q.late).length;
    const stats = { right: right.length, total: main.length, fast: fast.length, best: S.best, fixed };
    const pct = right.length / main.length, stars = pct >= 0.9 ? 3 : pct >= 0.65 ? 2 : pct > 0 ? 1 : 0;
    const rows = [...new Set(qs.map(q => q.r))].map(r => {
      const l = qs.filter(q => q.r === r);
      return { ic: R(r).ic, t: R(r).t, ok: l.filter(q => q.ok).length, n: l.length };
    });
    const summary = { qs: main, right, fast, late, stats, pct, stars, rows, fixed };
    if (params.onDone) return params.onDone(summary);
    if (turn) {
      turn.score += right.length; turn.fast += fast.length; turn.best = Math.max(turn.best, S.best);
      turn.turns++; turn.played = true; sess.cur = null; saveSession();
      return go('results', { stars, who: turn.name, score: `${right.length} / ${main.length}`, sub: `⚡ ${fast.length} · 🔥 ${S.best}${late ? ` · ⏰ ${late}` : ''}`, rows, stickers: right.map(q => q.k), classTurn: true });
    }
    const xp = main.reduce((s, q) => s + (q.ok ? (10 + (q.fast ? 5 : 0)) * (q.gold ? 2 : 1) : 0), 0) + fixed * 5;
    const res = award({ xp, right: right.map(q => q.k), fast: fast.map(q => q.k), mode: 'quiz', stats });
    go('results', { stars, score: `${right.length} / ${main.length}`, sub: `⚡ ${fast.length} fast · 🔥 ${S.best} in a row${late ? ` · ⏰ ${late} too slow` : ''}${S.rev != null ? ` · 🔁 ${fixed} fixed` : ''}`, rows, stickers: right.map(q => q.k), res, box: pct >= 0.5 && !!P.items, again: () => go('quiz', { g }) });
  }

  root.onclick = e => {
    const b = e.target.closest('[data-act],[data-part]'); if (!b) return;
    const q = cur();
    if (b.dataset.part) { if (!S.lock && q.tap && root.querySelector('.stage')) finish((q.accept || [q.part]).includes(b.dataset.part), b); return; }
    const act = b.dataset.act;
    if (act === 'start') return enter();
    if (act === 'next') return next();
    if (act === 'hear') return speakPrompt(Object.assign({}, q, { auto: true }));
    if (S.lock || !root.querySelector('.stage')) return;
    if (act === 'pick') return finish(q.opts[+b.dataset.i].ok, b);
    if (act === 'sort') return finish(b.dataset.t === q.cat, b);
    if (act === 'tile') {
      q.sp.push(+b.dataset.i); play();
      const need = q.join === ' ' ? q.tiles.length : q.word.length;
      if (q.sp.length === need) finish(q.sp.map(i => q.tiles[i]).join(q.join || '') === q.word, null);
      return;
    }
    if (act === 'unslot') { const i = +b.dataset.i; if (i < q.sp.length) { q.sp.splice(i, 1); play(); } return; }
    if (act === 'back') { q.sp.pop(); play(); }
  };
  /* keyboard for interactive boards: 1-5 answer, Enter goes on */
  document.onkeydown = e => {
    if (e.key === 'Enter') { const b = root.querySelector('[data-act=next],[data-act=start]'); if (b) { e.preventDefault(); b.click(); } return; }
    const n = +e.key; if (!n || S.lock || !root.querySelector('.stage')) return;
    const btn = root.querySelectorAll('.opt,.home')[n - 1]; if (btn) btn.click();
  };

  intro();
  return () => { clockStop(); clearTimeout(nt); hush(); };
}
