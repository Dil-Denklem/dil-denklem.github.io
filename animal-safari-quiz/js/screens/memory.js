/* Memory match: turn two cards, match a picture with its English word (or its baby, sound or verb). */
import { A, nm, G, IC } from '../data.js';
import { lvlKeys, sh, ka, an } from '../questions.js';
import { say, fx, hush, playAnimal, hasSound } from '../audio.js';
import { award } from '../rewards.js';
import { go } from '../router.js';

const HINT = { word: '', baby: 'baby', sound: 'says', verb: 'it…' };

export function memory(root, { g }) {
  g = String(g);
  const pairs = +g <= 3 ? 6 : 8;
  const kinds = { 2: ['word'], 3: ['word', 'word', 'baby'], 4: ['word', 'baby', 'sound'], 5: ['word', 'baby', 'sound', 'verb'] }[g];
  const label = (k, kind) => kind === 'word' ? nm(k) : kind === 'baby' ? A[k].baby : kind === 'sound' ? A[k].snd : A[k].v;
  const fits = (k, kind) => kind === 'word' || (kind === 'baby' && A[k].baby) || (kind === 'sound' && A[k].snd) || (kind === 'verb' && A[k].v);

  /* pick animals whose labels are all different (two animals that both "squeak" would be unfair) */
  const list = [], seen = new Set();
  for (const k of sh(lvlKeys(+g))) {
    if (list.length >= pairs) break;
    const kind = sh(kinds).find(kd => fits(k, kd)) || 'word';
    const lab = label(k, kind);
    if (seen.has(lab)) continue;
    seen.add(lab); list.push({ k, kind, lab });
  }
  const cards = sh(list.flatMap((p, id) => [{ id, pic: true, k: p.k }, { id, pic: false, k: p.k, lab: p.lab, kind: p.kind }]));
  const S = { open: [], got: new Set(), moves: 0, start: 0, lock: false };
  let timer = null;

  const secs = () => S.start ? Math.round((Date.now() - S.start) / 1000) : 0;
  function head() {
    const h = root.querySelector('#mh');
    if (h) h.textContent = `Moves ${S.moves} · ${secs()}s · Pairs ${S.got.size / 2} / ${list.length}`;
  }

  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Memory match · Hafıza oyunu</b><span id="mh"></span></div></header>
  <main class="stage wide"><p class="pr">Find the pairs!</p><p class="tr">Eşleri bul! Match the picture with the English word${+g >= 3 ? ', the baby' : ''}${+g >= 4 ? ' or the sound' : ''}.</p>
  <div class="mgrid c${cards.length === 12 ? 3 : 4}">${cards.map((c, i) => `<button class="mc" data-i="${i}" aria-label="Card ${i + 1}"><span class="in"><span class="fr">?</span><span class="bk">${c.pic ? `<span class="me-e">${A[c.k].e}</span>` : `<span class="me-t">${c.lab}</span>${HINT[c.kind] ? `<small>${HINT[c.kind]}</small>` : ''}`}</span></span></button>`).join('')}</div></main>`;
  head();

  function flip(i) {
    const c = cards[i], el = root.querySelector(`.mc[data-i="${i}"]`);
    if (S.lock || S.got.has(i) || S.open.includes(i)) return;
    if (!S.start) { S.start = Date.now(); timer = setInterval(head, 1000); }
    el.classList.add('up'); fx.flip();
    if (!c.pic) { if (c.kind === 'sound' && hasSound(c.k)) playAnimal(c.k, c.lab); else say(c.lab); }
    S.open.push(i);
    if (S.open.length < 2) return;
    S.moves++;
    const [a, b] = S.open, ca = cards[a], cb = cards[b];
    if (ca.id === cb.id && ca.pic !== cb.pic) {
      S.got.add(a); S.got.add(b); S.open = [];
      setTimeout(() => {
        [a, b].forEach(j => root.querySelector(`.mc[data-i="${j}"]`)?.classList.add('got'));
        fx.ok(); say(ca.kind === 'baby' || cb.kind === 'baby' ? `A baby ${nm(ca.k)} is ${an(A[ca.k].baby)} ${A[ca.k].baby}!` : `${ka(ca.k)}!`);
      }, 250);
      if (S.got.size === cards.length) setTimeout(end, 1200);
    } else {
      S.lock = true;
      setTimeout(() => {
        [a, b].forEach(j => root.querySelector(`.mc[data-i="${j}"]`)?.classList.remove('up'));
        S.open = []; S.lock = false;
      }, 1000);
    }
    head();
  }

  function end() {
    clearInterval(timer);
    const t = secs(), stars = S.moves <= list.length + 3 ? 3 : S.moves <= list.length * 2 ? 2 : 1;
    const keys = list.map(p => p.k);
    const res = award({ xp: list.length * 8 + stars * 10, right: keys, fast: stars === 3 ? keys : [], mode: 'memory', stats: { stars, secs: t } });
    go('results', { mode: 'memory', stars, score: `${S.moves} moves`, sub: `${t} seconds · ${list.length} pairs`, stickers: keys, res, box: stars >= 2, again: () => go('memory', { g }) });
  }

  root.onclick = e => { const b = e.target.closest('.mc'); if (b) flip(+b.dataset.i); };
  return () => { clearInterval(timer); hush(); };
}
