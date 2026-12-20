/* Album: one card per word. Answer right to find a card; answer fast 3 times to make it golden.
   Words of higher classes stay locked. The Badges tab lists every badge. */
import { current } from '../school.js';
import { BADGES, cardsOf } from '../rewards.js';
import { esc, topBar, IC } from '../ui.js';
import { say } from '../audio.js';
import { pack } from '../pack.js';

export function album(root) {
  const P = pack(), s = current(), g = +s.grade, cards = cardsOf(s, P.id);
  const keys = Object.keys(P.items).sort((a, b) => P.items[a].g - P.items[b].g || P.nm(a).localeCompare(P.nm(b)));
  const mine = keys.filter(k => P.items[k].g <= g);
  const owned = mine.filter(k => cards[k] && cards[k].n).length;
  let tab = 'cards';

  function draw() {
    const nb = Object.keys(s.badges).length;
    root.innerHTML = topBar(`${P.title} album · Albüm`, `${esc(s.name)} · ${owned} / ${mine.length} cards · 🏅 ${nb} / ${BADGES.length}`) + `
    <section class="albumw">
      <div class="seg tabs"><button class="${tab === 'cards' ? 'on' : ''}" data-act="tab" data-t="cards">🃏 Cards · Kartlar</button><button class="${tab === 'badges' ? 'on' : ''}" data-act="tab" data-t="badges">🏅 Badges · Rozetler</button></div>
      ${tab === 'cards' ? `
      <div class="abar"><div style="width:${owned / Math.max(1, mine.length) * 100}%"></div></div>
      <p class="tr">Answer right to find a card · answer fast 3 times to make it ✨ golden.</p>
      <div class="cards">${keys.map(k => {
        const a = P.items[k], c = cards[k];
        if (a.g > g) return `<div class="acard lock"><span class="ae">🔒</span><small>${P.G[a.g] ? P.G[a.g].l : ''}</small></div>`;
        if (!c || !c.n) return `<div class="acard none"><span class="ae sil">${P.art(a.e)}</span><b>?</b></div>`;
        return `<button class="acard ${c.gold ? 'gold' : ''} t-${P.catOf(k) || ''}" data-act="card" data-k="${k}"><span class="ae">${P.art(a.e)}</span><b>${P.nm(k)}</b><small>${esc(a.n)}</small><i class="cnt">${c.gold ? '✨' : '×' + c.n}</i></button>`;
      }).join('')}</div>${P.albumCredits || ''}`
      : `<div class="blist">${BADGES.map(b => `<div class="badge ${s.badges[b.id] ? 'got' : ''}"><i>${s.badges[b.id] ? b.ic : '🔒'}</i><span><b>${b.t}</b><small>${b.tr} · ${b.d}</small></span></div>`).join('')}</div>`}
    </section>`;
  }
  function detail(k) {
    const a = P.items[k], c = cards[k], cat = P.cats[P.catOf(k)];
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="cardview ${c.gold ? 'gold' : ''}" role="dialog" aria-modal="true"><span class="ae">${P.art(a.e)}</span><h3>${P.nm(k)}</h3><p class="tr">${esc(a.n)}${cat ? ` · ${cat[0]} / ${cat[1]}` : ''}</p>
      ${a.d ? `<p class="cv-d">“${a.d}”</p><p class="tr">${a.dt || ''}</p>` : ''}
      ${P.albumExtra(k)}
      <p class="tr">Right ×${c.n} · ⚡ ${Math.min(c.f || 0, 3)} / 3 ${c.gold ? '✨ golden' : 'for gold'}</p>
      <div class="btns"><button class="go" data-a="say">${IC.spk} Listen</button>${P.play && P.hasSound && P.hasSound(k) ? `<button class="go" data-a="snd">🔊 Sound</button>` : ''}<button class="go alt" data-a="close">Close</button></div></div>`;
    m.addEventListener('click', e => {
      const x = e.target.closest('[data-a]')?.dataset.a;
      if (x === 'say') say(`${P.nm(k)}. ${a.d || ''}`);
      if (x === 'snd') P.play(k, P.nm(k));
      if (x === 'close' || e.target === m) m.remove();
    });
    document.body.appendChild(m);
    say(P.nm(k));
  }
  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'tab') { tab = b.dataset.t; draw(); }
    if (b.dataset.act === 'card') detail(b.dataset.k);
  };
  return () => document.querySelectorAll('.modal').forEach(m => m.remove());
}
