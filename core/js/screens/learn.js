/* Learn: look, listen and learn the words of your class before playing.
   One big card at a time: picture, English, Turkish, its group; tap to hear it. */
import { current } from '../school.js';
import { topBar, IC, esc } from '../ui.js';
import { say, hush } from '../audio.js';
import { go } from '../router.js';
import { pack } from '../pack.js';

export function learn(root, { g }) {
  const P = pack();
  g = String(g || current().grade);
  const keys = P.lvlKeys(+g).filter(k => P.items[k]);
  let groupBy = 'all', i = 0;
  const list = () => groupBy === 'all' ? keys : keys.filter(k => P.catOf(k) === groupBy);

  function draw() {
    const L = list(); if (i >= L.length) i = 0;
    const k = L[i], it = P.items[k];
    const cat = P.catOf(k) && P.cats[P.catOf(k)];
    root.innerHTML = topBar(`Learn · Öğren`, `${P.title} · ${P.G[g].l} · ${keys.length} words`) + `
    <section class="learnw">
      <div class="seg">${['all', ...P.catList].map(c => `<button class="${c === groupBy ? 'on' : ''}" data-act="grp" data-c="${c}">${c === 'all' ? 'All · Hepsi' : `${P.cats[c][0]} · ${P.cats[c][1]}`}</button>`).join('')}</div>
      <div class="lcard" data-act="say">
        ${P.learnPic ? P.learnPic(k) : `<span class="lpic">${P.art(it.e)}</span>`}
        <b class="len">${P.nm(k)}</b>
        <span class="ltr">${esc(it.n)}</span>
        ${cat ? `<span class="lcat">${cat[0]} · ${cat[1]}</span>` : ''}
        ${P.learnExtra ? P.learnExtra(k) : ''}
      </div>
      <div class="lnav"><button class="go alt" data-act="prev">◀</button><span>${i + 1} / ${L.length}</span><button class="go alt" data-act="next">▶</button></div>
      <div class="btns"><button class="hear" data-act="say">${IC.spk} Listen · Dinle</button>${P.play && P.hasSound && P.hasSound(k) ? `<button class="hear" data-act="snd">🔊 Real sound</button>` : ''}<button class="go" data-act="quiz">I'm ready: Quiz! <small>Hazırım</small></button></div>
      <div class="lstrip">${L.map((x, j) => `<button class="${j === i ? 'on' : ''}" data-act="jump" data-j="${j}" aria-label="${P.nm(x)}">${P.art(P.items[x].e)}</button>`).join('')}</div>
    </section>`;
  }
  function speak() { const k = list()[i]; say(P.sayLearn ? P.sayLearn(k) : P.nm(k)); }
  draw(); setTimeout(speak, 300);
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, L = list();
    if (a === 'say') speak();
    if (a === 'snd') P.play(L[i], '');
    if (a === 'next') { i = (i + 1) % L.length; draw(); speak(); }
    if (a === 'prev') { i = (i - 1 + L.length) % L.length; draw(); speak(); }
    if (a === 'jump') { i = +b.dataset.j; draw(); speak(); }
    if (a === 'grp') { groupBy = b.dataset.c; i = 0; draw(); speak(); }
    if (a === 'quiz') go('quiz', { g });
  };
  document.onkeydown = e => {
    if (e.key === 'ArrowRight') root.querySelector('[data-act=next]')?.click();
    if (e.key === 'ArrowLeft') root.querySelector('[data-act=prev]')?.click();
  };
  return () => hush();
}
