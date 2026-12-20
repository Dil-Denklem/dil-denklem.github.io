/* Extra practice questions shared by the vocabulary games (Animal Safari, Clothes, Body Parts).
   Each one teaches something on top of the word itself:
   tfname  "This is a cow." True or false? (reading a whole sentence)
   tren    Turkish word → English word (the answers stay in English)
   count   How many? Numbers to 10 with the right plural: three mice, two pairs of socks
   colour  What colour is it? The picture is painted in that colour: a red hat, blue socks (Clothes)
   gap     Which letter is missing? (spelling)
   build   Put the words in order (sentences with the word)
   Pure functions: no page access, so Node tests can run them. */
import { sh, up, an } from './ui.js';

export const NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const IRR = { mouse: 'mice', goose: 'geese', sheep: 'sheep', fish: 'fish', deer: 'deer', ox: 'oxen', foot: 'feet', tooth: 'teeth', child: 'children', man: 'men', woman: 'women', person: 'people' };

/* English plural of a noun or of the last word of a phrase (polar bear → polar bears) */
export function plural(w) {
  const i = w.lastIndexOf(' '), head = w.slice(0, i + 1), last = w.slice(i + 1), l = last.toLowerCase();
  let p;
  if (IRR[l]) p = IRR[l];
  else if (/(wolf|leaf|scarf|calf|half|shelf)$/i.test(last)) p = last.slice(0, -1) + 'ves';
  else if (/(knife|life|wife)$/i.test(last)) p = last.slice(0, -2) + 'ves';
  else if (/[^aeiou]y$/i.test(last)) p = last.slice(0, -1) + 'ies';
  else if (/(s|sh|ch|x|z)$/i.test(last) || /(potato|tomato|hero|mosquito|buffalo)$/i.test(last)) p = last + 'es';
  else p = last + 's';
  return head + p;
}
export const regular = (s, p) => p === s + 's';

/* colours: the picture is tinted with a CSS filter (sepia turns it orange, hue-rotate moves it round the colour wheel) */
export const COLOURS = [
  { w: 'red', tr: 'kırmızı', rgb: [0.92, 0.12, 0.12] },
  { w: 'yellow', tr: 'sarı', rgb: [1, 0.86, 0.08] },
  { w: 'blue', tr: 'mavi', rgb: [0.1, 0.42, 0.95] },
  { w: 'green', tr: 'yeşil', rgb: [0.12, 0.68, 0.18] },
  { w: 'orange', tr: 'turuncu', rgb: [1, 0.48, 0.04] },
  { w: 'pink', tr: 'pembe', rgb: [1, 0.42, 0.72] },
  { w: 'black', tr: 'siyah', rgb: [0.2, 0.2, 0.2], a: 1, o: -0.08 },
  { w: 'white', tr: 'beyaz', rgb: [1, 1, 1], a: 1.15, o: 0.22 },
  { w: 'purple', tr: 'mor', rgb: [0.58, 0.2, 0.8] },
  { w: 'brown', tr: 'kahverengi', rgb: [0.6, 0.34, 0.14] },
  { w: 'grey', tr: 'gri', rgb: [0.62, 0.62, 0.62] }
];
/* colour matrix for an SVG filter: keeps the picture's light and shade, painted in one colour */
export const tintMatrix = c => { const a = c.a || 1.35, o = c.o || 0; return c.rgb.map(v => `${(v * 0.3 * a).toFixed(3)} ${(v * 0.59 * a).toFixed(3)} ${(v * 0.11 * a).toFixed(3)} 0 ${o}`).join(' ') + ' 0 0 0 1 0'; };
const colourCount = g => g <= 2 ? 8 : COLOURS.length;
const VOW = 'aeiou', CON = 'bcdfghklmnprstwy';

/* cfg: I, nm, ka, keys(g), pic(k) → {big}|{svg}, emoji(k), tr(k), n(g) options, SK,
   single(k), plural(k), pairs(k) ("a pair of"), thisIs(k), sentences(k, g) → [..], colours (true for clothes),
   colourName(k, c) optional, tfCap {grade: distractors} */
export function practice(cfg) {
  const { I, nm, ka, keys, emoji, tr } = cfg;
  const pic = k => cfg.pic(k);
  const single = cfg.single || nm, plur = cfg.plural || (k => plural(single(k)));
  const thisIs = cfg.thisIs || (k => `This is ${ka(k)}.`);
  const cap = cfg.tfCap || { 2: 8, 3: 9, 4: 10, 5: 14 };
  const gapWord = k => { const w = nm(k); return /^[a-z]{3,}( [a-z]+)?$/.test(w) ? w : null; };
  const sentencesOf = (k, g) => (cfg.sentences ? cfg.sentences(k, g) : []).filter(s => { const n = s.split(' ').length; return n >= 3 && n <= (g <= 3 ? 5 : g === 4 ? 7 : 9); });

  /* how many: "three cows", "one pair of socks" */
  const howMany = (k, m) => cfg.pairs && cfg.pairs(k) ? `${NUM[m]} ${m === 1 ? 'pair' : 'pairs'} of ${nm(k)}` : m === 1 ? `one ${single(k)}` : `${NUM[m]} ${plur(k)}`;
  const colourName = (k, c) => cfg.colourName ? cfg.colourName(k, c) : `${an(c.w)} ${c.w} ${nm(k)}`;

  function add(k, g, push) {
    push('tren', k);
    const P = keys(g), i = P.indexOf(k), seen = new Set([nm(k)]);
    for (let j = 1, n = 0; j < P.length && n < (cap[g] || 8); j++) {
      const x = P[(i + j) % P.length];
      if (seen.has(nm(x))) continue;
      seen.add(nm(x)); push('tfname', k, x); n++;
    }
    if (emoji(k)) for (let m = 2; m <= (g <= 2 ? 5 : 10); m++) push('count', k, m);
    if (cfg.colours && emoji(k)) for (let c = 0; c < colourCount(g); c++) push('colour', k, c);
    if (g >= 3) {
      const w = gapWord(k);
      if (w) [...w].forEach((ch, p) => { if (ch !== ' ') push('gap', k, p); });
      sentencesOf(k, g).forEach((_, s) => push('build', k, s));
    }
  }

  function mk(it, g) {
    const { f, k, x } = it, P = keys(g), n = cfg.n(g), N = nm(k), T = tr(k);
    const base = { f, r: cfg.SK[f], k };
    const opts = (labels, right, after) => sh([...new Set([right, ...labels])].slice(0, n)).map(l => ({ l, e: '', after: after(l), ok: l === right }));
    switch (f) {
      case 'tfname': {
        const claim = Math.random() < 0.5 ? k : x, s = thisIs(claim);
        return { ...base, ...pic(k), tf: true, pr: 'True or false?', tr: 'Doğru mu, yanlış mı?', box: s, btr: `${nm(claim)} = ${tr(claim)}`, hear: `${s} True or false?`,
          opts: [{ l: 'True', after: 'Doğru', ok: claim === k }, { l: 'False', after: 'Yanlış', ok: claim !== k }], cap: thisIs(k), ctr: T, say: thisIs(k) };
      }
      case 'tren': {
        const others = sh(P.filter(z => z !== k && nm(z) !== N && tr(z) !== T)).slice(0, n - 1);
        return { ...base, pr: `Find the English word: “${T}”`, tr: `“${T}” İngilizcede hangisi?`, word: T,
          opts: sh([k, ...others]).map(z => ({ l: nm(z), e: '', after: tr(z), ok: z === k })), cap: N, ctr: T, say: `${up(ka(k))}!` };
      }
      case 'count': {
        const near = sh([x - 2, x - 1, x + 1, x + 2].filter(m => m >= 1 && m <= 10)), right = howMany(k, x);
        const irr = !(cfg.pairs && cfg.pairs(k)) && !regular(single(k), plur(k));
        return { ...base, skill: 'count', count: { e: emoji(k), n: x }, pr: 'How many?', tr: 'Kaç tane?', hear: 'How many?',
          opts: opts(near.map(m => howMany(k, m)), right, l => l === right ? `${x} · ${T}` : ''), cap: right, ctr: `${x} · ${T}`, say: `${up(right)}!`,
          tip: irr ? [`One ${single(k)}, two ${plur(k)}: this word changes in the plural.`, `Bu kelime çoğulda değişir: ${single(k)} → ${plur(k)}.`] : null };
      }
      case 'colour': {
        const c = COLOURS[x], right = colourName(k, c), pool = sh(COLOURS.slice(0, colourCount(g)).filter(o => o !== c));
        return { ...base, skill: 'colour', paint: { e: emoji(k), m: tintMatrix(c) }, pr: 'What colour is it?', tr: 'Ne renk?', hear: 'What colour is it?',
          opts: opts(pool.map(o => colourName(k, o)), right, l => { const o = COLOURS.find(o2 => colourName(k, o2) === l); return o ? `${o.tr} ${T}` : ''; }),
          cap: right, ctr: `${c.tr} ${T}`, say: `${up(right)}!` };
      }
      case 'gap': {
        const w = gapWord(k) || N, ch = w[x], set = VOW.includes(ch) ? VOW : CON;
        const others = sh([...set].filter(l => l !== ch)).slice(0, n - 1);
        const shown = [...w].map((l, i) => i === x ? '<b>_</b>' : l === ' ' ? '&nbsp;' : l).join(' ');
        return { ...base, skill: 'spell', ...pic(k), pr: 'Which letter is missing?', tr: 'Hangi harf eksik?', box: `<span class="gapw">${shown}</span>`, hear: w,
          opts: sh([ch, ...others]).map(l => ({ l, e: '', after: l === ch ? w : '', ok: l === ch })), cap: w, ctr: T, say: `${up(w)}! ${[...w].filter(l => l !== ' ').join(', ')}.`, sec: 14 };
      }
      case 'build': {
        const s = sentencesOf(k, g)[x] || thisIs(k), words = s.split(' ');
        let tiles = sh(words), guard = 0;
        while (tiles.join(' ') === s && guard++ < 10) tiles = sh(words);
        return { ...base, skill: 'build', ...pic(k), pr: 'Put the words in order.', tr: 'Kelimeleri doğru sıraya koy.', tiles, sp: [], join: ' ', word: s, cap: s, ctr: T, say: s, sec: 30 };
      }
    }
    return null;
  }
  return { add, mk, howMany };
}
