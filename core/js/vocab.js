/* Question banks for vocabulary games (Clothes, Body parts), built from a word list.
   Standard forms: home (sort into groups), which, tfcat (true/false), odd (odd one out), what (name the picture),
   find (picture options), listen, spell, riddle, sentence. A game adds its own forms with extraBank/extraMk.
   Pure functions: no page access, so Node tests can run them. */
import { sh, one, up, an } from './ui.js';
import { practice } from './practice.js';

export function vocab(cfg) {
  const { items: I, G } = cfg;
  const nm = cfg.nm || (k => I[k].w || k);
  const ka = k => I[k].pl ? nm(k) : `${an(nm(k))} ${nm(k)}`;
  const lvlKeys = g => Object.keys(I).filter(k => I[k].g <= g);
  const catOf = k => I[k].c;
  const sortable = k => cfg.catList.includes(catOf(k));
  const hasPic = k => !!I[k].e;

  function choices(k, pool, n, lab, mode, after) {
    const seen = new Set([lab(k)]), ks = [k];
    for (const x of sh(pool)) { if (ks.length >= n) break; const l = lab(x); if (x === k || seen.has(l)) continue; seen.add(l); ks.push(x); }
    return sh(ks).map(x => ({ l: mode === 'img' ? '' : lab(x), e: mode === 'txt' ? '' : I[x].e || '', after: after(x), ok: x === k }));
  }
  const tf = truth => [{ l: 'True', after: 'Doğru', ok: !!truth }, { l: 'False', after: 'Yanlış', ok: !truth }];
  const H = { I, nm, ka, choices, tf, lvlKeys, catOf, sh, one, up, an };
  const PR = cfg.practice ? practice({ I, nm, ka, keys: lvlKeys, pic: k => cfg.picQ ? cfg.picQ(k) : { big: I[k].e }, emoji: k => I[k].e || '', tr: k => I[k].n, n: g => G[g].n, SK: cfg.SK, ...cfg.practice }) : null;

  function bank(g) {
    const P = lvlKeys(g), out = [], add = (f, k, x) => { if (G[g].f.includes(f)) out.push({ f, k, x }); };
    for (const k of P) {
      if (sortable(k)) {
        add('home', k);
        add('which', k);
        cfg.catList.forEach(c => add('tfcat', k, c));
        cfg.catList.filter(c => c !== catOf(k)).forEach(c => add('odd', k, c));
      }
      add('what', k);
      if (hasPic(k)) add('find', k);
      add('listen', k);
      if (/^[a-z]{3,8}$/.test(nm(k))) add('spell', k);
      if (I[k].d) { add('riddle', k); add('sentence', k); }
      if (cfg.extraBank) cfg.extraBank(k, g, add, H);
      if (PR) PR.add(k, g, (f, k2, x) => out.push({ f, k: k2, x }));
    }
    return out;
  }
  const BANK = {}; for (const g in G) BANK[g] = bank(+g);

  function mk(it, g) {
    const { f, k, x } = it, a = I[k], P = lvlKeys(g), n = G[g].n, N = nm(k), q = { f, r: cfg.SK[f], k };
    const set = o => Object.assign(q, o);
    const PP = P.filter(hasPic), S = P.filter(sortable), D = P.filter(z => I[z].d), C = cfg.cats, T = cfg.text;
    const pic = () => cfg.picQ ? cfg.picQ(k) : { big: a.e };
    switch (f) {
      case 'home': return set({ home: true, cat: catOf(k), pr: T.home[0], tr: T.home[1], hear: T.home[0], ...pic(), cap: `${ka(k)} · ${C[catOf(k)][0].toLowerCase()}`, ctr: `${a.n} · ${C[catOf(k)][1].toLowerCase()}`, say: T.say(k, catOf(k)) });
      case 'which': {
        const others = cfg.catList.filter(t => t !== catOf(k)).map(t => one(S.filter(z => catOf(z) === t))).filter(Boolean).slice(0, n - 1);
        return set({ pr: T.which(catOf(k))[0], tr: T.which(catOf(k))[1], hear: T.which(catOf(k))[0], opts: sh([k, ...others]).map(z => ({ l: nm(z), e: I[z].e || '', after: `${I[z].n} · ${C[catOf(z)][1].toLowerCase()}`, ok: z === k })), cap: T.say(k, catOf(k)), ctr: `${a.n} · ${C[catOf(k)][1].toLowerCase()}`, say: T.say(k, catOf(k)) });
      }
      case 'tfcat': return set({ tf: true, pr: 'True or false?', tr: 'Doğru mu, yanlış mı?', box: T.say(k, x), btr: T.sayTr(k, x), ...pic(), hear: `${T.say(k, x)} True or false?`, opts: tf(catOf(k) === x), cap: T.say(k, catOf(k)), ctr: T.sayTr(k, catOf(k)), say: T.say(k, catOf(k)) });
      case 'odd': {
        const same = sh(S.filter(z => catOf(z) === x && z !== k)).slice(0, n - 1);
        return set({ pr: T.odd(x)[0], tr: T.odd(x)[1], opts: sh([k, ...same]).map(z => ({ l: nm(z), e: I[z].e || '', after: `${I[z].n} · ${C[catOf(z)][1].toLowerCase()}`, ok: z === k })), cap: T.say(k, catOf(k)), ctr: T.sayTr(k, catOf(k)), say: T.say(k, catOf(k)) });
      }
      case 'what': return set({ ...pic(), pr: T.what ? T.what[0] : 'What is it?', tr: T.what ? T.what[1] : 'Bu ne?', hear: T.what ? T.what[0] : 'What is it?', opts: choices(k, P, n, nm, 'txt', z => I[z].n), cap: N, ctr: a.n, say: `${up(ka(k))}!` });
      case 'find': return set({ pr: `Find: ${N}!`, tr: 'Doğru resmi bul!', hear: `Find ${ka(k)}!`, img: true, opts: choices(k, PP, n, nm, 'img', z => `${nm(z)} · ${I[z].n}`), cap: N, ctr: a.n, say: `${up(ka(k))}!` });
      case 'listen':
        if (cfg.listenQ) return set(cfg.listenQ(k, g, H));
        if (!hasPic(k)) return mk({ f: 'what', k }, g);
        return set({ pr: 'Listen and find!', tr: 'Dinle ve bul!', hear: `${up(ka(k))}.`, auto: true, listen: true, img: true, opts: choices(k, PP, n, nm, 'img', z => `${nm(z)} · ${I[z].n}`), cap: N, ctr: a.n, say: `${up(ka(k))}!` });
      case 'spell': return set({ ...pic(), pr: 'Spell the word!', tr: 'Kelimeyi harf harf yaz!', word: N, tiles: sh(N.split('')), sp: [], join: '', cap: N, ctr: a.n, say: `${up(ka(k))}! ${N.split('').join(', ')}.`, sec: 22 });
      case 'riddle': return set({ box: a.d, btr: a.dt, pr: 'What is it?', tr: 'Bu ne?', hear: a.d, opts: choices(k, D, n, nm, 'both', z => I[z].n), cap: up(ka(k)), ctr: a.n, say: `${up(ka(k))}!`, sec: 18 });
      case 'sentence': return set({ ...pic(), pr: `Which sentence is about: ${N}?`, tr: 'Doğru cümleyi seç.', long: true, opts: choices(k, D, 3, z => I[z].d, 'txt', z => I[z].dt), cap: N, ctr: a.n, say: a.d, sec: 18 });
      default: { const pq = PR && PR.mk(it, g); return set(pq || cfg.extraMk(it, g, H)); }
    }
  }

  function build(g, plan = G[g].r) {
    const used = new Set(), out = plan.map(() => []);
    const rounds = plan.map(([skill, n], ri) => {
      const items = BANK[g].filter(it => skill === 'mix' || skill === 'all' || cfg.SK[it.f] === skill), byF = {};
      for (const it of items) (byF[it.f] = byF[it.f] || []).push(it);
      return { skill, n, ri, byF, size: new Set(items.map(it => it.k)).size };
    });
    for (const { skill, n, ri, byF } of [...rounds].sort((x, y) => x.size - y.size)) {
      let forms = [];
      for (let i = 0; i < n; i++) {
        if (!forms.length) forms = sh(Object.keys(byF));
        const f = forms.pop(), list = sh(byF[f]);
        let it = list.find(z => !used.has(z.k));
        if (!it) for (const f2 of sh(Object.keys(byF))) { it = byF[f2].find(z => !used.has(z.k)); if (it) break; }
        it = it || list[0];
        used.add(it.k);
        const q = mk(it, g); q.r = skill === 'mix' || skill === 'all' ? skill : q.r; out[ri].push(q);
      }
    }
    return out.flat();
  }
  const plan = (g, n) => { const rs = G[g].r; if (n / rs.length < 3) return [['all', n]]; return rs.map(([t], i) => [t, Math.floor(n / rs.length) + (i < n % rs.length ? 1 : 0)]); };
  function daily(g, date) { const P = lvlKeys(+g).filter(hasPic); let h = 0; for (const c of date) h = (h * 31 + c.charCodeAt(0)) >>> 0; return P[h % P.length]; }
  function memoryPairs(g) {
    const n = +g <= 3 ? 6 : 8, list = [], seen = new Set();
    for (const k of sh(lvlKeys(+g).filter(hasPic))) {
      if (list.length >= n) break;
      const p = cfg.memoryLabel ? cfg.memoryLabel(k, +g, H) : { lab: nm(k), kind: 'word' };
      if (seen.has(p.lab)) continue;
      seen.add(p.lab); list.push({ k, ...p, sayMatch: p.sayMatch || `${up(ka(k))}!` });
    }
    return list;
  }
  return { nm, ka, lvlKeys, catOf, BANK, mk, build, plan, daily, memoryPairs, choices, tf, practice: PR };
}
