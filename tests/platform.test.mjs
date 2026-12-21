/* Checks the shared platform: Animal Safari V2, Clothes, Body Parts, Grammar Quest and the teacher analysis. Run: npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const packs = {
  animals: async () => { const q = await import('../animal-safari-quiz-v2/js/questions.js'); return { BANK: q.BANK, mk: q.mk, build: q.build, plan: q.plan }; },
  clothes: async () => (await import('../clothes/js/pack.js')).V,
  body: async () => (await import('../body/js/pack.js')).V
};

for (const [name, load] of Object.entries(packs)) {
  test(`${name}: every question can be built, with exactly one right answer`, async () => {
    const V = await load();
    for (const g of [2, 3, 4, 5]) {
      const MIN = { 2: 200, 3: 400, 4: 800, 5: 1400 }[g];
      assert.ok(V.BANK[g].length >= MIN, `${name} ${g}: bank size ${V.BANK[g].length} < ${MIN}`);
      for (let r = 0; r < 3; r++) for (const it of V.BANK[g]) {
        const q = V.mk(it, g), text = JSON.stringify(q);
        assert.ok(!text.includes('undefined'), `${name} ${g} ${it.f} ${it.k}: ${text.slice(0, 200)}`);
        assert.ok(q.pr && q.cap, `${name} ${g} ${it.f} ${it.k}: texts`);
        if (q.opts) assert.equal(q.opts.filter(o => o.ok).length, 1, `${name} ${g} ${it.f} ${it.k}: one right answer`);
        if (q.home) assert.ok(q.cat, `${name} ${it.k}: sort answer`);
        if (q.tap) assert.ok(q.part, `${name} ${it.k}: body part`);
        if (q.opts) assert.equal(new Set(q.opts.map(o => o.l + o.e)).size, q.opts.length, `${name} ${g} ${it.f} ${it.k}: options differ`);
        if (q.tiles) assert.equal([...q.tiles].sort().join(' '), q.word.split(q.join || '').sort().join(' '), `${name} ${it.k}: tiles`);
        if (q.count) assert.ok(q.count.e && q.count.n >= 2 && q.opts.find(o => o.ok).l.startsWith(['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][q.count.n]), `${name} ${it.k}: count`);
        if (q.box && /gapw/.test(q.box)) assert.equal(q.box.replace(/<\/?span[^>]*>/g, '').split(' ').map(t => t === '<b>_</b>' ? q.opts.find(o => o.ok).l : t === '&nbsp;' ? ' ' : t).join(''), q.hear, `${name} ${it.k}: gap`);
      }
      for (let i = 0; i < 50; i++) assert.ok(V.build(g).length <= 20);
      for (const n of [5, 10, 20]) assert.equal(V.build(g, V.plan(g, n)).length, n);
    }
  });
}

test('every body part on the picture exists in the word list', async () => {
  const { I } = await import('../body/js/pack.js');
  const { PARTS } = await import('../body/js/svg.js');
  for (const k of Object.keys(I)) if (I[k].part) assert.ok(PARTS.includes(I[k].part), `${k}: ${I[k].part} drawn`);
});

test('grammar: 8 levels × 20 stages, every stage builds, gates at 80 % and 85 %', async () => {
  const L = await import('../grammar/js/levels.js');
  for (let lv = 1; lv <= 8; lv++) {
    assert.equal(L.STAGES[lv].length, 20, `level ${lv}`);
    assert.equal(L.STAGES[lv][19].type, 'boss');
    for (const st of L.STAGES[lv]) for (let r = 0; r < 5; r++) {
      const qs = L.buildStage(st);
      assert.equal(qs.length, st.q);
      for (const q of qs) {
        assert.ok(!JSON.stringify(q).includes('undefined'), `${st.id}: ${q.pr}`);
        if (q.opts) { assert.equal(q.opts.filter(o => o.ok).length, 1, `${st.id}: ${q.pr}`); assert.equal(new Set(q.opts.map(o => o.l)).size, q.opts.length, `${st.id}: options differ (${q.pr})`); }
        if (q.tiles) assert.equal([...q.tiles].sort().join(' '), q.word.split(' ').sort().join(' '));
      }
    }
  }
  const st = L.STAGES[1][0], boss = L.STAGES[1][19];
  assert.equal(L.starsFor(3 / 5, st), 0, '3 of 5 does not open the next stage');
  assert.equal(L.starsFor(4 / 5, st), 2, '4 of 5 (80 %) does');
  assert.equal(boss.q, 20);
  assert.equal(L.starsFor(16 / 20, boss), 0, '16 of 20 (80 %) does not pass the checkpoint');
  assert.equal(L.starsFor(17 / 20, boss), 2, '17 of 20 (85 %) does');
  const s = { glevel: 1, gmap: {} };
  assert.ok(L.unlocked(s, L.STAGES[1][0]) && !L.unlocked(s, L.STAGES[1][1]));
  s.gmap['1-1'] = 2; assert.ok(L.unlocked(s, L.STAGES[1][1]));
  assert.ok(!L.unlocked(s, L.STAGES[2][0]), 'level 2 stays locked until the checkpoint');
  s.gmap['1-20'] = 2; assert.ok(L.unlocked(s, L.STAGES[2][0]));
});

test('teacher analysis finds weak skills and missed items', async () => {
  const A = await import('../teacher/js/analysis.js');
  const now = Date.now(), log = [];
  for (let i = 0; i < 20; i++) log.push({ t: now - i * 1000, sid: 'a', g: 'body', m: 'quiz', s: 'plural', k: 'foot', ok: i % 4 === 0 });
  for (let i = 0; i < 20; i++) log.push({ t: now - i * 1000, sid: 'a', g: 'grammar', m: 'grammar', s: 'be', k: 'be.1', ok: true });
  const stats = A.skillStats(log);
  assert.deepEqual(A.weakSkills(stats).map(r => r.s), ['plural']);
  assert.deepEqual(A.strongSkills(stats).map(r => r.s), ['be']);
  assert.equal(A.missedItems(log)[0].k, 'foot');
  assert.ok(A.advice('grammar', 'irr').en.includes('5-'));
  assert.ok(A.toCSV(log, () => 'Ali', () => '4-A').split('\n').length === 41);
});

test('plurals and counting phrases', async () => {
  const { plural } = await import('../core/js/practice.js');
  const cases = { cow: 'cows', mouse: 'mice', sheep: 'sheep', fox: 'foxes', butterfly: 'butterflies', wolf: 'wolves', 'polar bear': 'polar bears', dress: 'dresses', scarf: 'scarves', 'T-shirt': 'T-shirts', goose: 'geese', fish: 'fish', monkey: 'monkeys' };
  for (const [s, p] of Object.entries(cases)) assert.equal(plural(s), p, s);
  const { V } = await import('../clothes/js/pack.js');
  assert.equal(V.practice.howMany('socks', 3), 'three pairs of socks');
  assert.equal(V.practice.howMany('hat', 1), 'one hat');
  const B = await import('../body/js/pack.js');
  assert.equal(B.V.practice.howMany('foot', 2), 'two feet');
  assert.equal(B.V.practice.howMany('tooth', 5), 'five teeth');
});
