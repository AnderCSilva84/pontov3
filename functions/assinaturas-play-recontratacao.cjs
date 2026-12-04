const {HttpsError}=require('firebase-functions/v2/https');
const {interpretarCompraPlay,hash,config}=require('./assinaturas-play.cjs');
// Elegibilidade local é apenas indicação. A entrega exige consulta nova da loja.
function podeRecontratar(d,agora,teste) {
  return !d || (d.versao===1 && d.verificado===true && d.provedor==='google_play'
    && (teste===undefined || d.teste===teste) && ['ativo','cancelamento_agendado','expirado'].includes(d.estado)
    && Number.isSafeInteger(d.validoAte) && d.validoAte>0 && d.validoAte<=agora
    && /^google_play_[a-f0-9]{64}$/.test(d.compraId||''));
}
async function conferirAnterior(raiz,grupoId,uid,novoId,teste,cliente,agora) {
  const direito=(await raiz.doc(`assinaturasGrupos/${grupoId}`).get()).data();
  if(!direito || direito.compraId===novoId)return null;
  const falhar=()=>{throw new HttpsError('failed-precondition','Consulte a assinatura anterior antes de contratar.');};
  if(!podeRecontratar(direito,agora,teste))falhar();
  const [compra,entrega]=await Promise.all([raiz.doc(`assinaturasCompras/${direito.compraId}`).get(),raiz.doc(`assinaturasEntregas/${direito.compraId}`).get()]);
  const r=compra.data(),e=entrega.data();
  if(!r || r.uid!==uid || r.grupoId!==grupoId || r.teste!==teste || r.pacote!==config.pacote
    || r.provedor!=='google_play' || typeof r.token!=='string' || `google_play_${hash(r.token)}`!==direito.compraId
    || e?.confirmada!==true || e.compraId!==direito.compraId || e.uid!==uid || e.grupoId!==grupoId || e.teste!==teste)falhar();
  let resposta,prova;
  try { resposta=await cliente.consultar(r.token); }
  catch(erro){
    console.warn('play_recontratacao_diagnostico',{etapa:'consulta_play',codigo:['not-found','failed-precondition','unavailable'].includes(erro?.code)?erro.code:'outro'});
    throw erro;
  }
  try { prova=interpretarCompraPlay(resposta,{uid,grupoId,agora,tokenAnteriorPermitido:r.tokenAnteriorPermitido || null}); }
  catch(erro){
    const item=resposta?.lineItems?.[0];
    console.warn('play_recontratacao_diagnostico',{etapa:'interpretacao',expirada:resposta?.subscriptionState==='SUBSCRIPTION_STATE_EXPIRED',renovacaoPresente:!!item?.autoRenewingPlan,tipoRenovacao:typeof item?.autoRenewingPlan?.autoRenewEnabled,tokenVinculado:!!resposta?.linkedPurchaseToken,itens:Array.isArray(resposta?.lineItems)?resposta.lineItems.length:0,codigo:erro?.code==='permission-denied'?'permission-denied':'failed-precondition'});
    throw erro;
  }
  if(prova.teste!==teste || prova.estado!=='expirado' || prova.validoAte===null || prova.validoAte>agora)falhar();
  return {direito,token:r.token,compraId:direito.compraId,prova};
}
module.exports={podeRecontratar,conferirAnterior};
