import test from 'node:test';
import assert from 'node:assert/strict';
import { byDate, orderPupils, filterTests, emptyFilters } from '../src/utils/listOrder.ts';

test('tri français, zéro et moyennes manquantes', () => {
  const pupils = ['Zola','Émile','Adam'].map((lastName, i) => ({
    lastName, firstName: 'Camille', results: { annual: [0, null, 15][i] }
  }));
  const names = (key, ascending) => orderPupils(pupils, { key, ascending }).map(p => p.lastName);
  assert.deepEqual(names('name', true), ['Adam','Émile','Zola']);
  assert.deepEqual(names('name', false), ['Zola','Émile','Adam']);
  assert.deepEqual(names('annual', true), ['Zola','Adam','Émile']);
  assert.deepEqual(names('annual', false), ['Adam','Zola','Émile']);
  assert.equal(pupils[0].lastName, 'Zola');
});

test('filtres cumulés et dates identiques dans les deux sens', () => {
  const tests = [1,2,3,4].map(id => ({
    id, name: 'Énergie', date: id === 1 ? '2026-03-01' : '2026-01-01',
    schoolclass: { name: '1G2' }, trimester: id === 4 ? 'TR2' : 'TR1', testTag: { name: 'TP' }
  }));
  const results = filterTests(tests, { ...emptyFilters, search: 'energie', classes: ['1G2','1G3'], terms: ['TR1'], tags: ['TP'] });
  assert.deepEqual(results.sort(byDate(false)).map(t => t.id), [1,3,2]);
  assert.deepEqual(results.sort(byDate(true)).map(t => t.id), [2,3,1]);
  assert.equal(filterTests(tests, emptyFilters).length, 4);
});
