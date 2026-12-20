/* Animal Safari V2: the animal pack for the shared DIL & DENKLEM engine (../../core). */
import { A, nm, G, R, SK, H, SV } from './data.js';
import { BANK, mk, build, plan, lvlKeys, dailyAnimal, sh, an } from './questions.js';
import { art, CREDIT, CREDIT_URL } from './art.js';
import { SOUND, PAGE } from './sounds.js';
import { playAnimal, preloadAnimal, hasSound } from './play.js';
import { setPack } from '../../core/js/pack.js';
import { start } from '../../core/js/app.js';

const label = (k, kind) => kind === 'word' ? nm(k) : kind === 'baby' ? A[k].baby : kind === 'sound' ? A[k].snd : A[k].v;
const fits = (k, kind) => kind === 'word' || (kind === 'baby' && A[k].baby) || (kind === 'sound' && A[k].snd) || (kind === 'verb' && A[k].v);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

setPack({
  id: 'animals', title: 'Animal Safari', tag: 'V2', tr: 'Hayvan Safarisi', mascot: '🦁',
  items: A, nm, art, G, R, SK, BANK, mk, build, plan, lvlKeys,
  daily: dailyAnimal,
  cats: { pet: ['Pet', 'Evcil', SV.pet], farm: ['Farm', 'Çiftlik', SV.farm], wild: ['Wild', 'Vahşi', SV.wild] },
  catList: ['pet', 'farm', 'wild'],
  catOf: k => A[k] && A[k].t,
  rushName: 'Animal Rush', rushText: 'Send each animal home before it lands!', rushTr: 'Her hayvanı yere düşmeden evine gönder!',
  tugForms: ['what', 'find', 'listen', 'which', 'odd', 'baby', 'babyrev', 'who', 'whatsay', 'verb', 'riddle', 'tfcat', 'tfbaby', 'tfsnd', 'tfverb'],
  memoryHelp: g => `Match the picture with the English word${+g >= 3 ? ', the baby' : ''}${+g >= 4 ? ' or the sound' : ''}.`,
  memoryPairs(g) {
    const pairs = +g <= 3 ? 6 : 8;
    const kinds = { 2: ['word'], 3: ['word', 'word', 'baby'], 4: ['word', 'baby', 'sound'], 5: ['word', 'baby', 'sound', 'verb'] }[g];
    const list = [], seen = new Set();
    for (const k of sh(lvlKeys(+g))) {
      if (list.length >= pairs) break;
      const kind = sh(kinds).find(kd => fits(k, kd)) || 'word', lab = label(k, kind);
      if (seen.has(lab)) continue;
      seen.add(lab);
      list.push({ k, kind, lab, hint: { word: '', baby: 'baby', sound: 'says', verb: 'it…' }[kind], sayMatch: kind === 'baby' ? `A baby ${nm(k)} is ${an(A[k].baby)} ${A[k].baby}!` : `${an(nm(k))} ${nm(k)}!` });
    }
    return list;
  },
  play: playAnimal, preload: preloadAnimal, hasSound,
  soundForms: ['who', 'whatsay', 'tfsnd', 'verb', 'tfverb'],
  learnExtra: k => `${A[k].baby ? `<span class="lcat">🍼 baby: <b>${A[k].baby}</b></span>` : ''}${A[k].snd ? `<span class="lcat">🔊 ${A[k].snd}</span>` : ''}`,
  sayLearn: k => `${an(nm(k))} ${nm(k)}.${A[k].snd ? ' ' + A[k].snd : ''}`,
  albumExtra: k => `<p>${A[k].baby ? `🍼 baby: <b>${A[k].baby}</b> · ` : ''}${A[k].snd ? `🔊 <b>${A[k].snd}</b>` : ''}</p>`,
  credits: `<a href="${CREDIT_URL}" target="_blank" rel="noopener">${CREDIT}</a> · animal sounds: Wikimedia Commons (credits in the album)`,
  albumCredits: `<small class="credit"><a href="${CREDIT_URL}" target="_blank" rel="noopener">${CREDIT}</a></small><details class="credits"><summary>Sound credits · Ses kaynakları</summary><p class="tr">Real animal recordings from Wikimedia Commons (played from Wikimedia, a short part of each):</p><ul>${Object.entries(SOUND).map(([k, x]) => `<li>${nm(k)}: <a href="${PAGE}${encodeURIComponent(x.file.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(x.file)}</a> · ${esc(x.by)} · ${x.licUrl ? `<a href="${x.licUrl}" target="_blank" rel="noopener">${x.lic}</a>` : x.lic}</li>`).join('')}</ul></details>`
});
start();
