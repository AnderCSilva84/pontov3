import test from 'node:test';
import assert from 'node:assert/strict';
import { opcoesCargos, chaveCargo } from '../src/utils/cargos.js';
test('catálogo inclui padrões e cargos da empresa sem duplicar grafias equivalentes', () => {
  const opcoes = opcoesCargos([{ nome:'  baba ' }, { nome:'Cuidadora' }, { nome:'CUIDADORA' }]);
  assert.deepEqual(opcoes, ['Babá', 'Cuidadora', 'Diarista', 'Doméstica']);
  assert.equal(chaveCargo('  Doméstica  '), 'domestica');
});
test('catálogo conserva o cargo legado e a grafia atual sem alterar ficha automaticamente', () => {
  assert.ok(opcoesCargos([], 'Auxiliar QA Android').includes('Auxiliar QA Android'));
  assert.ok(opcoesCargos([], 'Auxiliar QA Android ').includes('Auxiliar QA Android '));
  const opcoes = opcoesCargos([], 'baba');
  assert.ok(opcoes.includes('baba')); assert.equal(opcoes.filter(n => chaveCargo(n)==='baba').length, 1);
});
