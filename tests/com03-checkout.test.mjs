import test from 'node:test';
import assert from 'node:assert/strict';
import { criarTentativaCheckout, mensagemCheckout, mensagensCheckout, validarUrlCheckout } from '../src/utils/checkoutWeb.js';
test('COM03: todos os estados comerciais têm mensagem; retorno não confirma pagamento', () => {
  for (const estado of ['disponivel','processando','pendente','ativo','recusado','carencia','cancelamento_agendado','mudanca_agendada','falha','outro_canal','somente_titular']) assert.equal(mensagemCheckout({ estado }), mensagensCheckout[estado]);
  assert.match(mensagemCheckout({ estado:'disponivel' }, true), /processando/);
  assert.match(mensagemCheckout({ estado:'pendente' }, true), /após a confirmação/);
  assert.equal(mensagemCheckout({ estado:'ativo' }, true), mensagensCheckout.ativo);
});
test('COM03: mesma tentativa persiste entre carregamentos, troca de plano exige conciliação', () => {
  const dados = new Map(); let sequencia = 0;
  const armazenamento = { getItem:k=>dados.get(k), setItem:(k,v)=>dados.set(k,v), removeItem:k=>dados.delete(k) };
  const opcoes = { armazenamento, chave:'titular:grupo', gerarId:()=>`tentativa-ficticia-${++sequencia}` };
  const iniciar = criarTentativaCheckout(opcoes), primeira = iniciar('prata');
  assert.deepEqual(iniciar('prata'), primeira);
  assert.deepEqual(criarTentativaCheckout(opcoes)('prata'), primeira);
  assert.throws(()=>iniciar('ouro'), /contratação iniciada/);
  iniciar.encerrar(); assert.notEqual(iniciar('ouro').idempotencia, primeira.idempotencia);
  assert.equal(sequencia,2);
});
test('COM03: sem armazenamento mantém a chave na sessão, sem preço ou benefício no pedido', () => {
  const iniciar = criarTentativaCheckout({ chave:'fixture', armazenamento:{ getItem(){throw Error();},setItem(){throw Error();} }, gerarId:()=> 'chave-ficticia-unica' });
  assert.deepEqual(iniciar('diamante'), { plano:'diamante', periodicidade:'mensal', idempotencia:'chave-ficticia-unica' });
  assert.deepEqual(iniciar('diamante'), iniciar('diamante'));
});
test('COM03: redirecionamento aceita apenas host hospedado; nenhum link externo no nativo', () => {
  const url='https://www.mercadopago.com.br/subscriptions/checkout?preapproval_id=ficticio';
  assert.equal(validarUrlCheckout({checkoutUrl:url},'https://example.invalid'),url);
  for(const checkoutUrl of ['javascript:alert(1)','https://evil.invalid','https://www.mercadopago.com.br.evil.invalid/subscriptions/x','https://user:pass@www.mercadopago.com.br/subscriptions/x','http://www.mercadopago.com.br/subscriptions/x']) assert.throws(()=>validarUrlCheckout({checkoutUrl},'https://example.invalid'));
  assert.throws(()=>validarUrlCheckout({checkoutUrl:url},'https://example.invalid',{nativo:true}));
  const resposta={checkoutUrl:'/__com03/checkout?operacao=ficticia',simulacao:true};
  assert.throws(()=>validarUrlCheckout(resposta,'https://example.invalid',{previaLocal:true}));
  assert.throws(()=>validarUrlCheckout(resposta,'http://127.0.0.1:5313'));
  assert.match(validarUrlCheckout(resposta,'http://127.0.0.1:5313',{previaLocal:true}),/^http:\/\/127\.0\.0\.1:5313\//);
});
