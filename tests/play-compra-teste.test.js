import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as turno } from 'node:timers/promises';
import { criarFluxoCompraTeste } from '../src/utils/playCompraTeste.js';

function fixture() {
  const estados = [], entregas = [], pagamentos = [], autorizacoes = [], confirmacoes = [];
  let opcoes, mudou = false;
  const config = { nativo: true, compras: { compras: [], outrasContas: 0 }, autorizar: null, entregar: null };
  const produto = 'ta_no_ponto_prata';
  const fluxo = criarFluxoCompraTeste({ relogio: () => 1000,
    criarSessao: o => { opcoes = o; return {
      conectar: async () => ({ comprasHabilitadas: config.nativo }),
      consultarProdutos: async () => ({ produtos: [{ produtoId: produto, ofertas: [{ planoBase: 'mensal', preco: 'R$ 14,90' }] }] }),
      consultarCompras: async () => config.compras,
      comprar: async id => { assert.equal(opcoes.podeComprar(), true); pagamentos.push(id); return config.retornoCompra; },
      encerrar: async () => {},
    }; },
    conferir: () => { if (mudou) throw Error('sessão mudou'); },
    autorizar: async id => { autorizacoes.push(id); return config.autorizar ? config.autorizar() : { autorizada: true, teste: true, produtoId: id, validoAte: 2000 }; },
    entregar: async token => { entregas.push(token); return config.entregar ? config.entregar() : { direitosConcedidos: true, teste: true }; },
    aoEstado: e => estados.push(e),
    aoAcessoConfirmado: () => confirmacoes.push(true),
  });
  return { fluxo, config, produto, pagamentos, autorizacoes, entregas, estados, confirmacoes, emitir: r => opcoes.aoCompras(r), trocar: () => { mudou = true; } };
}
test('QA: gate nativo e oferta ausente impedem autorização e compra', async () => {
  const f = fixture(); f.config.nativo = false; await f.fluxo.carregar();
  assert.match(f.estados.at(-1).mensagem, /Compras desativadas/);
  await assert.rejects(f.fluxo.comprar(f.produto), /indisponível/);
  const g = fixture(); await g.fluxo.carregar(); await assert.rejects(g.fluxo.comprar('forjado'), /indisponível/);
  assert.equal(f.autorizacoes.length + g.autorizacoes.length, 0);
});
test('QA: compra existente, pendente ou de outra conta impede nova contratação', async () => {
  for (const compras of [{ compras: [{ pendente: true }] }, { compras: [{ token: 'ficticio' }] }, { compras: [], outrasContas: 1 }]) {
    const f = fixture(); f.config.compras = { outrasContas: 0, ...compras }; await f.fluxo.carregar();
    await assert.rejects(f.fluxo.comprar(f.produto), /Já há uma compra/); assert.equal(f.autorizacoes.length, 0);
  }
});
test('QA: autorização expirada ou troca de conta antes da resposta não abre Play', async () => {
  for (const caso of ['expirada', 'conta']) {
    const f = fixture(); await f.fluxo.carregar();
    f.config.autorizar = async () => { if (caso === 'conta') f.trocar(); return { autorizada: true, teste: true, produtoId: f.produto, validoAte: 1000 }; };
    await assert.rejects(f.fluxo.comprar(f.produto)); assert.equal(f.pagamentos.length, 0);
  }
});
test('QA: janela aberta bloqueia duplo clique; cancelamento não envia token', async () => {
  const f = fixture(); await f.fluxo.carregar(); await f.fluxo.comprar(f.produto);
  await assert.rejects(f.fluxo.comprar(f.produto), /andamento/);
  f.emitir({ cancelada: true, codigo: 1 }); await turno();
  assert.match(f.estados.at(-1).mensagem, /cancelada/); assert.equal(f.entregas.length, 0); assert.equal(f.pagamentos.length, 1);
});
test('QA: pendência e suspensão não entregam; retomada confirmada é serial e deduplicada', async () => {
  const f = fixture(); await f.fluxo.carregar();
  f.emitir({ codigo: 0, compras: [{ token: 'pendente', pendente: true }, { token: 'suspenso', suspensa: true }] }); await turno();
  assert.equal(f.entregas.length, 0); assert.match(f.estados.at(-1).mensagem, /pendente/);
  const r = { codigo: 0, compras: [{ token: 'aprovada' }] }; f.emitir(r); f.emitir(r); await turno();
  assert.deepEqual(f.entregas, ['aprovada']); assert.ok(f.estados.some(e => /confirmado pelo servidor/.test(e.mensagem)));
});
test('QA: erro de entrega permite consulta posterior, sem nova compra', async () => {
  const f = fixture(); await f.fluxo.carregar(); f.config.entregar = async () => { throw Error('offline'); };
  f.config.compras = { compras: [{ token: 'retomar' }] }; await assert.rejects(f.fluxo.consultar());
  f.config.entregar = null; await f.fluxo.consultar();
  assert.equal(f.entregas.length, 2); assert.equal(f.pagamentos.length, 0); assert.match(f.estados.at(-1).mensagem, /confirmado pelo servidor/);
});
test('QA: evento durante autorização invalida abertura e logout descarta eventos', async () => {
  const f = fixture(); await f.fluxo.carregar();
  f.config.autorizar = async () => { f.emitir({ codigo: 0, compras: [] }); return { autorizada: true, teste: true, produtoId: f.produto, validoAte: 2000 }; };
  await assert.rejects(f.fluxo.comprar(f.produto), /loja mudou/); assert.equal(f.pagamentos.length, 0);
  await f.fluxo.encerrar(); f.emitir({ compras: [{ token: 'antiga' }] }); await turno(); assert.equal(f.entregas.length, 0);
});
test('QA: resposta sem comprovação de teste nunca anuncia acesso confirmado', async () => {
  const f = fixture(); await f.fluxo.carregar(); f.config.entregar = async () => ({ direitosConcedidos: true, teste: false });
  f.config.compras = { compras: [{ token: 'nao-confiar' }] }; await f.fluxo.consultar();
  assert.equal(f.estados.some(e => /confirmado pelo servidor/.test(e.mensagem)), false);
});
test('QA: consulta de loja incompleta não autoriza nova compra', async () => {
  const f = fixture(); await f.fluxo.carregar(); f.config.compras = {};
  await assert.rejects(f.fluxo.comprar(f.produto), /incompleta/); assert.equal(f.autorizacoes.length, 0);
});

test('retorno imediato de falha da Play libera a interface sem conceder acesso', async () => {
  const f = fixture(); f.config.retornoCompra = { codigo: 3, aberta: false };
  await f.fluxo.carregar(); await f.fluxo.comprar(f.produto);
  assert.equal(f.estados.at(-1).ocupado, false);
  assert.equal(f.entregas.length, 0);
  assert.doesNotMatch(f.estados.at(-1).mensagem, /Janela da Play aberta/);
});

test('atualização do plano só é solicitada após confirmação do servidor e não duplica em restauração', async () => {
  const f = fixture(); await f.fluxo.carregar();
  f.config.compras = { compras: [{ token: 'compra-confirmada' }], outrasContas: 0 };
  f.config.entregar = async () => ({ direitosConcedidos: false, teste: true });
  await f.fluxo.consultar(); assert.equal(f.confirmacoes.length, 0);
  f.config.entregar = async () => ({ direitosConcedidos: true, teste: true });
  await f.fluxo.consultar(); assert.equal(f.confirmacoes.length, 1);
  await f.fluxo.consultar(); assert.equal(f.confirmacoes.length, 1);
  await f.fluxo.encerrar();
});
