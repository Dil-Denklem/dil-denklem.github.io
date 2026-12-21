/* Checks the words and the question generator. Run: npm test */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A, G } from '../animal-safari-quiz/js/data.js';
import { BANK, mk, build, plan, lvlKeys, dailyAnimal } from '../animal-safari-quiz/js/questions.js';

test('every animal has a picture, a Turkish name, a home and a class', () => {
  for (const [k, a] of Object.entries(A)) {
    assert.ok(a.e, `${k}: picture`);
    assert.ok(a.n, `${k}: Turkish name`);
    assert.ok(['pet', 'farm', 'wild'].includes(a.t), `${k}: home`);
    assert.ok([2, 3, 4, 5].includes(a.g), `${k}: class`);
    if (a.baby) assert.ok(a.bt, `${k}: Turkish for the baby`);
    if (a.v) assert.ok(a.vt, `${k}: Turkish for the verb`);
    if (a.d) assert.ok(a.dt, `${k}: Turkish for the riddle`);
  }
});

test('question banks are about 100 / 200 / 500 / 1000', () => {
  const size = Object.fromEntries(Object.keys(G).map(g => [g, BANK[g].length]));
  assert.ok(size[2] >= 90 && size[2] <= 130, `2nd: ${size[2]}`);
  assert.ok(size[3] >= 170 && size[3] <= 240, `3rd: ${size[3]}`);
  assert.ok(size[4] >= 450 && size[4] <= 620, `4th: ${size[4]}`);
  assert.ok(size[5] >= 900 && size[5] <= 1150, `5th-6th: ${size[5]}`);
});

test('every question in every bank can be built, with exactly one right answer', () => {
  for (const g of Object.keys(G)) {
    for (let round = 0; round < 5; round++) {
      for (const it of BANK[g]) {
        const q = mk(it, +g);
        const text = JSON.stringify(q);
        assert.ok(!text.includes('undefined'), `${g} ${it.f} ${it.k}: ${text}`);
        assert.ok(q.pr && q.cap && q.ctr, `${g} ${it.f} ${it.k}: texts`);
        if (q.opts) {
          assert.equal(q.opts.filter(o => o.ok).length, 1, `${g} ${it.f} ${it.k}: one right answer`);
          const labels = q.opts.map(o => o.l || o.e);
          assert.equal(new Set(labels).size, labels.length, `${g} ${it.f} ${it.k}: options differ`);
        }
      }
    }
  }
});

test('a game has at most 20 questions and no animal twice when possible', () => {
  for (const g of Object.keys(G)) {
    for (let i = 0; i < 200; i++) {
      const qs = build(+g);
      assert.ok(qs.length <= 20);
      const keys = qs.map(q => q.k);
      if (lvlKeys(+g).length >= 20) assert.equal(new Set(keys).size, keys.length, `${g}: repeated animal`);
    }
  }
});

test('class turns keep the requested length', () => {
  for (const g of Object.keys(G)) for (const n of [5, 10, 15, 20]) {
    assert.equal(plan(g, n).reduce((s, r) => s + r[1], 0), n);
    assert.equal(build(+g, plan(g, n)).length, n);
  }
});

test('the animal of the day is the same all day and belongs to the class', () => {
  for (const g of Object.keys(G)) {
    const a = dailyAnimal(g, '2026-12-20');
    assert.equal(a, dailyAnimal(g, '2026-12-20'));
    assert.ok(lvlKeys(+g).includes(a));
  }
});

test('every real recording belongs to an animal that makes a sound, with credits', async () => {
  const { SOUND } = await import('../animal-safari-quiz/js/sounds.js');
  const v2 = await import('../animal-safari-quiz-v2/js/sounds.js');
  assert.deepEqual(Object.keys(SOUND), Object.keys(v2.SOUND), 'V1 and V2 use the same recordings');
  for (const [k, s] of Object.entries(SOUND)) {
    assert.ok(A[k] && (A[k].snd || A[k].v), `${k}: animal with a sound or a sound verb`);
    assert.ok(s.src.endsWith('.mp3'), `${k}: MP3 copy (plays on iPads)`);
    assert.ok(s.file && s.by && s.lic, `${k}: credits`);
    assert.ok(s.len > 0 && s.len <= 4 && s.start >= 0, `${k}: clip`);
  }
});
