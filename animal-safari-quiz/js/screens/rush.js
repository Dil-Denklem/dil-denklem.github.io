/* Animal Rush: animals fall from the sky. Send each one home (pet, farm or wild) before it lands.
   Faster and faster; 3 hearts; 60 seconds; combos multiply the points. */
import { A, nm, G, H, SV, IC } from '../data.js';
import { lvlKeys, one } from '../questions.js';
import { say, fx, hush } from '../audio.js';
import { award } from '../rewards.js';
import { current } from '../store.js';
import { go } from '../router.js';

const TIME = 60;

export function rush(root, { g }) {
  g = String(g);
  const P = lvlKeys(+g), words = +g >= 4;
  const S = { score: 0, streak: 0, best: 0, hearts: 3, t: TIME, k: null, word: false, y: 0, speed: 0.2, right: [], fast: [], run: false, lastT: 0 };
  let raf = 0, fb = 0;
  const best = current().best.rush || 0;
  const combo = () => Math.min(5, 1 + Math.floor(S.streak / 3));

  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Animal Rush · Hayvan koşusu</b><span>${G[g].l} · best ${best}</span></div></header>
  <main class="rush">
    <div class="hud"><span class="hs" id="sc">0</span><span class="hc" id="co">×1</span><span class="hh" id="he">❤️❤️❤️</span><div class="ht"><div id="tb"></div></div></div>
    <div class="field" id="field"><div class="faller" id="fl"></div><div class="fmsg" id="fm"></div>
      <div class="startbox" id="sb"><div class="ic">🏃</div><h2>Animal Rush</h2><p>Send each animal home before it lands!</p><p class="tr">Her hayvanı yere düşmeden evine gönder!</p><p class="tr">Keys: 1 2 3 or ← ↓ →</p><button class="go" data-act="go">Start! <small>Başla!</small></button></div>
    </div>
    <div class="homes rh">${['pet', 'farm', 'wild'].map((t, i) => `<button class="home" data-act="h" data-t="${t}"><span class="key">${i + 1}</span>${SV[t]}${H[t][0]}<small>${H[t][1]}</small></button>`).join('')}</div>
  </main>`;
  const field = root.querySelector('#field'), fl = root.querySelector('#fl');

  function hud() {
    root.querySelector('#sc').textContent = S.score;
    root.querySelector('#co').textContent = '×' + combo();
    root.querySelector('#he').textContent = '❤️'.repeat(S.hearts) + '🤍'.repeat(3 - S.hearts);
    root.querySelector('#tb').style.width = (S.t / TIME * 100) + '%';
  }
  function msg(t, good) {
    const m = root.querySelector('#fm'); m.textContent = t; m.className = 'fmsg show ' + (good ? 'good' : 'bad');
    clearTimeout(fb); fb = setTimeout(() => { m.className = 'fmsg'; }, 900);
  }
  function spawn() {
    let k; do { k = one(P); } while (k === S.k && P.length > 1);
    S.k = k; S.y = 0; S.word = words && Math.random() < 0.35;
    fl.className = 'faller' + (S.word ? ' w' : '');
    fl.textContent = S.word ? nm(k) : A[k].e;
  }
  function flash(t, cls) {
    const b = root.querySelector(`.home[data-t="${t}"]`); if (!b) return;
    b.classList.add(cls); setTimeout(() => b.classList.remove(cls), 450);
  }
  function hit(t) {
    if (!S.run || !S.k) return;
    const k = S.k, ok = A[k].t === t;
    if (ok) {
      S.streak++; S.best = Math.max(S.best, S.streak);
      const pts = 10 * combo(); S.score += pts;
      S.right.push(k); if (S.y < 0.5) S.fast.push(k);
      S.speed = Math.min(0.62, S.speed * 1.045);
      flash(t, 'ok'); fx.ok(); if (S.streak % 3 === 0) setTimeout(fx.coin, 120);
      msg(`+${pts} ${S.word ? A[k].e : nm(k)}`, true);
    } else miss(k, t);
    hud();
    if (S.run) spawn();
  }
  function miss(k, t) {
    S.hearts--; S.streak = 0; fx.no();
    if (t) flash(t, 'no');
    flash(A[k].t, 'ok');
    msg(`${nm(k)} → ${H[A[k].t][0]}`, false);
    say(`${nm(k)}. ${H[A[k].t][0]}!`);
    if (S.hearts <= 0) end();
  }
  function loop(now) {
    if (!S.run) return;
    const dt = Math.min(0.1, (now - S.lastT) / 1000 || 0); S.lastT = now;
    S.t -= dt; S.y += S.speed * dt;
    const h = field.clientHeight - fl.offsetHeight;
    fl.style.transform = `translate(-50%, ${Math.max(0, S.y * h)}px)`;
    if (S.y >= 1) { const k = S.k; miss(k, null); if (S.run) spawn(); }
    if (S.t <= 0) { S.t = 0; end(); }
    hud();
    if (S.run) raf = requestAnimationFrame(loop);
  }
  function start() {
    root.querySelector('#sb').remove();
    S.run = true; spawn(); hud();
    S.lastT = performance.now(); raf = requestAnimationFrame(loop);
  }
  function end() {
    if (!S.run) return;
    S.run = false; cancelAnimationFrame(raf); fl.textContent = '';
    const stars = S.score >= 150 ? 3 : S.score >= 80 ? 2 : S.score > 0 ? 1 : 0;
    const res = award({ xp: Math.round(S.score / 4), right: [...new Set(S.right)], fast: [...new Set(S.fast)], mode: 'rush', stats: { rush: S.score, best: S.best } });
    const record = S.score > best && best > 0;
    setTimeout(() => go('results', { mode: 'rush', stars, title: record ? ['New record!', 'Yeni rekor!'] : null, score: `${S.score} points`, sub: `${S.right.length} sorted · 🔥 ${S.best} in a row · best ${Math.max(best, S.score)}`, stickers: [...new Set(S.right)].slice(0, 20), res, box: stars >= 2, again: () => go('rush', { g }) }), 700);
  }

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'go') start();
    if (b.dataset.act === 'h') hit(b.dataset.t);
  };
  document.onkeydown = e => {
    const t = { '1': 'pet', '2': 'farm', '3': 'wild', ArrowLeft: 'pet', ArrowDown: 'farm', ArrowRight: 'wild' }[e.key];
    if (e.key === 'Enter' && !S.run && root.querySelector('#sb')) { e.preventDefault(); start(); return; }
    if (t) { e.preventDefault(); hit(t); }
  };
  return () => { S.run = false; cancelAnimationFrame(raf); clearTimeout(fb); hush(); };
}
