import {mensagemGoogle} from './googleAuth.js';
export function mensagemErroConta(erro) {
  const code=erro?.code||'';
  if(code==='conta/redirect')return erro.message;
  if(['auth/popup-closed-by-user','auth/cancelled-popup-request','google/cancelado'].includes(code))return 'Confirmação de identidade cancelada. Nenhuma nova solicitação foi enviada. Você pode tentar novamente.';
  if(['auth/wrong-password','auth/invalid-credential','auth/missing-password'].includes(code))return 'Não foi possível confirmar sua senha. Confira a senha atual e tente novamente.';
  if(code.startsWith('google/')||code.startsWith('auth/'))return mensagemGoogle(erro);
  if(['functions/deadline-exceeded','functions/unavailable','functions/internal'].includes(code))return 'Não foi possível confirmar o resultado. Toque em Atualizar status antes de repetir; a solicitação pode ter sido recebida.';
  return erro?.message||'Não foi possível concluir. Atualize o status antes de repetir.';
}
