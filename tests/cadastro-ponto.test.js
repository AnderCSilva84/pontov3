import test from 'node:test';
import assert from 'node:assert/strict';
import { cadastroPontoSelecionado } from '../src/utils/cadastroPonto.js';
test('troca de funcionário não expõe escala ou carga do cadastro anterior', () => {
  const anterior = { chave: 'conta:grupo:ana', dados: { nome: 'Ana', escala: { segunda: { inicio: '07:00' } }, cargaSegSexMin: 504, cargaSabadoMin: 240, jornadas: [{ vigencia: '2026-12-01' }] } };
  assert.equal(cadastroPontoSelecionado(anterior, anterior.chave).escala.segunda.inicio, '07:00');
  const trocado = cadastroPontoSelecionado(anterior, 'conta:grupo:bruno');
  assert.equal(trocado.pronto, false); assert.equal(trocado.escala, null); assert.deepEqual(trocado.jornadas, []);
  assert.equal(trocado.cargaSabadoMin, 0); assert.equal(trocado.cargaSegSexMin, 480);
});
test('cadastro parcial ou removido não herda dados; erro de outra sessão não bloqueia seleção atual', () => {
  const atual = cadastroPontoSelecionado({ chave: 'b', dados: { nome: 'Bruno', cargaSegSexMin: 0 } }, 'b');
  assert.equal(atual.pronto, true); assert.equal(atual.cargaSegSexMin, 0); assert.equal(atual.cargaSabadoMin, 0); assert.equal(atual.escala, null);
  assert.equal(cadastroPontoSelecionado({ chave: 'b', erro: 'Cadastro removido' }, 'b').pronto, false);
  assert.equal(cadastroPontoSelecionado({ chave: 'a', erro: 'erro antigo' }, 'b').erro, '');
  assert.equal(cadastroPontoSelecionado({ chave: 'a', dados: {} }, '').pronto, false);
});
