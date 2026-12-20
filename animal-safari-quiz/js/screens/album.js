/* Safari album: one card per animal. Answer right to find a card; answer fast 3 times to make it golden.
   Animals of higher classes stay locked. The Badges tab lists every badge. */
import { A, nm, G, H, IC } from '../data.js';
import { current } from '../store.js';
import { BADGES } from '../rewards.js';
import { esc, topBar } from '../ui.js';
import { say, playAnimal, hasSound } from '../audio.js';
import { SOUND, PAGE } from '../sounds.js';

export function album(root) {
  const p = current(), g = +p.grade;
  const keys = Object.keys(A).sort((a, b) => A[a].g - A[b].g || nm(a).localeCompare(nm(b)));
  const mine = keys.filter(k => A[k].g <= g);
  const owned = mine.filter(k => p.cards[k] && p.cards[k].n).length;
  let tab = 'cards';

  function draw() {
    const nb = Object.keys(p.badges).length;
    root.innerHTML = topBar('Safari album · Hayvan albümü', `${esc(p.name)} · ${owned} / ${mine.length} cards · 🏅 ${nb} / ${BADGES.length}`) + `
    <section class="albumw">
      <div class="seg tabs"><button class="${tab === 'cards' ? 'on' : ''}" data-act="tab" data-t="cards">🃏 Cards · Kartlar</button><button class="${tab === 'badges' ? 'on' : ''}" data-act="tab" data-t="badges">🏅 Badges · Rozetler</button></div>
      ${tab === 'cards' ? `
      <div class="abar"><div style="width:${owned / mine.length * 100}%"></div></div>
      <p class="tr">Answer right to find a card · answer fast 3 times to make it ✨ golden.</p>
      <div class="cards">${keys.map(k => {
        const a = A[k], c = p.cards[k];
        if (a.g > g) return `<div class="acard lock"><span class="ae">🔒</span><small>${G[a.g].l}</small></div>`;
        if (!c || !c.n) return `<div class="acard none"><span class="ae sil">${a.e}</span><b>?</b></div>`;
        return `<button class="acard ${c.gold ? 'gold' : ''} t-${a.t}" data-act="card" data-k="${k}"><span class="ae">${a.e}</span><b>${nm(k)}</b><small>${a.n}</small><i class="cnt">${c.gold ? '✨' : '×' + c.n}</i></button>`;
      }).join('')}</div><details class="credits"><summary>Sound credits · Ses kaynakları</summary><p class="tr">Real animal recordings from Wikimedia Commons (played from Wikimedia, a short part of each):</p><ul>${Object.entries(SOUND).map(([k, x]) => `<li>${nm(k)}: <a href="${PAGE}${encodeURIComponent(x.file.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(x.file)}</a> · ${esc(x.by)} · ${x.licUrl ? `<a href="${x.licUrl}" target="_blank" rel="noopener">${x.lic}</a>` : x.lic}</li>`).join('')}</ul></details>`
      : `<div class="blist">${BADGES.map(b => `<div class="badge ${p.badges[b.id] ? 'got' : ''}"><i>${p.badges[b.id] ? b.ic : '🔒'}</i><span><b>${b.t}</b><small>${b.tr} · ${b.d}</small></span></div>`).join('')}</div>`}
    </section>`;
  }

  function detail(k) {
    const a = A[k], c = p.cards[k];
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="cardview ${c.gold ? 'gold' : ''}" role="dialog" aria-modal="true"><span class="ae">${a.e}</span><h3>${nm(k)}</h3><p class="tr">${a.n} · ${H[a.t][0]} / ${H[a.t][1]}</p>
      ${a.d ? `<p class="cv-d">“${a.d}”</p><p class="tr">${a.dt}</p>` : ''}
      <p>${a.baby ? `🍼 baby: <b>${a.baby}</b> · ` : ''}${a.snd ? `🔊 <b>${a.snd}</b>` : ''}</p>
      <p class="tr">Right ×${c.n} · ⚡ ${Math.min(c.f || 0, 3)} / 3 ${c.gold ? '✨ golden' : 'for gold'}</p>
      <div class="btns"><button class="go" data-a="say">${IC.spk} Listen</button>${a.snd || hasSound(k) ? `<button class="go" data-a="snd">🔊 ${a.snd || 'Sound'}</button>` : ''}<button class="go alt" data-a="close">Close</button></div></div>`;
    m.addEventListener('click', e => {
      const x = e.target.closest('[data-a]')?.dataset.a;
      if (x === 'say') say(`${nm(k)}. ${a.d || ''}`);
      if (x === 'snd') playAnimal(k, a.snd || nm(k));
      if (x === 'close' || e.target === m) m.remove();
    });
    document.body.appendChild(m);
    say(nm(k));
  }

  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'tab') { tab = b.dataset.t; draw(); }
    if (b.dataset.act === 'card') detail(b.dataset.k);
  };
  return () => document.querySelectorAll('.modal').forEach(m => m.remove());
}
