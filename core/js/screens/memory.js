/* Memory match: turn two cards, match a picture with its English word (or another pair the game defines). */
import { IC, sh } from '../ui.js';
import { say, fx, hush } from '../audio.js';
import { award } from '../rewards.js';
import { go } from '../router.js';
import { pack } from '../pack.js';
import { log } from '../school.js';

export function memory(root, { g }) {
  const P = pack();
  g = String(g);
  const list = P.memoryPairs(g);   // [{k, lab, hint, kind}]
  const cards = sh(list.flatMap((p, id) => [{ id, pic: true, k: p.k }, { id, pic: false, ...p }]));
  const S = { open: [], got: new Set(), moves: 0, start: 0, lock: false };
  let timer = null;
  const secs = () => S.start ? Math.round((Date.now() - S.start) / 1000) : 0;
  const head = () => { const h = root.querySelector('#mh'); if (h) h.textContent = `Moves ${S.moves} · ${secs()}s · Pairs ${S.got.size / 2} / ${list.length}`; };

  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Memory match · Hafıza oyunu</b><span id="mh"></span></div></header>
  <main class="stage wide"><p class="pr">Find the pairs!</p><p class="tr">Eşleri bul! ${P.memoryHelp ? P.memoryHelp(g) : 'Match the picture with the English word.'}</p>
  <div class="mgrid">${cards.map((c, i) => `<button class="mc" data-i="${i}" aria-label="Card ${i + 1}"><span class="in"><span class="fr">?</span><span class="bk">${c.pic ? `<span class="me-e">${P.memoryPic ? P.memoryPic(c.k) : P.art(P.items[c.k].e)}</span>` : `<span class="me-t">${c.lab}</span>${c.hint ? `<small>${c.hint}</small>` : ''}`}</span></span></button>`).join('')}</div></main>`;
  head();

  function flip(i) {
    const c = cards[i], el = root.querySelector(`.mc[data-i="${i}"]`);
    if (S.lock || S.got.has(i) || S.open.includes(i)) return;
    if (!S.start) { S.start = Date.now(); timer = setInterval(head, 1000); }
    el.classList.add('up'); fx.flip();
    if (!c.pic) { if (c.kind === 'sound' && P.play) P.play(c.k, c.lab); else say(c.lab); }
    S.open.push(i);
    if (S.open.length < 2) return;
    S.moves++;
    const [a, b] = S.open, ca = cards[a], cb = cards[b];
    if (ca.id === cb.id && ca.pic !== cb.pic) {
      S.got.add(a); S.got.add(b); S.open = [];
      setTimeout(() => {
        [a, b].forEach(j => root.querySelector(`.mc[data-i="${j}"]`)?.classList.add('got'));
        fx.ok(); say((ca.pic ? cb : ca).sayMatch || P.nm(ca.k));
      }, 250);
      if (S.got.size === cards.length) setTimeout(end, 1200);
    } else {
      S.lock = true;
      setTimeout(() => { [a, b].forEach(j => root.querySelector(`.mc[data-i="${j}"]`)?.classList.remove('up')); S.open = []; S.lock = false; }, 1000);
    }
    head();
  }
  function end() {
    clearInterval(timer);
    const t = secs(), stars = S.moves <= list.length + 3 ? 3 : S.moves <= list.length * 2 ? 2 : 1;
    const keys = list.map(p => p.k);
    keys.forEach((k, i) => log({ g: P.id, m: 'memory', s: 'memory', f: list[i].kind, k, ok: stars >= 2 }));
    const res = award({ xp: list.length * 8 + stars * 10, right: keys, fast: stars === 3 ? keys : [], mode: 'memory', stats: { stars, secs: t } });
    go('results', { stars, score: `${S.moves} moves`, sub: `${t} seconds · ${list.length} pairs`, stickers: keys, res, box: stars >= 2, again: () => go('memory', { g }) });
  }
  root.onclick = e => { const b = e.target.closest('.mc'); if (b) flip(+b.dataset.i); };
  return () => { clearInterval(timer); hush(); };
}
