/* Clothes: words and questions (the pack for the shared DIL & DENKLEM engine).
   Item fields: w English (if not the key) · e picture · n Turkish · c where you wear it (head, body, legs, feet; hands/bags are not sorted)
   g first class · pl plural noun (no "a") · pair "a pair of" · temp hot/cold · d/dt riddle + Turkish */
import { vocab } from '../../core/js/vocab.js';
import { COLOURS } from '../../core/js/practice.js';

export const I = {
  tshirt: { w: 'T-shirt', e: '👕', n: 'tişört', c: 'body', g: 2, temp: 'hot' },
  trousers: { e: '👖', n: 'pantolon', c: 'legs', g: 2, pl: 1, pair: 1 },
  dress: { e: '👗', n: 'elbise', c: 'body', g: 2, temp: 'hot' },
  shoes: { e: '👞', n: 'ayakkabı', c: 'feet', g: 2, pl: 1, pair: 1 },
  hat: { e: '👒', n: 'şapka', c: 'head', g: 2, temp: 'hot', d: 'You wear me on your head. I keep the sun off your face.', dt: 'Başına takarsın. Güneşi yüzünden uzak tutarım.' },
  socks: { e: '🧦', n: 'çorap', c: 'feet', g: 2, pl: 1, pair: 1, temp: 'cold' },
  coat: { e: '🧥', n: 'palto', c: 'body', g: 2, temp: 'cold', d: 'You wear me over your clothes when it is cold.', dt: 'Soğukta kıyafetlerinin üstüne giyersin.' },
  shorts: { e: '🩳', n: 'şort', c: 'legs', g: 2, pl: 1, pair: 1, temp: 'hot' },
  cap: { e: '🧢', n: 'kep', c: 'head', g: 2 },
  scarf: { e: '🧣', n: 'atkı', c: 'body', g: 2, temp: 'cold', d: 'You wear me around your neck when it is cold.', dt: 'Soğukta boynuna sararsın.' },
  gloves: { e: '🧤', n: 'eldiven', c: 'hands', g: 2, pl: 1, pair: 1, temp: 'cold', d: 'You wear me on your hands in winter.', dt: 'Kışın ellerine giyersin.' },
  boots: { e: '👢', n: 'çizme', c: 'feet', g: 2, pl: 1, pair: 1, temp: 'cold', d: 'You wear me on your feet in the rain or the snow.', dt: 'Yağmurda ya da karda ayağına giyersin.' },
  shirt: { e: '👔', n: 'gömlek', c: 'body', g: 3 },
  trainers: { e: '👟', n: 'spor ayakkabı', c: 'feet', g: 3, pl: 1, pair: 1, d: 'You wear me to run and to play sports.', dt: 'Koşmak ve spor yapmak için giyersin.' },
  sunglasses: { e: '🕶️', n: 'güneş gözlüğü', c: 'head', g: 3, pl: 1, pair: 1, temp: 'hot', d: 'You wear me over your eyes when it is sunny.', dt: 'Güneşli havada gözlerine takarsın.' },
  glasses: { e: '👓', n: 'gözlük', c: 'head', g: 3, pl: 1, pair: 1, d: 'I help you to see and to read.', dt: 'Görmene ve okumana yardım ederim.' },
  swimsuit: { e: '🩱', n: 'mayo', c: 'body', g: 3, temp: 'hot', d: 'You wear me in the sea or in the swimming pool.', dt: 'Denizde ya da havuzda giyersin.' },
  blouse: { e: '👚', n: 'bluz', c: 'body', g: 3 },
  flipflops: { w: 'flip-flops', e: '🩴', n: 'parmak arası terlik', c: 'feet', g: 3, pl: 1, pair: 1, temp: 'hot', d: 'You wear me on your feet at the beach.', dt: 'Plajda ayağına giyersin.' },
  heels: { w: 'high heels', e: '👠', n: 'topuklu ayakkabı', c: 'feet', g: 4, pl: 1, pair: 1 },
  tophat: { w: 'top hat', e: '🎩', n: 'silindir şapka', c: 'head', g: 4, d: 'I am a tall black hat. Magicians wear me.', dt: 'Uzun siyah bir şapkayım. Sihirbazlar beni takar.' },
  walkingboots: { w: 'walking boots', e: '🥾', n: 'yürüyüş botu', c: 'feet', g: 4, pl: 1, pair: 1, temp: 'cold' },
  labcoat: { w: 'lab coat', e: '🥼', n: 'önlük', c: 'body', g: 4, d: 'Doctors and scientists wear me.', dt: 'Doktorlar ve bilim insanları beni giyer.' },
  umbrella: { e: '☂️', n: 'şemsiye', c: 'hands', g: 4, d: 'I keep you dry when it rains.', dt: 'Yağmur yağınca seni kuru tutarım.' },
  handbag: { e: '👜', n: 'el çantası', c: 'bags', g: 4 },
  backpack: { e: '🎒', n: 'sırt çantası', c: 'bags', g: 4, d: 'You carry your books to school in me.', dt: 'Kitaplarını okula benimle taşırsın.' },
  crown: { e: '👑', n: 'taç', c: 'head', g: 5, d: 'A king or a queen wears me on their head.', dt: 'Bir kral ya da kraliçe beni başına takar.' },
  ring: { e: '💍', n: 'yüzük', c: 'hands', g: 5, d: 'You wear me on your finger.', dt: 'Parmağına takarsın.' },
  kimono: { e: '👘', n: 'kimono', c: 'body', g: 5 },
  ballet: { w: 'ballet shoes', e: '🩰', n: 'bale ayakkabısı', c: 'feet', g: 5, pl: 1, pair: 1, d: 'Dancers wear me on their feet.', dt: 'Dansçılar beni ayaklarına giyer.' },
  vest: { w: 'safety vest', e: '🦺', n: 'güvenlik yeleği', c: 'body', g: 5, d: 'Builders wear me so that people can see them.', dt: 'İnşaat işçileri görünmek için beni giyer.' }
};

const PLACE = { head: ['on your head', 'başa'], body: ['on your body', 'vücuda'], legs: ['on your legs', 'bacaklara'], feet: ['on your feet', 'ayaklara'] };
const cats = { head: ['Head', 'Baş', '🙂'], body: ['Body', 'Vücut', '🧍'], legs: ['Legs', 'Bacaklar', '🦵'], feet: ['Feet', 'Ayaklar', '🦶'] };
const SK = { home: 'where', which: 'where', tfcat: 'where', odd: 'where', what: 'name', find: 'name', listen: 'name', spell: 'name', weather: 'weather', wear: 'weather', puton: 'weather', pair: 'pair', riddle: 'describe', sentence: 'describe', tfname: 'name', tren: 'name', count: 'more', colour: 'more', gap: 'more', build: 'more' };
const R = {
  where: { t: 'Where do you wear it?', tr: 'Nerede giyilir?', ic: '🧍' }, name: { t: 'Clothes names', tr: 'Kıyafet isimleri', ic: '👕' },
  weather: { t: 'Hot or cold?', tr: 'Sıcak mı soğuk mu?', ic: '☀️' }, pair: { t: 'A pair of…', tr: 'Bir çift…', ic: '🧦' },
  describe: { t: 'What is it?', tr: 'Bu ne?', ic: '🕵️' }, more: { t: 'Word builder', tr: 'Kelime ustası', ic: '🧩' }, mix: { t: 'Bonus round', tr: 'Bonus tur', ic: '🎁' }, all: { t: 'Quick round', tr: 'Hızlı tur', ic: '⚡' }
};
const F2 = ['home', 'which', 'what', 'find', 'listen'], F3 = [...F2, 'tfcat', 'weather', 'pair'], F4 = [...F3, 'odd', 'wear'], F5 = [...F4, 'spell', 'riddle', 'sentence', 'puton'];
const G = {
  2: { l: '2nd grade', tr: '2. sınıf', f: F2, n: 3, r: [['where', 5], ['name', 5], ['mix', 5]] },
  3: { l: '3rd grade', tr: '3. sınıf', f: F3, n: 3, r: [['where', 4], ['name', 4], ['weather', 4], ['more', 3]] },
  4: { l: '4th grade', tr: '4. sınıf', f: F4, n: 4, r: [['where', 4], ['name', 4], ['weather', 4], ['pair', 4], ['more', 4]] },
  5: { l: '5th & 6th grade', tr: '5. ve 6. sınıf', f: F5, n: 4, r: [['where', 4], ['name', 3], ['weather', 3], ['pair', 3], ['describe', 3], ['more', 4]] }
};
const TEMP = { hot: ['hot', 'sıcak', '☀️'], cold: ['cold', 'soğuk', '❄️'] };
const pairPhrase = (k, nm) => `a pair of ${nm(k)}`;

export const V = vocab({
  items: I, G, SK, cats, catList: ['head', 'body', 'legs', 'feet'],
  nm: k => I[k].w || k,
  text: {
    home: ['Where do you wear it?', 'Nerede giyilir?'],
    which: c => [`Which one do you wear ${PLACE[c][0]}?`, `Hangisi ${PLACE[c][1]} giyilir?`],
    odd: c => [`Which one do you NOT wear ${PLACE[c][0]}?`, `Hangisi ${PLACE[c][1]} giyilmez?`],
    say: (k, c) => `You wear ${I[k].pl ? (I[k].w || k) : (/^[aeiou]/i.test(I[k].w || k) ? 'an ' : 'a ') + (I[k].w || k)} ${PLACE[c][0]}.`,
    sayTr: (k, c) => `${I[k].n[0].toLocaleUpperCase('tr')}${I[k].n.slice(1)} ${PLACE[c][1]} giyilir.`
  },
  extraBank(k, g, add) {
    if (I[k].temp) { add('weather', k); add('wear', k); add('puton', k); }
    add('pair', k);
  },
  extraMk({ f, k }, g, H) {
    const a = I[k], N = H.nm(k), P = H.lvlKeys(g);
    if (f === 'weather') {
      const t = a.temp;
      return { big: a.e, pr: 'Do you wear it when it is hot or cold?', tr: 'Sıcakta mı soğukta mı giyilir?', hear: `${H.up(H.ka(k))}. Hot or cold?`, opts: [{ l: 'Hot ☀️', after: 'Sıcak', ok: t === 'hot' }, { l: 'Cold ❄️', after: 'Soğuk', ok: t === 'cold' }], tf: true, cap: `You wear ${H.ka(k)} when it is ${t}.`, ctr: `${a.n}: ${TEMP[t][1]} hava`, say: `You wear ${H.ka(k)} when it is ${t}.` };
    }
    if (f === 'wear') {
      const t = a.temp, other = t === 'hot' ? 'cold' : 'hot';
      const pool = H.sh(P.filter(z => I[z].temp === other)).slice(0, G[g].n - 1);
      const pr = t === 'cold' ? `It is cold ❄️. Put on your…` : `It is very hot ☀️. Wear your…`;
      return { pr, tr: t === 'cold' ? 'Hava soğuk. Ne giyersin?' : 'Hava çok sıcak. Ne giyersin?', hear: pr, opts: H.sh([k, ...pool]).map(z => ({ l: H.nm(z), e: I[z].e, after: I[z].n, ok: z === k })), cap: `${pr.replace('…', '')} ${N}!`, ctr: `${a.n} (${TEMP[t][1]} hava)`, say: `${pr.replace('…', '')} ${N}!` };
    }
    if (f === 'puton') {
      const w = Math.random() < 0.5 ? 'hot' : 'cold', on = a.temp === w;
      const pr = `It is ${w} ${TEMP[w][2]}. ______ your ${N}!`;
      return { big: a.e, pr, tr: on ? 'Giy mi, çıkar mı?' : 'Giy mi, çıkar mı?', hear: `It is ${w}. Put on or take off your ${N}?`, opts: [{ l: 'Put on', after: 'Giy', ok: on }, { l: 'Take off', after: 'Çıkar', ok: !on }], tf: true, cap: `It is ${w}. ${on ? 'Put on' : 'Take off'} your ${N}!`, ctr: `Hava ${TEMP[w][1]}: ${a.n} ${on ? 'giy' : 'çıkar'}!`, say: `It is ${w}. ${on ? 'Put on' : 'Take off'} your ${N}!`, tip: ['Put on = wear it now · Take off = remove it', 'Put on = giymek · Take off = çıkarmak'] };
    }
    if (f === 'pair') {
      const right = a.pair ? pairPhrase(k, H.nm) : `${H.an(N)} ${N}`;
      const wrong = a.pair ? [`${H.an(N)} ${N}`, `one ${N}`] : [`a pair of ${N}`, `${N}s`];
      return { big: a.e, pr: 'Which is right?', tr: 'Hangisi doğru?', hear: N, opts: H.sh([right, ...wrong]).map(l => ({ l, ok: l === right })), cap: right, ctr: a.pair ? `bir çift ${a.n}` : a.n,
        say: `${right}.`, tip: a.pair ? ['Things that come in twos (trousers, shoes, socks, glasses) take "a pair of".', 'İki parçalı şeyler için (pantolon, ayakkabı, çorap, gözlük) "a pair of" deriz.'] : ['One thing: "a" or "an" (an before a, e, i, o, u).', 'Tek bir şey: "a" ya da "an" (a, e, i, o, u ile başlıyorsa "an").'] };
    }
  },
  memoryLabel: (k, g) => ({ lab: I[k].w || k, kind: 'word' }),
  practice: {
    colours: true,
    pairs: k => !!I[k].pl,
    thisIs: k => I[k].pl ? `These are ${I[k].w || k}.` : `This is ${/^[aeiou]/i.test(I[k].w || k) ? 'an' : 'a'} ${I[k].w || k}.`,
    colourName: (k, c) => I[k].pl ? `${c.w} ${I[k].w || k}` : `${/^[aeiou]/.test(c.w) ? 'an' : 'a'} ${c.w} ${I[k].w || k}`,
    sentences(k, g) {
      const a = I[k], N = a.w || k, one = a.pl ? N : `${/^[aeiou]/i.test(N) ? 'an' : 'a'} ${N}`, be = a.pl ? 'are' : 'is';
      const out = [`I like my ${N}.`, a.pl ? `These are my ${N}.` : `This is my ${N}.`, `I am wearing ${one}.`];
      COLOURS.slice(0, g <= 3 ? 8 : COLOURS.length).forEach(c => out.push(`I have ${a.pl ? `${c.w} ${N}` : `${/^[aeiou]/.test(c.w) ? 'an' : 'a'} ${c.w} ${N}`}.`));
      if (g >= 4) {
        if (PLACE[a.c]) out.push(`I wear ${one} ${PLACE[a.c][0].replace('your', 'my')}.`);
        if (a.temp) out.push(`I wear ${one} when it is ${a.temp}.`);
        out.push(`Where ${be} my ${N}?`);
      }
      if (g >= 5) out.push(`Put on your ${N}!`, `Take off your ${N}!`, `My ${N} ${be} too big.`, `Your ${N} ${be} very nice.`);
      return out;
    }
  }
});

export const PACK = {
  id: 'clothes', title: 'Clothes', tr: 'Kıyafetler', mascot: '🦊',
  items: I, nm: V.nm, G, R, SK, BANK: V.BANK, mk: V.mk, build: V.build, plan: V.plan, lvlKeys: V.lvlKeys, daily: V.daily,
  cats, catList: ['head', 'body', 'legs', 'feet'], catOf: V.catOf,
  rushName: 'Wardrobe Rush', rushText: 'Where do you wear it? Sort the clothes before they land!', rushTr: 'Nerede giyilir? Kıyafetleri yere düşmeden ayır!',
  tugForms: ['what', 'find', 'listen', 'which', 'odd', 'weather', 'wear', 'pair', 'riddle', 'tfcat'],
  memoryPairs: V.memoryPairs,
  learnExtra: k => `${I[k].pair ? `<span class="lcat">👟👟 a pair of ${V.nm(k)}</span>` : ''}${I[k].temp ? `<span class="lcat">${TEMP[I[k].temp][2]} ${TEMP[I[k].temp][0]} · ${TEMP[I[k].temp][1]}</span>` : ''}`,
  sayLearn: k => I[k].pair ? `${V.nm(k)}. A pair of ${V.nm(k)}.` : `${V.ka(k)}.`,
  albumExtra: k => `<p>${I[k].pair ? `a pair of <b>${V.nm(k)}</b> · ` : ''}${I[k].temp ? `${TEMP[I[k].temp][2]} ${TEMP[I[k].temp][0]}` : ''}</p>`
};
