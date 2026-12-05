import test from 'node:test';
import assert from 'node:assert/strict';
import { partesDataCadastro, juntarDataCadastro, dataCadastroValida, exibirDataCadastro } from '../src/utils/dataCadastro.js';

test('datas opcionais e edição parcial conservam dia, mês e ano sem inventar data', () => {
  assert.equal(dataCadastroValida(''), true);
  assert.deepEqual(partesDataCadastro('1985-06-12'), { ano: '1985', mes: '06', dia: '12' });
  const parcial = juntarDataCadastro({ ano: '198', mes: '06', dia: '12' });
  assert.equal(parcial, '198-06-12'); assert.equal(dataCadastroValida(parcial), false);
  assert.equal(juntarDataCadastro({ ano: '', mes: '', dia: '' }), '');
});
test('calendário rejeita datas impossíveis e respeita regras de anos bissextos', () => {
  for (const v of ['1985-02-29', '1900-02-29', '2026-04-31', '0000-01-01', '2026-13-01', '2026-01-00', '-02-15', '12/06/1985']) assert.equal(dataCadastroValida(v), false, v);
  for (const v of ['1985-06-12', '2000-02-29', '2024-02-29', '2026-12-31']) assert.equal(dataCadastroValida(v), true, v);
  assert.equal(exibirDataCadastro('1985-06-12'), '12-06-1985');
  assert.equal(exibirDataCadastro(''), '');
});
