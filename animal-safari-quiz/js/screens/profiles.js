/* Players on this device: each has a name, an animal avatar, XP, an album and badges. */
import { G } from '../data.js';
import { profiles, current, addProfile, chooseProfile, removeProfile, AVATARS } from '../store.js';
import { levelInfo } from '../rewards.js';
import { esc, topBar, confirmBox } from '../ui.js';
import { go } from '../router.js';
import { fx } from '../audio.js';

export function profilesScreen(root) {
  let av = AVATARS[Math.random() * AVATARS.length | 0];
  const draw = () => {
    const me = current();
    root.innerHTML = topBar('Who is playing?', 'Kim oynuyor?') + `
    <section class="panel">
      <div class="plist">${profiles().map(p => {
        const L = levelInfo(p.xp);
        return `<div class="prow ${p.id === me.id ? 'on' : ''}"><button class="pick" data-act="use" data-id="${esc(p.id)}"><span class="av">${p.av}</span><span><b>${esc(p.name)}</b><small>Level ${L.l} · ${G[p.grade] ? G[p.grade].l : ''} · ${Object.keys(p.cards).length} cards</small></span></button>${p.guest ? '' : `<button class="del" data-act="rm" data-id="${esc(p.id)}" aria-label="Delete ${esc(p.name)}">🗑</button>`}</div>`;
      }).join('')}</div>
      <h2>New player · Yeni oyuncu</h2>
      <form id="newp" class="newp">
        <input id="pname" maxlength="20" placeholder="Your name · Adın" autocomplete="off" required>
        <div class="avs">${AVATARS.map(a => `<button type="button" class="${a === av ? 'on' : ''}" data-act="av" data-av="${a}" aria-label="Avatar ${a}">${a}</button>`).join('')}</div>
        <button class="go" type="submit">Let's go! <small>Başla!</small></button>
      </form>
      <p class="tr">Players are saved on this device only.</p>
    </section>`;
  };
  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'use') { chooseProfile(b.dataset.id); fx.pop(); go('hub'); }
    if (a === 'av') {
      av = b.dataset.av;
      root.querySelectorAll('.avs button').forEach(x => x.classList.toggle('on', x.dataset.av === av));
    }
    if (a === 'rm') {
      const p = profiles().find(x => x.id === b.dataset.id);
      if (p) confirmBox(`Delete ${p.name}?`, 'Silinsin mi? Their cards and badges will be lost.', 'Delete', () => { removeProfile(p.id); draw(); });
    }
  };
  root.onsubmit = e => {
    e.preventDefault();
    const name = root.querySelector('#pname').value.trim().replace(/\s+/g, ' ').slice(0, 20);
    if (!name) return;
    addProfile(name, av, current().grade);
    fx.win(); go('hub');
  };
}
