/* Grammar Quest screens: the map (a winding path of stages, level 1 at the bottom), the stage card,
   the stage result (with the 80 % / 85 % gate) and the placement test. */
import { WORLDS } from './topics.js';
import { STAGES, stage, topic, buildStage, buildPlacement, placementLevel, starsFor, unlocked, currentStage, bestLevel } from './levels.js';
import { current, save } from '../../core/js/school.js';
import { levelInfo, award } from '../../core/js/rewards.js';
import { esc, IC, starRow, confetti, toast } from '../../core/js/ui.js';
import { go } from '../../core/js/router.js';
import { say, fx } from '../../core/js/audio.js';
import { pack } from '../../core/js/pack.js';

const GAP = 92, PAD = 40;
const gm = s => s.gmap || (s.gmap = {});
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
const totalStars = s => Object.values(gm(s)).reduce((a, b) => a + b, 0);

/* ---------- the map ---------- */
export function gmap(root, { focus } = {}) {
  const s = current(), L = levelInfo(s.xp), cur = currentStage(s), top = bestLevel(s);
  const world = w => {
    const list = STAGES[w.lv], H = list.length * GAP + PAD;
    const pos = i => ({ x: 50 + 30 * Math.sin(i * 0.85), y: H - PAD / 2 - i * GAP - GAP / 2 });
    const pts = list.map((_, i) => `${pos(i).x},${pos(i).y}`).join(' ');
    const got = list.reduce((a, st) => a + (gm(s)[st.id] || 0), 0);
    const open = w.lv <= top;
    return `<div class="world ${open ? '' : 'wlock'}" style="--c1:${w.c1};--c2:${w.c2}">
      <div class="wh"><span class="wi">${w.ic}</span><span><b>Level ${w.lv} · ${w.name}</b><small>${w.tr} · ${w.cefr}</small></span><span class="ws">⭐ ${got}/${list.length * 3}</span></div>
      <div class="trail" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg>
      ${list.map((st, i) => {
        const p = pos(i), best = gm(s)[st.id] || 0, un = unlocked(s, st), here = cur && cur.id === st.id;
        const cls = `node t-${st.type} ${best >= 2 ? 'done' : un ? 'open' : 'locked'} ${here ? 'here' : ''}`;
        return `<button class="${cls}" style="left:${p.x}%;top:${p.y}px" data-act="stage" data-id="${st.id}" aria-label="Stage ${st.n} ${st.t[0]}">${here ? `<span class="me-pin">${pack().art(s.av)}</span>` : ''}<span class="nn">${un ? (st.type === 'learn' || st.type === 'practice' || st.type === 'build' || st.type === 'master' ? st.n : st.t[2]) : '🔒'}</span>${best ? `<span class="ns">${stars(best)}</span>` : ''}</button>`;
      }).join('')}</div></div>`;
  };
  root.innerHTML = `
  <section class="ghead">
    <a class="back" href="../">← All games · Tüm oyunlar</a>
    <h1>Grammar Quest</h1><p class="sub">Dilbilgisi Macerası</p>
    <button class="me" data-act="players" aria-label="Change player"><span class="av">${pack().art(s.av)}</span><span class="who"><b>${esc(s.name)}</b><small>Level ${L.l} · ⭐ ${totalStars(s)} stars · ${s.xp} XP</small><span class="xpbar"><i style="width:${Math.round(L.pct * 100)}%"></i></span></span><span class="chg">Change<br><small>Değiştir</small></span></button>
    <div class="gbtns">${s.glevel ? `<button class="cb" data-act="go-cur">▶ Continue · Devam: ${cur.id}</button>` : `<button class="cb big" data-act="place">🧭 Find my level · Seviyemi bul</button><button class="cb" data-act="start1">Start at level 1</button>`}<button class="cb ghost" data-act="place">${s.glevel ? '🧭 Placement test again' : ''}</button></div>
    <p class="tr">Win each stage with 80 % to open the next one. Checkpoints 👑 need 85 %. · Sonraki aşamayı açmak için %80, kontrol noktası için %85 gerekir.</p>
  </section>
  <section class="gworlds">${[...WORLDS].reverse().map(world).join('')}<div class="startflag">🚩 START · BAŞLA</div></section>`;
  const target = root.querySelector(`[data-id="${focus || cur.id}"]`);
  try { target && target.scrollIntoView({ block: 'center' }); } catch (e) {}

  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'players') go('players');
    if (a === 'place') go('gplace');
    if (a === 'start1') { s.glevel = 1; save(); gmap(root); }
    if (a === 'go-cur') stageCard(cur.id);
    if (a === 'stage') stageCard(b.dataset.id);
  };
}

/* ---------- the stage card ---------- */
function stageCard(id) {
  const s = current(), st = stage(id), un = unlocked(s, st), best = gm(s)[id] || 0;
  const tps = st.topics.map(topic);
  const need = Math.ceil(st.q * st.pass - 1e-9);
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="scard t-${st.type}" role="dialog" aria-modal="true">
    <span class="sci">${st.t[2]}</span><h3>Stage ${st.id} · ${st.t[0]}</h3><p class="tr">Aşama ${st.id} · ${st.t[1]}</p>
    ${st.topics.length === 1 ? `<p class="rule"><b>${tps[0].t}</b><br>${tps[0].rule}</p><p class="tr">${tps[0].ruleTr}</p>` : `<p class="rule">${tps.map(t => `${t.ic} ${t.t}`).join('<br>')}</p>`}
    <p>${st.q} questions · win with <b>${need} of ${st.q}</b> ${st.type === 'boss' ? '(85 %)' : '(80 %)'}</p>
    ${best ? `<p class="bigstars">${stars(best)}</p>` : ''}
    ${un ? '' : `<p class="err">🔒 Win the stage before this one first. · Önce bir önceki aşamayı kazan.</p>`}
    <div class="btns">${un ? `<button class="go" data-a="play">${best ? 'Play again' : 'Play!'} <small>Oyna</small></button>` : ''}${st.topics.length === 1 ? `<button class="go alt" data-a="hear">${IC.spk} Rule</button>` : ''}<button class="go alt" data-a="close">Close</button></div></div>`;
  m.addEventListener('click', e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'close' || e.target === m) m.remove();
    if (a === 'hear') say(tps[0].rule.replace(/·/g, '.'));
    if (a === 'play') { m.remove(); playStage(id); }
  });
  document.body.appendChild(m);
}

function playStage(id) {
  const P = pack(), st = stage(id), tps = st.topics.map(topic);
  P.R[id] = { t: `Stage ${st.id} · ${st.t[0]}`, tr: `${st.t[1]} · ${tps.map(t => t.tr).join(', ')}`, ic: st.t[2], rule: st.topics.length === 1 ? `${tps[0].t}: ${tps[0].rule}` : tps.map(t => t.t).join(' · '), ruleTr: st.topics.length === 1 ? tps[0].ruleTr : '' };
  go('quiz', { qs: buildStage(st), mode: 'grammar', sub: `Level ${st.lv}`, noGold: true, speakAll: false, onDone: sum => go('gresult', { id, sum }) });
}

/* ---------- the stage result: the gate ---------- */
export function gresult(root, { id, sum }) {
  const s = current(), st = stage(id), map = gm(s);
  const right = sum.right.length, total = sum.qs.length, pct = right / total;
  const need = Math.ceil(total * st.pass - 1e-9), won = pct >= st.pass - 1e-9, st3 = starsFor(pct, st);
  const before = map[id] || 0;
  if (st3 > before) map[id] = st3;
  if (st.type === 'boss' && won) { s.gpass = s.gpass || {}; s.gpass[st.lv] = Math.max(s.gpass[st.lv] || 0, Math.round(pct * 100)); }
  save();
  const xp = right * 10 + (won ? 20 : 0) + (won && st3 === 3 ? 10 : 0) + (won && st.type === 'boss' ? 100 : 0);
  const res = award({ xp, mode: 'grammar', stats: { right, total, best: 0 } });
  const list = STAGES[st.lv], nextSt = st.n < 20 ? list[st.n] : (STAGES[st.lv + 1] || [])[0];
  const missed = sum.qs.filter(q => !q.ok);
  const L = levelInfo(s.xp);
  const msg = won ? (st.type === 'boss' ? ['Level complete!', 'Seviye tamamlandı!'] : st3 === 3 ? ['Perfect!', 'Mükemmel!'] : ['Stage complete!', 'Aşama tamamlandı!'])
    : need - right === 1 ? ['So close!', 'Çok yaklaştın!'] : ['Keep trying!', 'Denemeye devam!'];
  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Map">${IC.home}</button><div class="bt"><b>Stage ${st.id} · ${st.t[0]}</b><span>${esc(s.name)}</span></div></header>
  <section class="intro">
    ${won ? starRow(st3) : `<div class="ic">${need - right === 1 ? '💪' : '🌱'}</div>`}
    <h2>${msg[0]}</h2><p class="tr">${msg[1]}</p>
    <p class="big-score">${right} / ${total}</p>
    ${won ? (nextSt ? `<p>${st.type === 'boss' ? `🎉 Welcome to <b>${(WORLDS[st.lv] || {}).name || 'the top'}</b>!` : '🔓 The next stage is open!'}</p>` : '<p>🏆 You finished Grammar Quest!</p>')
      : `<div class="gate"><b>You need ${need} of ${total} to open the next stage.</b> ${need - right === 1 ? 'Only 1 more right answer!' : `${need - right} more right answers.`}<small>Sonraki aşama için ${total} soruda ${need} doğru gerekiyor. Tekrar dene, yapabilirsin!</small></div>`}
    ${won && st.type === 'review' && before < 2 ? `<div id="chest"><button class="box-btn" data-act="chest">🎁<span>Open the treasure chest!<small>Hazine sandığını aç!</small></span></button></div>` : ''}
    <div class="xpwin"><b>+${res.xp} XP</b><span class="xpbar big"><i style="width:${Math.round(L.pct * 100)}%"></i></span><small>Level ${L.l} · ${L.title[0]} · ${s.xp} XP</small></div>
    ${res.levelUp ? `<div class="lvlup">🎉 Level ${res.levelUp.l}! · ${res.levelUp.title[0]}</div>` : ''}
    ${missed.length ? `<div class="won learnbox"><b>Learn from these · Bunlardan öğren</b>${missed.map(q => `<p class="fix">✓ ${esc(q.cap)}</p>`).join('')}<p class="tr">${esc(topic(missed[0].skill).rule)}</p><p class="tr">${esc(topic(missed[0].skill).ruleTr)}</p></div>` : ''}
    <div class="btns">${won && nextSt ? `<button class="go" data-act="next">Next stage ➜ <small>Sonraki</small></button><button class="go alt" data-act="again">Play again</button>` : `<button class="go" data-act="again">Try again <small>Tekrar dene</small></button>`}<button class="go alt" data-act="map">🗺️ Map</button></div>
  </section>`;
  if (won) { confetti(st.type === 'boss' ? 120 : 50); fx.win(); say(msg[0]); } else fx.pop();
  if (res.newBadges.length) res.newBadges.forEach((b, i) => setTimeout(() => toast(`Badge: ${b.t}`, b.tr, b.ic), 700 + i * 900));
  root.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'again') playStage(id);
    if (a === 'next' && nextSt) playStage(nextSt.id);
    if (a === 'map') go('hub', { focus: won && nextSt ? nextSt.id : id });
    if (a === 'chest') {
      const bonus = [30, 40, 50][Math.random() * 3 | 0]; s.xp += bonus; save(); fx.coin();
      root.querySelector('#chest').innerHTML = `<div class="boxopen"><span>💎</span><b>+${bonus} XP!</b><small>Hazine!</small></div>`;
    }
  };
}

/* ---------- placement test ---------- */
export function gplace(root) {
  const s = current();
  root.innerHTML = `<header class="bar"><button class="ib" data-act="home" aria-label="Map">${IC.home}</button><div class="bt"><b>Find my level · Seviyemi bul</b><span>${esc(s.name)}</span></div></header>
  <section class="intro"><div class="ic">🧭</div><h2>Find your level</h2><p class="tr">Seviyeni bul</p>
  <p>16 questions, from easy to hard. Don't worry if they get difficult: just do your best! You start at the first level that isn't perfect, so you learn what you need.</p>
  <p class="tr">Kolaydan zora 16 soru. Zorlaşırsa endişelenme, elinden geleni yap!</p>
  <button class="go" data-act="go">Start · Başla</button></section>`;
  root.onclick = e => {
    if (!e.target.closest('[data-act=go]')) return;
    const P = pack();
    P.R.place = { t: 'Placement test', tr: 'Seviye testi', ic: '🧭' };
    go('quiz', { qs: buildPlacement(), mode: 'placement', sub: 'Placement', noGold: true, onDone: sum => {
      const lv = placementLevel(sum.qs), w = WORLDS[lv - 1];
      s.glevel = lv; save();
      go('results', { stars: 3, title: [`Your level: ${lv}`, `Seviyen: ${lv}`], score: `${w.ic} ${w.name}`, sub: `${w.cefr} · ${sum.right.length} / ${sum.qs.length} right`, againLabel: '▶ Start my level · Başla', again: () => go('hub', { focus: `${lv}-1` }) });
    } });
  };
}
