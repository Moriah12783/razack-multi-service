const { test } = require('node:test');
const assert = require('node:assert');
const { budgetSteps } = require('../lib/ranges');

// Valeur ronde = un seul chiffre significatif (70 000, 900 000, 2 000 000…)
const isRound = v => /^[1-9]0*$/.test(String(v));

test('budgetSteps renvoie 1 à 4 paliers croissants et arrondis, couvrant le max', () => {
  const s = budgetSteps([25000, 30000, 40000, 50000]);
  assert.ok(s.length >= 1 && s.length <= 4, String(s));
  assert.ok(s.every((v, i) => i === 0 || v > s[i - 1]), String(s));
  assert.ok(s[s.length - 1] >= 50000);
  assert.ok(s.every(isRound), String(s));
});

test('budgetSteps sur de grands prix (vente immobilière)', () => {
  const s = budgetSteps([45000000, 50000000, 95000000, 180000000, 180000000]);
  assert.ok(s[s.length - 1] >= 180000000);
  assert.ok(s.every(isRound), String(s));
});

test('budgetSteps ignore les prix nuls ou absents', () => {
  assert.deepStrictEqual(budgetSteps([null, 0, undefined, '']), []);
});

test('budgetSteps distingue les prix serrés (location auto réelle)', () => {
  const prix = [40000, 45000, 55000, 55000, 60000, 60000, 65000, 65000, 65000, 70000, 70000, 70000, 70000,
    70000, 70000, 75000, 80000, 80000, 80000, 85000, 85000, 90000, 120000, 400000, 450000, 450000, 650000, 950000];
  assert.deepStrictEqual(budgetSteps(prix), [70000, 90000, 1000000]);
});
