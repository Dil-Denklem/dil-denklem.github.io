/* Home: who is playing, their level, the animal of the day and the game modes. */
import { A, nm, G, IC } from '../data.js';
import { lvlKeys, dailyAnimal, ka } from '../questions.js';
import { current, saveProfiles, today, settings, saveSettings, cls, setClass } from '../store.js';
import { levelInfo, BADGES } from '../rewards.js';
import { esc, confirmBox } from '../ui.js';
import { go } from '../router.js';
import { say, fx } from '../audio.js';

const MODES = [
  { m: 'quiz',   ic: '🎯', t: 'Quiz',           tr: 'Bilgi yarışması', d: 'Streaks, golden questions and a mystery box' },
  { m: 'memory', ic: '🃏', t: 'Memory match',   tr: 'Hafıza oyunu',    d: 'Turn the cards and find the pairs' },
  { m: 'rush',   ic: '🏃', t: 'Animal Rush',    tr: 'Hayvan koşusu',   d: 'Sort the animals before they fall!' },
  { m: 'tug',    ic: '🪢', t: 'Orange vs Blue', tr: 'Turuncu - Mavi',  d: 'Two teams, one rope: pull to win' },
  { m: 'album',  ic: '📖', t: 'Safari album',   tr: 'Hayvan albümü',   d: '' }
];

export function hub(root) {
  const p = current(), L = levelInfo(p.xp), g = p.grade, d = today();
  const da = dailyAnimal(g, d), found = p.daily === d;
  const keys = lvlKeys(+g), owned = keys.filter(k => p.cards[k] && p.cards[k].n).length;
  const nb = Object.keys(p.badges).length;
  const extra = {
    rush: p.best.rush ? `Your best: ${p.best.rush} points` : null,
    album: `${owned} / ${keys.length} cards · 🏅 ${nb} / ${BADGES.length} badges`
  };
  root.innerHTML = `
  <section class="hero small">
    <div class="sunb"></div>
    <h1>Animal Safari</h1><p class="sub">Hayvan Safarisi</p>
    <button class="me" data-act="profiles" aria-label="Change player">
      <span class="av">${p.av}</span>
      <span class="who"><b>${esc(p.name)}</b><small>Level ${L.l} · ${L.title[0]} · ${p.xp} XP</small><span class="xpbar"><i style="width:${Math.round(L.pct * 100)}%"></i></span></span>
      <span class="chg">Change<br><small>Değiştir</small></span>
    </button>
    <div class="hills"></div>
  </section>
  <section class="band">
    <div class="wrap">
      <h2>Your class · Sınıfın</h2>
      <div class="seg light">${Object.keys(G).map(k => `<button class="${k === g ? 'on' : ''}" data-act="grade" data-g="${k}">${G[k].l}</button>`).join('')}</div>
      <button class="daily ${found ? 'got' : ''}" data-act="daily">
        <span class="de">${A[da].e}</span>
        <span><b>Animal of the day: ${nm(da)}</b><small>${found ? 'Found today ✓ +50 XP' : 'Answer a question about it today: +50 XP'}</small></span>
      </button>
    </div>
  </section>
  ${cls ? `<section class="cls"><div class="wrap"><b>🎓 Class in session · ${G[cls.g].l}</b><span>${cls.s.length} students · ${cls.s.filter(x => x.played).length} played</span><button class="cb" data-act="nextst">🎯 Next student</button><button class="cb" data-act="board">🏆 Leaderboard</button><button class="cb dark" data-act="endask">End class</button></div></section>` : ''}
  <section class="wrap modes">
    ${MODES.map(m => `<button class="mode m-${m.m}" data-act="mode" data-m="${m.m}"><span class="mi">${m.ic}</span><b>${m.t}</b><small class="mtr">${m.tr}</small><small>${extra[m.m] || m.d}</small></button>`).join('')}
    ${cls ? '' : `<button class="mode m-class" data-act="setup"><span class="mi">🎓</span><b>Class in session</b><small class="mtr">Sınıf derste</small><small>Names, random turns and a leaderboard</small></button>`}
  </section>
  <div class="foot"><button class="tog" data-act="mute">${IC.spk}<span>${settings.mute ? 'Sound is off · Ses kapalı' : 'Sound is on · Ses açık'}</span></button></div>`;

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'profiles') go('profiles');
    else if (a === 'grade') { p.grade = b.dataset.g; saveProfiles(); fx.pop(); hub(root); }
    else if (a === 'daily') say(`The animal of the day is ${ka(da)}!`);
    else if (a === 'mode') {
      const m = b.dataset.m;
      if (m === 'quiz') go('quiz', { g: p.grade });
      else if (m === 'album') go('album');
      else go(m, { g: p.grade });
    }
    else if (a === 'setup') go('classSetup');
    else if (a === 'nextst') go('classPick');
    else if (a === 'board') go('classBoard');
    else if (a === 'endask') confirmBox('End the class?', 'Ders bitsin mi? The names and the leaderboard will be deleted.', 'Yes, end class', () => { setClass(null); hub(root); });
    else if (a === 'mute') { settings.mute = !settings.mute; saveSettings(); hub(root); }
  };
}
