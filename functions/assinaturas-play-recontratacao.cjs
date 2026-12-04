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
  const prova=interpretarCompraPlay(await cliente.consultar(r.token),{uid,grupoId,agora,tokenAnteriorPermitido:r.tokenAnteriorPermitido || null});
  if(prova.teste!==teste || prova.estado!=='expirado' || prova.validoAte===null || prova.validoAte>agora)falhar();
  return {direito,token:r.token,compraId:direito.compraId,prova};
}
module.exports={podeRecontratar,conferirAnterior};
