import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFluxoCompraTeste} from '../src/utils/playCompraTeste.js';
function fixture(privada = false) {
  const estados=[], compras=[], entregas=[];
  let eventos, autorizacaoTeste=false, homologacaoPrivada=false;
  const fluxo=criarFluxoCompraTeste({teste:false,permitirHomologacaoPrivada:privada,relogio:()=>1000,conferir:()=>{},aoEstado:e=>estados.push(e),
    criarSessao:opcoes=>{eventos=opcoes.aoCompras;return {conectar:async()=>({comprasHabilitadas:true}),
      consultarProdutos:async()=>({produtos:[{produtoId:'ta_no_ponto_prata',ofertas:[{planoBase:'mensal',preco:'R$ 14,90'}]}]}),
      consultarCompras:async()=>({compras:[],outrasContas:0}),comprar:async id=>{assert.equal(opcoes.podeComprar(),true);compras.push(id);},encerrar:async()=>{}};},
    autorizar:async produtoId=>({autorizada:true,teste:autorizacaoTeste,homologacaoPrivada,produtoId,validoAte:2000}),
    entregar:async token=>{entregas.push(token);return {direitosConcedidos:true,teste:privada,homologacaoPrivada:privada};},
  });
  return {fluxo,estados,compras,entregas,emitir:r=>eventos(r),autorizarComoTeste:()=>{autorizacaoTeste=true;},autorizarComoPrivado:()=>{autorizacaoTeste=true;homologacaoPrivada=true;}};
}
test('cliente comercial rejeita autorização QA antes de abrir a loja',async()=>{
  const f=fixture();await f.fluxo.carregar();f.autorizarComoTeste();await assert.rejects(f.fluxo.comprar('ta_no_ponto_prata'));assert.equal(f.compras.length,0);await f.fluxo.encerrar();
});
test('cliente comercial só confirma entrega real e não envia pagamento pendente',async()=>{
  const f=fixture();await f.fluxo.carregar();await f.fluxo.comprar('ta_no_ponto_prata');
  assert.deepEqual(f.compras,['ta_no_ponto_prata']);
  f.emitir({compras:[{pendente:true,token:'pendente'},{token:'ficticio'}]});
  await new Promise(resolve=>setTimeout(resolve,0));
  assert.deepEqual(f.entregas,['ficticio']);assert.match(f.estados.at(-1).mensagem,/Acesso confirmado/);await f.fluxo.encerrar();
});

test('cliente comercial privado aceita apenas protocolo explícito e confirmação de teste verdadeira',async()=>{
 const f=fixture(true);await f.fluxo.carregar();f.autorizarComoTeste();await assert.rejects(f.fluxo.comprar('ta_no_ponto_prata'));assert.equal(f.compras.length,0);
 f.autorizarComoPrivado();await f.fluxo.comprar('ta_no_ponto_prata');f.emitir({compras:[{token:'teste-privado'}]});await new Promise(resolve=>setTimeout(resolve,0));assert.deepEqual(f.entregas,['teste-privado']);assert.match(f.estados.at(-1).mensagem,/Acesso confirmado/);await f.fluxo.encerrar();
});
