/* Who is playing? Students pick their name (grouped by class). The teacher adds classes and students
   in the teacher area; a new player can also be added here. */
import { students, classes, current, chooseStudent, addStudent, AVATARS, save } from '../school.js';
import { levelInfo } from '../rewards.js';
import { esc, topBar } from '../ui.js';
import { go } from '../router.js';
import { fx } from '../audio.js';
import { pack } from '../pack.js';

export function players(root) {
  const P = pack();
  let av = AVATARS[Math.random() * AVATARS.length | 0], open = current().classId || '';
  const draw = () => {
    const me = current(), cl = classes();
    const groups = [...cl.map(c => ({ id: c.id, name: c.name, list: students().filter(s => s.classId === c.id) })), { id: '', name: cl.length ? 'Other players · Diğer' : 'Players · Oyuncular', list: students().filter(s => !s.classId || !cl.some(c => c.id === s.classId)) }].filter(gr => gr.list.length || gr.id === '');
    root.innerHTML = topBar('Who is playing?', 'Kim oynuyor?') + `
    <section class="panel">
      ${groups.map(gr => `<details class="pgroup" ${gr.id === open || groups.length === 1 ? 'open' : ''}><summary>${esc(gr.name)} <small>(${gr.list.length})</small></summary><div class="pgrid">${gr.list.sort((a, b) => (b.guest ? 1 : 0) - (a.guest ? 1 : 0) || a.name.localeCompare(b.name)).map(s => {
        const L = levelInfo(s.xp);
        return `<button class="pcard ${s.id === me.id ? 'on' : ''}" data-act="use" data-id="${esc(s.id)}"><span class="av">${P.art(s.av)}</span><b>${esc(s.name)}</b><small>Level ${L.l}</small></button>`;
      }).join('')}</div></details>`).join('')}
      <details class="pgroup"><summary>➕ New player · Yeni oyuncu</summary>
      <form id="newp" class="newp">
        <input id="pname" maxlength="20" placeholder="Your name · Adın" autocomplete="off" required>
        <div class="avs">${AVATARS.map(a => `<button type="button" class="${a === av ? 'on' : ''}" data-act="av" data-av="${a}" aria-label="Avatar ${a}">${P.art(a)}</button>`).join('')}</div>
        <button class="go" type="submit">Let's go! <small>Başla!</small></button>
      </form></details>
      <p class="tr">Players are saved on this device. Teachers manage classes in the teacher area.</p>
    </section>`;
  };
  draw();
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'use') { chooseStudent(b.dataset.id); fx.pop(); go('hub'); }
    if (b.dataset.act === 'av') { av = b.dataset.av; root.querySelectorAll('.avs button').forEach(x => x.classList.toggle('on', x.dataset.av === av)); }
  };
  root.onsubmit = e => {
    e.preventDefault();
    const name = root.querySelector('#pname').value.trim().replace(/\s+/g, ' ').slice(0, 20);
    if (!name) return;
    addStudent(name, { av, grade: current().grade, select: true });
    save(true); fx.win(); go('hub');
  };
}
