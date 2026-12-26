import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../public/games/khaya.js';
import * as L from '../public/games/late.js';
import * as R from '../public/games/rishta.js';
import * as W from '../public/games/warden.js';

test('every case has exactly one thief, solvable within the questions allowed', () => {
  const thieves = new Set();
  for (let i = 1; i <= 60; i++) {
    const c = K.newCase(i); thieves.add(c.thief);
    assert.deepEqual(K.suspects(c.say), [c.thief]); assert.ok(c.quickest <= K.BUDGET - 2);
    for (const s of c.say) { assert.equal(K.holds(s, c), s.by !== c.thief); assert.ok(K.words(s).length > 5); }
    for (const id of K.IDS) for (const a of Object.keys(K.ASKS)) assert.equal(K.slot(c, id, a).by, id);
  }
  assert.equal(thieves.size, 5); assert.deepEqual(K.newCase(20261226), K.newCase(20261226));
});
test('late: checks only ask about facts already invented, and the right answer is always on offer', () => {
  for (let i = 1; i <= 200; i++) {
    let s = L.newWeek();
    for (const st of L.week(i)) { const v = L.present(st, s.facts); assert.ok(!v.options.includes(undefined)); assert.equal(new Set(v.options).size, v.options.length); s = L.answer(s, st, v, v.right ?? 1).state; }
    assert.equal(s.right, s.asked); assert.ok(s.doubt < 20 && s.asked >= 15);
  }
});
test('late: guessing gets you fired most weeks', () => {
  let fired = 0;
  for (let i = 1; i <= 200; i++) { let s = L.newWeek(); for (const [k, st] of L.week(i).entries()) { const v = L.present(st, s.facts); s = L.answer(s, st, v, (i + k) % v.options.length).state; if (s.doubt >= 100) { fired++; break; } } }
  assert.ok(fired > 190, String(fired));
});
test('rishta: careful play usually wins, one-sided play loses', () => {
  let good = 0, lazy = 0;
  const worst = (m) => Math.max(...Object.values(m).map((v) => Math.abs(v - 50)));
  for (let i = 1; i <= 300; i++) {
    let s = R.newMatch(i); while (!s.end) { const a = R.choose(s, true).state, b = R.choose(s, false).state; s = worst(a.meters) <= worst(b.meters) ? a : b; } if (s.end.win) good++;
    s = R.newMatch(i); while (!s.end) s = R.choose(s, i % 2 === 0).state; if (s.end.win) lazy++;
  }
  assert.ok(good > 210, 'careful ' + good); assert.ok(lazy < 90, 'lazy ' + lazy);
});
test('warden: freezing in time gets you home, running does not', () => {
  const run = (n, seed, plan) => { const s = W.night(n, seed); for (let i = 0; i < 20000 && !s.end; i++) W.step(s, 1 / 30, plan(s)); return s; };
  for (let n = 0; n < 9; n++) { let home = 0, rush = 0; for (let k = 0; k < 40; k++) { if (run(n, k * 99, (s) => s.mood === 'sleep').end === 'home') home++; if (run(n, k * 99, () => true).end === 'home') rush++; } assert.equal(home, 40); assert.ok(rush < 14, `night ${n} rush ${rush}`); }
});
