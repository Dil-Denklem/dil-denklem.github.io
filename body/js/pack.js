/* Body parts: words and questions (the pack for the shared DIL & DENKLEM engine).
   Item fields (key = singular): pl plural (pairs are named in the plural) · n Turkish · c group · g first class
   e picture (if any) · part on the body picture · use what we do with it · ache · d/dt riddle + Turkish */
import { vocab } from '../../core/js/vocab.js';
import { plural } from '../../core/js/practice.js';
import { bodySvg, ACCEPT } from './svg.js';

export const I = {
  head: { n: 'baş', c: 'head', g: 2, part: 'head', ache: 'headache', acheTr: 'baş ağrısı' },
  hair: { n: 'saç', c: 'head', g: 2, part: 'hair', d: 'I grow on your head. You can cut me.', dt: 'Başında uzarım. Beni kesebilirsin.' },
  eye: { pl: 'eyes', n: 'gözler', c: 'head', g: 2, e: '👁️', part: 'eye', use: 'see', useTr: 'görmek' },
  ear: { pl: 'ears', n: 'kulaklar', c: 'head', g: 2, e: '👂', part: 'ear', use: 'hear', useTr: 'duymak', ache: 'earache', acheTr: 'kulak ağrısı' },
  nose: { n: 'burun', c: 'head', g: 2, e: '👃', part: 'nose', use: 'smell', useTr: 'koklamak', d: 'I am in the middle of your face. You smell flowers with me.', dt: 'Yüzünün ortasındayım. Benimle çiçek koklarsın.' },
  mouth: { n: 'ağız', c: 'head', g: 2, e: '👄', part: 'mouth', use: 'talk', useTr: 'konuşmak' },
  arm: { pl: 'arms', n: 'kollar', c: 'arms', g: 2, e: '💪', part: 'arm' },
  hand: { pl: 'hands', n: 'eller', c: 'arms', g: 2, e: '✋', part: 'hand', use: 'clap', useTr: 'alkışlamak' },
  finger: { pl: 'fingers', n: 'parmaklar', c: 'arms', g: 2, e: '👆', part: 'finger' },
  leg: { pl: 'legs', n: 'bacaklar', c: 'legs', g: 2, e: '🦵', part: 'leg', use: 'walk', useTr: 'yürümek' },
  foot: { pl: 'feet', n: 'ayaklar', c: 'legs', g: 2, e: '🦶', part: 'foot', use: 'kick a ball', useTr: 'topa vurmak', irr: 1 },
  tummy: { n: 'karın', c: 'body', g: 2, part: 'tummy', ache: 'stomachache', acheTr: 'karın ağrısı' },
  tooth: { pl: 'teeth', n: 'dişler', c: 'head', g: 3, e: '🦷', part: 'tooth', use: 'bite', useTr: 'ısırmak', irr: 1, ache: 'toothache', acheTr: 'diş ağrısı', d: 'I am white and hard. You bite and chew with me.', dt: 'Beyaz ve sertim. Benimle ısırır ve çiğnersin.' },
  neck: { n: 'boyun', c: 'body', g: 3, part: 'neck', d: 'I am between your head and your body.', dt: 'Başınla gövden arasındayım.' },
  shoulder: { pl: 'shoulders', n: 'omuzlar', c: 'body', g: 3, part: 'shoulder' },
  knee: { pl: 'knees', n: 'dizler', c: 'legs', g: 3, part: 'knee', d: 'I am in the middle of your leg. I help you to bend it.', dt: 'Bacağının ortasındayım. Onu bükmene yardım ederim.' },
  toe: { pl: 'toes', n: 'ayak parmakları', c: 'legs', g: 3, part: 'toe' },
  chin: { n: 'çene', c: 'head', g: 3, part: 'chin' },
  elbow: { pl: 'elbows', n: 'dirsekler', c: 'arms', g: 4, part: 'elbow', d: 'I am in the middle of your arm.', dt: 'Kolunun ortasındayım.' },
  thumb: { pl: 'thumbs', n: 'başparmaklar', c: 'arms', g: 4, e: '👍', part: 'thumb' },
  cheek: { pl: 'cheeks', n: 'yanaklar', c: 'head', g: 4, part: 'cheek' },
  eyebrow: { pl: 'eyebrows', n: 'kaşlar', c: 'head', g: 4, part: 'eyebrow', d: 'We are above your eyes.', dt: 'Gözlerinin üstündeyiz.' },
  chest: { n: 'göğüs', c: 'body', g: 4, part: 'chest' },
  tongue: { n: 'dil', c: 'head', g: 4, e: '👅', part: 'tongue', use: 'taste', useTr: 'tatmak', d: 'I am pink and I live in your mouth. You taste food with me.', dt: 'Pembeyim ve ağzında yaşarım. Benimle yemeğin tadına bakarsın.' },
  brain: { n: 'beyin', c: 'inside', g: 5, e: '🧠', use: 'think', useTr: 'düşünmek', d: 'I am inside your head. You think and learn with me.', dt: 'Kafanın içindeyim. Benimle düşünür ve öğrenirsin.' },
  heart: { n: 'kalp', c: 'inside', g: 5, e: '🫀', d: 'I am inside your chest. I beat all day and all night.', dt: 'Göğsünün içindeyim. Gece gündüz atarım.' },
  lung: { pl: 'lungs', n: 'akciğerler', c: 'inside', g: 5, e: '🫁', use: 'breathe', useTr: 'nefes almak', d: 'We are inside your chest. You breathe with us.', dt: 'Göğsünün içindeyiz. Bizimle nefes alırsın.' },
  bone: { pl: 'bones', n: 'kemikler', c: 'inside', g: 5, e: '🦴', d: 'We are hard and white. We make your body strong.', dt: 'Sert ve beyazız. Vücudunu güçlü yaparız.' }
};

const nm = k => I[k].pl || k;
const isAre = k => I[k].pl ? 'are' : 'is';
const PLACE = { head: ['head', 'başın'], arms: ['arms and hands', 'kolların ve ellerin'], body: ['body', 'gövdenin'], legs: ['legs and feet', 'bacakların ve ayakların'] };
const cats = { head: ['Head', 'Baş', '🙂'], arms: ['Arms & hands', 'Kollar ve eller', '💪'], body: ['Body', 'Gövde', '👕'], legs: ['Legs & feet', 'Bacaklar ve ayaklar', '🦵'] };
const SK = { tap: 'name', what: 'name', find: 'name', listen: 'name', spell: 'name', home: 'where', which: 'where', tfcat: 'where', odd: 'where', plural: 'plural', use: 'use', ache: 'describe', riddle: 'describe', sentence: 'describe', tfname: 'name', tren: 'name', count: 'plural', gap: 'more', build: 'more' };
const R = {
  name: { t: 'Body parts', tr: 'Vücut bölümleri', ic: '👀' }, where: { t: 'Where is it?', tr: 'Vücudun neresinde?', ic: '🧍' },
  plural: { t: 'One or two?', tr: 'Tekil ve çoğul', ic: '✌️' }, use: { t: 'What do we use it for?', tr: 'Ne için kullanırız?', ic: '👂' },
  describe: { t: 'Who am I?', tr: 'Ben neyim?', ic: '🕵️' }, more: { t: 'Word builder', tr: 'Kelime ustası', ic: '🧩' }, mix: { t: 'Bonus round', tr: 'Bonus tur', ic: '🎁' }, all: { t: 'Quick round', tr: 'Hızlı tur', ic: '⚡' }
};
const F2 = ['tap', 'what', 'find', 'listen', 'home', 'which'], F3 = [...F2, 'plural', 'tfcat'], F4 = [...F3, 'use', 'odd'], F5 = [...F4, 'spell', 'riddle', 'sentence', 'ache'];
const G = {
  2: { l: '2nd grade', tr: '2. sınıf', f: F2, n: 3, r: [['name', 5], ['where', 5], ['mix', 5]] },
  3: { l: '3rd grade', tr: '3. sınıf', f: F3, n: 3, r: [['name', 4], ['where', 4], ['plural', 4], ['more', 3]] },
  4: { l: '4th grade', tr: '4. sınıf', f: F4, n: 4, r: [['name', 4], ['where', 4], ['plural', 4], ['use', 4], ['more', 4]] },
  5: { l: '5th & 6th grade', tr: '5. ve 6. sınıf', f: F5, n: 4, r: [['name', 4], ['where', 3], ['plural', 3], ['use', 3], ['describe', 3], ['more', 4]] }
};
const TWO = new Set(['eye', 'ear', 'arm', 'hand', 'leg', 'foot', 'shoulder', 'knee', 'elbow', 'thumb', 'cheek', 'eyebrow', 'lung']), TEN = new Set(['finger', 'toe']);
const an = w => /^[aeiou]/.test(w) ? 'an' : 'a';
const cap1 = s => s[0].toLocaleUpperCase('tr') + s.slice(1);
const touch = k => I[k].pl ? `Touch your ${nm(k)}!` : `Touch your ${k}!`;

export const V = vocab({
  items: I, G, SK, cats, catList: ['head', 'arms', 'body', 'legs'], nm,
  picQ: k => I[k].part ? { svg: bodySvg({ hl: I[k].part }) } : { big: I[k].e },
  text: {
    home: ['Where is it?', 'Vücudun neresinde?'],
    what: ['What is it?', 'Bu ne?'],
    which: c => [`Which one is part of your ${PLACE[c][0]}?`, `Hangisi ${PLACE[c][1]} bir parçası?`],
    odd: c => [`Which one is NOT part of your ${PLACE[c][0]}?`, `Hangisi ${PLACE[c][1]} bir parçası değil?`],
    say: (k, c) => `Your ${nm(k)} ${isAre(k)} part of your ${PLACE[c][0]}.`,
    sayTr: (k, c) => `${cap1(I[k].n)}, ${PLACE[c][1]} bir parçasıdır.`
  },
  practice: {
    single: k => k,
    plural: k => I[k].pl || plural(k),
    thisIs: k => I[k].pl ? `These are my ${I[k].pl}.` : `This is my ${k}.`,
    tfCap: { 2: 9, 3: 10, 4: 13, 5: 27 },
    sentences(k, g) {
      const a = I[k], N = nm(k), out = [];
      if (a.c === 'inside') out.push(a.pl ? `These are my ${N}.` : `This is my ${N}.`, `I have ${a.pl ? N : `${an(k)} ${k}`}.`);
      else out.push(a.pl ? `These are my ${a.pl}.` : `This is my ${k}.`, `Touch your ${N}!`, `Point to your ${N}!`);
      if (g >= 4) {
        if (a.use && a.use !== 'use') out.push(`I ${a.use} with my ${N}.`);
        if (TEN.has(k)) out.push(`I have ten ${a.pl}.`); else if (TWO.has(k)) out.push(`I have two ${a.pl}.`); else if (!a.pl && k !== 'hair' && a.c !== 'inside') out.push(`I have one ${k}.`);
        out.push(`Where ${a.pl ? 'are' : 'is'} your ${N}?`);
      }
      if (g >= 5) {
        if (a.ache) out.push(`I have ${an(a.ache)} ${a.ache}.`);
        if (k !== 'hair' && a.c !== 'inside') out.push(a.pl ? `My ${a.pl} hurt.` : `My ${k} hurts.`);
        if (a.d) { const s1 = a.d.split(/(?<=[.!?])\s/)[0]; out.push(s1); }
      }
      return out;
    }
  },
  listenQ: (k, g, H) => I[k].part
    ? { svg: bodySvg({ tap: true }), tap: true, part: I[k].part, accept: ACCEPT[I[k].part], pr: 'Listen and touch!', tr: 'Dinle ve dokun!', hear: touch(k), auto: true, listen: true, cap: nm(k), ctr: I[k].n, say: touch(k).replace('Touch your', 'Your').replace('!', '.') }
    : { pr: 'Listen and find!', tr: 'Dinle ve bul!', hear: nm(k), auto: true, listen: true, img: true, opts: H.choices(k, H.lvlKeys(g).filter(z => I[z].e), G[g].n, nm, 'img', z => `${nm(z)} · ${I[z].n}`), cap: nm(k), ctr: I[k].n, say: nm(k) },
  extraBank(k, g, add) {
    if (I[k].part) add('tap', k);
    if (I[k].pl) add('plural', k);
    if (I[k].use) add('use', k);
    if (I[k].ache) add('ache', k);
  },
  extraMk({ f, k }, g, H) {
    const a = I[k], P = H.lvlKeys(g), n = G[g].n;
    if (f === 'tap') return { svg: bodySvg({ tap: true }), tap: true, part: a.part, accept: ACCEPT[a.part], pr: touch(k), tr: `Doğru yere dokun: ${a.n}`, hear: touch(k), cap: nm(k), ctr: a.n, say: nm(k), sec: 12 };
    if (f === 'plural') {
      const right = a.pl, wrong = a.irr ? [`${k}s`, k] : [k, `${k}es`];
      return { ...(a.part ? { svg: bodySvg({ hl: a.part }) } : { big: a.e }), pr: `One ${k}, two…`, tr: 'Bir tane, iki tane…', hear: `One ${k}, two…`, opts: H.sh([right, ...wrong]).map(l => ({ l, ok: l === right })), cap: `one ${k}, two ${right}`, ctr: a.n,
        say: `One ${k}, two ${right}.`, tip: a.irr ? ['Some words change in the plural: foot → feet, tooth → teeth.', 'Bazı kelimeler çoğulda değişir: foot → feet, tooth → teeth.'] : ['Most words add -s in the plural: eye → eyes, hand → hands.', 'Çoğu kelimeye çoğulda -s eklenir: eye → eyes.'] };
    }
    if (f === 'use') {
      const pool = P.filter(z => I[z].use && I[z].use !== a.use);
      return { pr: `We ${a.use} with our…`, tr: `${cap1(a.useTr)} için neyi kullanırız?`, hear: `We ${a.use} with our…`, opts: H.choices(k, [k, ...pool], n, nm, 'both', z => I[z].n), cap: `We ${a.use} with our ${nm(k)}.`, ctr: `${cap1(a.useTr)}: ${a.n}`, say: `We ${a.use} with our ${nm(k)}.` };
    }
    if (f === 'ache') {
      const pool = P.filter(z => I[z].ache && z !== k);
      return { ...(a.part ? { svg: bodySvg({ hl: a.part }) } : {}), pr: `My ${k === 'tummy' ? 'tummy' : k} hurts. I have a…`, tr: 'Neren ağrıyor?', hear: `My ${k} hurts. I have a…`, opts: H.sh([k, ...H.sh(pool).slice(0, n - 1)]).map(z => ({ l: I[z].ache, after: I[z].acheTr, ok: z === k })), cap: `I have a ${a.ache}.`, ctr: a.acheTr, say: `My ${k} hurts. I have a ${a.ache}.`, tip: ['-ache means pain: headache, toothache, earache, stomachache.', '-ache ağrı demektir: headache = baş ağrısı, toothache = diş ağrısı.'] };
    }
  },
  memoryLabel: k => ({ lab: nm(k), kind: 'word' })
});

export const PACK = {
  id: 'body', title: 'Body Parts', tr: 'Vücut Bölümleri', mascot: '🐵',
  items: I, nm, G, R, SK, BANK: V.BANK, mk: V.mk, build: V.build, plan: V.plan, lvlKeys: V.lvlKeys, daily: V.daily,
  cats, catList: ['head', 'arms', 'body', 'legs'], catOf: V.catOf,
  rushName: 'Body Rush', rushText: 'Where is it? Sort the body parts before they land!', rushTr: 'Vücudun neresinde? Yere düşmeden ayır!',
  tugForms: ['what', 'find', 'which', 'odd', 'plural', 'use', 'ache', 'riddle', 'tfcat'],
  memoryPairs: V.memoryPairs,
  learnPic: k => I[k].part ? `<div class="svgq">${bodySvg({ hl: I[k].part })}</div>` : `<span class="lpic">${I[k].e}</span>`,
  learnExtra: k => `${I[k].pl ? `<span class="lcat">one ${k} · two ${I[k].pl}</span>` : ''}${I[k].use ? `<span class="lcat">We ${I[k].use} with our ${nm(k)}.</span>` : ''}`,
  sayLearn: k => I[k].pl ? `${nm(k)}. One ${k}, two ${I[k].pl}.` : `${k}.`,
  albumExtra: k => `${I[k].part ? `<div class="svgq sm">${bodySvg({ hl: I[k].part })}</div>` : ''}<p>${I[k].pl ? `one ${k} · two <b>${I[k].pl}</b>` : ''}</p>`
};
