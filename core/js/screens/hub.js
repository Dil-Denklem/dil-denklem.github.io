/* A game's home: who is playing, their level, the word of the day and the game modes. */
import { current, save, today, settings, saveSettings, session, setSession } from '../school.js';
import { levelInfo, cardsOf } from '../rewards.js';
import { esc, confirmBox, IC, an, sh } from '../ui.js';
import { go } from '../router.js';
import { say, fx } from '../audio.js';
import { pack } from '../pack.js';

const MODES = {
  learn:  { ic: '📖', t: 'Learn',          tr: 'Öğren',            d: 'Look, listen and learn the words first' },
  quiz:   { ic: '🎯', t: 'Quiz',           tr: 'Bilgi yarışması',  d: 'Streaks, golden questions and fixing mistakes' },
  memory: { ic: '🃏', t: 'Memory match',   tr: 'Hafıza oyunu',     d: 'Turn the cards and find the pairs' },
  rush:   { ic: '🏃', t: 'Rush',           tr: 'Koşu',             d: 'Sort them before they fall!' },
  tug:    { ic: '🪢', t: 'Orange vs Blue', tr: 'Turuncu - Mavi',   d: 'Two teams, one rope: pull to win' },
  album:  { ic: '🏅', t: 'Album',          tr: 'Albüm',            d: '' }
};

export function hub(root) {
  const P = pack(), s = current(), L = levelInfo(s.xp), g = s.grade, d = today();
  const sess = session(P.id);
  const keys = P.lvlKeys(+g), cards = cardsOf(s, P.id), owned = keys.filter(k => cards[k] && cards[k].n).length;
  const di = P.daily ? P.daily(g, d) : null, found = s.daily[P.id] === d;
  const extra = {
    rush: s.best['rush-' + P.id] ? `Your best: ${s.best['rush-' + P.id]} points` : (P.rushText || MODES.rush.d),
    album: `${owned} / ${keys.length} cards · 🏅 ${Object.keys(s.badges).length} badges`
  };
  root.innerHTML = `
  <section class="hero small">
    <div class="sunb"></div>
    <a class="back" href="../">← All games · Tüm oyunlar</a>
    <h1>${P.title}${P.tag ? ` <span class="vtag">${P.tag}</span>` : ''}</h1><p class="sub">${P.tr}</p>
    <button class="me" data-act="players" aria-label="Change player">
      <span class="av">${P.art(s.av)}</span>
      <span class="who"><b>${esc(s.name)}</b><small>Level ${L.l} · ${L.title[0]} · ${s.xp} XP</small><span class="xpbar"><i style="width:${Math.round(L.pct * 100)}%"></i></span></span>
      <span class="chg">Change<br><small>Değiştir</small></span>
    </button>
    <div class="hills"><div class="herd" aria-hidden="true">${herd(P)}</div></div>
  </section>
  <section class="band">
    <div class="wrap">
      <h2>Your class · Sınıfın</h2>
      <div class="seg light">${Object.keys(P.G).map(k => `<button class="${k === g ? 'on' : ''}" data-act="grade" data-g="${k}">${P.G[k].l}</button>`).join('')}</div>
      ${di ? `<button class="daily ${found ? 'got' : ''}" data-act="daily"><span class="de">${P.art(P.items[di].e)}</span><span><b>Word of the day: ${P.nm(di)}</b><small>${found ? 'Found today ✓ +50 XP' : 'Answer a question about it today: +50 XP'}</small></span></button>` : ''}
    </div>
  </section>
  ${sess ? `<section class="cls"><div class="wrap"><b>🎓 Class in session · ${esc(sess.name)}</b><span>${sess.s.filter(x => x.played).length} / ${sess.s.length} played</span><button class="cb" data-act="nextst">🎯 Next student</button><button class="cb" data-act="board">🏆 Leaderboard</button><button class="cb dark" data-act="endask">End class</button></div></section>` : ''}
  <section class="wrap modes">
    ${['learn', ...P.modes].map(m => { const M = MODES[m]; return `<button class="mode m-${m}" data-act="mode" data-m="${m}"><span class="mi">${M.ic}</span><b>${m === 'rush' && P.rushName ? P.rushName : M.t}</b><small class="mtr">${M.tr}</small><small>${extra[m] || M.d}</small></button>`; }).join('')}
    ${sess ? '' : `<button class="mode m-class" data-act="setup"><span class="mi">🎓</span><b>Class in session</b><small class="mtr">Sınıf derste</small><small>Random turns and a leaderboard</small></button>`}
  </section>
  <div class="foot"><button class="tog" data-act="mute">${IC.spk}<span>${settings.mute ? 'Sound is off · Ses kapalı' : 'Sound is on · Ses açık'}</span></button>${P.credits ? `<small class="credit">${P.credits}</small>` : ''}</div>`;

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'players') go('players');
    else if (a === 'grade') { s.grade = b.dataset.g; save(); fx.pop(); hub(root); }
    else if (a === 'daily') say(`The word of the day is ${an(P.nm(di))} ${P.nm(di)}!`);
    else if (a === 'mode') { const m = b.dataset.m; go(m, { g: s.grade }); }
    else if (a === 'setup') go('classSetup');
    else if (a === 'nextst') go('classPick');
    else if (a === 'board') go('classBoard');
    else if (a === 'endask') confirmBox('End the class?', 'Ders bitsin mi? The turns and the leaderboard will be cleared (answers stay in the teacher area).', 'Yes, end class', () => { setSession(P.id, null); hub(root); });
    else if (a === 'mute') { settings.mute = !settings.mute; saveSettings(); hub(root); }
  };
}

/* six random pictures from the game's words walking on the hills: a new herd every time the home screen opens */
function herd(P) {
  const pics = [...new Set(Object.values(P.items).map(it => it.e).filter(Boolean))];
  return sh(pics).slice(0, 6).map((e, i) => `<span class="${i > 3 ? 'wide' : ''}">${P.art(e)}</span>`).join('');
}
