import test from 'node:test';import assert from 'node:assert/strict';
import {mensagemErroConta} from '../src/utils/contaFeedback.js';
test('erros de conta distinguem cancelamento, identidade, resultado incerto e bloqueio do servidor',()=>{
 assert.match(mensagemErroConta({code:'auth/popup-closed-by-user'}),/cancelada/);
 assert.match(mensagemErroConta({code:'auth/user-mismatch'}),/conta mudou/);
 assert.match(mensagemErroConta({code:'auth/invalid-credential'}),/senha/);
 assert.match(mensagemErroConta({code:'functions/deadline-exceeded'}),/Atualizar status/);
 assert.match(mensagemErroConta({code:'conta/redirect',message:'Volte e confirme.'}),/Volte/);
 assert.equal(mensagemErroConta({code:'functions/failed-precondition',message:'Transfira a titularidade.'}),'Transfira a titularidade.');
});
