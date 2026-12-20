/* End of any game: stars, XP, level up, new cards, new badges and the mystery box. */
import { A, nm, IC } from '../data.js';
import { current } from '../store.js';
import { levelInfo, openBox } from '../rewards.js';
import { esc, starRow, confetti, toast } from '../ui.js';
import { go } from '../router.js';
import { say, fx } from '../audio.js';

export function results(root, o) {
  const p = current();
  const msg = o.stars === 3 ? ['Amazing!', 'Harika!'] : o.stars === 2 ? ['Great job!', 'Aferin!'] : ['Good try!', 'İyi deneme!'];
  const title = o.title || msg;
  const r = o.res;
  const L = levelInfo(p.xp);
  const cards = r ? r.newCards : [];
  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>Finished! · Bitti!</b><span>${o.who ? esc(o.who) : esc(p.name)}</span></div></header>
  <section class="intro">
    ${o.who ? `<p class="hello">${esc(o.who)}</p>` : ''}
    ${starRow(o.stars)}
    <h2>${title[0]}</h2><p class="tr">${title[1]}</p>
    <p class="big-score">${o.score}</p>${o.sub ? `<p class="tr">${o.sub}</p>` : ''}
    ${r ? `<div class="xpwin"><b>+${r.xp} XP</b>${r.daily ? ' · 📅 animal of the day +50' : ''}<span class="xpbar big"><i style="width:${Math.round(L.pct * 100)}%"></i></span><small>Level ${L.l} · ${L.title[0]} · ${p.xp} XP</small></div>` : ''}
    ${r && r.levelUp ? `<div class="lvlup">🎉 Level ${r.levelUp.l}! You are now a <b>${r.levelUp.title[0]}</b> · ${r.levelUp.title[1]}</div>` : ''}
    ${cards.length ? `<div class="won"><b>New cards! · Yeni kartlar!</b><div class="stk">${cards.map((k, i) => `<span title="${nm(k)}" style="animation-delay:${i * 0.12}s">${A[k].e}</span>`).join('')}</div></div>` : ''}
    ${r && r.newGold.length ? `<div class="won goldw"><b>✨ Golden cards!</b><div class="stk">${r.newGold.map(k => `<span>${A[k].e}</span>`).join('')}</div></div>` : ''}
    ${r && r.newBadges.length ? `<div class="won"><b>New badges! · Yeni rozetler!</b><div class="bdg">${r.newBadges.map(b => `<span><i>${b.ic}</i>${b.t}<small>${b.tr}</small></span>`).join('')}</div></div>` : ''}
    ${!cards.length && o.stickers && o.stickers.length ? `<div class="won"><b>Your animals · Hayvanların</b><div class="stk">${o.stickers.map((k, i) => `<span style="animation-delay:${i * 0.1}s">${A[k].e}</span>`).join('')}</div></div>` : ''}
    ${o.box ? `<div id="boxw"><button class="box-btn" data-act="box">🎁<span>Open the mystery box!<small>Sürpriz kutuyu aç!</small></span></button></div>` : ''}
    ${o.rows ? `<div class="rows">${o.rows.map(x => `<div class="row"><div>${x.ic} ${x.t}<div class="tk"><div style="width:${x.ok / x.n * 100}%"></div></div></div><span>${x.ok} / ${x.n}</span></div>`).join('')}</div>` : ''}
    <div class="btns">${o.classTurn
      ? `<button class="go" data-act="board">🏆 Leaderboard</button><button class="go alt" data-act="nextst">🎯 Next student</button>`
      : `${o.again ? `<button class="go" data-act="again">Play again <small>Tekrar</small></button>` : ''}<button class="go alt" data-act="home">Home</button>`}</div>
  </section>`;
  if (o.stars >= 2) { confetti(); fx.win(); say(title[0]); }
  if (r) r.newBadges.forEach((b, i) => setTimeout(() => toast(`Badge: ${b.t}`, b.tr, b.ic), 600 + i * 900));

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'again' && o.again) o.again();
    if (a === 'board') go('classBoard');
    if (a === 'nextst') go('classPick');
    if (a === 'box') {
      const w = root.querySelector('#boxw'); const got = openBox(); fx.coin();
      const txt = got.kind === 'card' ? [`New card: ${nm(got.k)}!`, 'Yeni kart!', A[got.k].e]
        : got.kind === 'gold' ? [`Golden card: ${nm(got.k)}!`, 'Altın kart!', A[got.k].e]
        : [`+${got.xp} XP!`, 'Bonus XP!', '💎'];
      w.innerHTML = `<div class="boxopen"><span>${txt[2]}</span><b></b><small>${txt[1]}</small></div>`;
      w.querySelector('b').textContent = txt[0];
      if (got.kind !== 'xp') say(`${nm(got.k)}!`);
    }
  };
}
