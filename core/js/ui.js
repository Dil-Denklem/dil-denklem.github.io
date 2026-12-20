/* Small helpers shared by every screen and game. */

export const IC = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/></svg>',
  star: c => `<svg viewBox="0 0 24 24"><path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="${c}" stroke="#e8590c" stroke-width="1"/></svg>`,
  spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/></svg>'
};
export const CHEER = [['Great!', 'Harika!'], ['Super!', 'Süper!'], ['Well done!', 'Aferin!'], ['Yes!', 'Evet!'], ['Awesome!', 'Müthiş!']];
export const OOPS = [['Nice try!', 'İyi deneme!'], ['Almost!', 'Az kaldı!'], ['Oops! Next one!', 'Hay aksi! Sıradaki!']];
export const SEC = 10, NEXT = 5;   // seconds to answer · seconds before moving on by itself

export const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const one = a => a[Math.random() * a.length | 0];
export const up = s => s ? s[0].toUpperCase() + s.slice(1) : s;
export const an = w => /^[aeiou]/i.test(w) ? 'an' : 'a';

/* text from people (names) never becomes markup */
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function topBar(title, sub = '', right = '') {
  return `<header class="bar"><button class="ib" data-act="home" aria-label="Home">${IC.home}</button><div class="bt"><b>${title}</b><span>${sub}</span></div>${right}</header>`;
}
export function starRow(n, of = 3) {
  return `<div class="stars">${Array.from({ length: of }, (_, i) => IC.star(i < n ? '#ffa94d' : '#dee2e6')).join('')}</div>`;
}
export function toast(title, sub = '', ic = '⭐') {
  const box = document.getElementById('toasts');
  if (!box) return;
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `<span class="ti"></span><span><b></b><small></small></span>`;
  t.querySelector('.ti').textContent = ic;
  t.querySelector('b').textContent = title;
  t.querySelector('small').textContent = sub;
  box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 2800);
  setTimeout(() => t.remove(), 3300);
}
export function confetti(n = 60) {
  const c = document.createElement('div');
  c.className = 'conf';
  const cols = ['#f76707', '#ffa94d', '#1864ab', '#339af0', '#2f9e44'];
  c.innerHTML = Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.random() * 5 | 0]};animation-delay:${Math.random() * 1.2}s"></i>`).join('');
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 4500);
}
/* a yes/no box drawn in the page (browser dialogs are blocked in some frames) */
export function confirmBox(title, sub, yes, onYes) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div role="dialog" aria-modal="true"><h3></h3><p class="tr"></p><div class="btns"><button class="go" data-a="yes"></button><button class="go alt" data-a="no">Cancel</button></div></div>`;
  m.querySelector('h3').textContent = title;
  m.querySelector('p').textContent = sub;
  m.querySelector('[data-a=yes]').textContent = yes;
  m.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'no' || e.target === m) m.remove();
    if (a === 'yes') { m.remove(); onYes(); }
  });
  document.body.appendChild(m);
  m.querySelector('[data-a=yes]').focus();
}
