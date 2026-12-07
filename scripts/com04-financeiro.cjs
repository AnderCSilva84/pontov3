const fs=require('node:fs');
const path=require('node:path');
const {randomUUID}=require('node:crypto');
const raiz=path.resolve(__dirname,'..'),privado=path.join(raiz,'functions/.env.mp.local'),estadoPath=path.join(raiz,'output/com04/financeiro.local.json');
function parametros(){return Object.fromEntries(fs.readFileSync(privado,'utf8').split(/\r?\n/).filter(l=>l.includes('=')).map(l=>{const i=l.indexOf('=');return[l.slice(0,i),l.slice(i+1)];}));}
function salvarParametros(mudancas){const linhas=fs.readFileSync(privado,'utf8').split(/\r?\n/);for(const [nome,valor]of Object.entries(mudancas)){const i=linhas.findIndex(l=>l.startsWith(nome+'='));if(i<0)throw Error('Parametro ausente');linhas[i]=nome+'='+valor;}fs.writeFileSync(privado,linhas.join('\n'));}
function segredo(){const entradas=fs.readFileSync(path.join(raiz,'functions/.secret.local'),'utf8').split(/\r?\n/).filter(l=>l.startsWith('MP_ACCESS_TOKEN_TEST='));if(entradas.length!==1)throw Error('Configuracao privada invalida');return entradas[0].slice('MP_ACCESS_TOKEN_TEST='.length);}
function estado(){try{return JSON.parse(fs.readFileSync(estadoPath,'utf8'));}catch{return {};}}
function salvar(e){fs.writeFileSync(estadoPath,JSON.stringify(e),{mode:0o600});}
async function main(){
 const modo=process.argv[2],env={...process.env,...parametros()},agora=Date.now();
 if(env.GCLOUD_PROJECT!=='demo-com01'||env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8893'||env.MP_APPLICATION_ID!=='4454308396319280'||env.MP_VENDEDOR_ID!=='3845624826'||env.MP_COMPRADOR_ID!=='3845972436')throw Error('Isolamento invalido');
 process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8893';
 const admin=require('../functions/node_modules/firebase-admin'),app=admin.initializeApp({projectId:'demo-com01'},randomUUID()),db=app.firestore();
 try{
  let e=estado();
  if(modo==='preparar'){
   const s=await db.collection('assinaturasEventos').where('recursoId','==','123456').get();
   const docs=s.docs.filter(d=>d.id.startsWith('mp_inbox_')&&d.data().topico==='payment'&&d.data().ambiente==='teste');
   for(const d of docs)await d.ref.update({estado:'simulacao_painel',fila:'mp_simulacao_painel',naoFinanceiro:true});
   e={...e,simulacaoPainel:{recebida:docs.length>0,quantidade:docs.length,provaPagamento:false,relatoTitular:{evento:'payment.updated',live_mode:false,http:201,vendedor:'3845624826'}},uid:'com04_titular_ficticio',grupoId:'com04_grupo_ficticio',idempotencia:e.idempotencia||randomUUID()};
   const refs=[db.doc(`grupos/${e.grupoId}`),db.doc(`vinculosUsuarios/${e.uid}`),db.doc(`grupos/${e.grupoId}/users/${e.uid}`)];
   await db.runTransaction(async tx=>{const ds=await tx.getAll(...refs);if(ds.every(d=>!d.exists)){tx.create(refs[0],{ativo:true,titularUid:e.uid,assinaturasAtivas:true});tx.create(refs[1],{ativo:true,grupoId:e.grupoId});tx.create(refs[2],{ativo:true,role:'admin'});}else if(ds[0].data()?.titularUid!==e.uid||ds[1].data()?.grupoId!==e.grupoId)throw Error('Fixture divergente');});
   await db.doc('assinaturasConfiguracao/mercado_pago').set({testeLocalAtivo:true});
   salvar(e);console.log(JSON.stringify({simulacaoPainel:e.simulacaoPainel,fixturePreparada:true,compradorEmailConfigurado:!!env.MP_COMPRADOR_EMAIL}));return;
  }
  if(!e.uid)throw Error('Preparar fixture primeiro');
  if(modo==='criar'&&!/^[A-Za-z0-9_.+-]+@testuser\.com$/.test(env.MP_COMPRADOR_EMAIL||''))throw Error('Email ficticio ausente');
  const alteracao=modo==='cancelar';
  salvarParametros({MP_COMUNICACAO_TESTE:'true',MP_CRIACAO_TESTE:modo==='criar'?'true':'false',MP_ALTERACAO_TESTE:alteracao?'true':'false'});
  Object.assign(env,parametros());
  const {configuracaoAmbiente}=require('../functions/assinaturas-mp-config.cjs');
  const config=configuracaoAmbiente(env),{criarAdaptador}=require('../functions/assinaturas-mp-adaptador.cjs');
  const cliente=criarAdaptador({config,env,accessToken:segredo()});const op={config,env,agora,cliente,uidAutorizado:e.uid};
  if(modo==='criar'){
   const {reservarContratacao}=require('../functions/assinaturas-mp.cjs');
   const pedido={auth:{uid:e.uid},data:{plano:'prata',idempotencia:e.idempotencia}};
   const reserva=await reservarContratacao(db,pedido,op);e.operacaoId=reserva.operacaoId;salvar(e);
   // Repetição local da mesma requisição não faz POST externo.
   const repetida=await reservarContratacao(db,pedido,op);if(repetida.operacaoId!==e.operacaoId)throw Error('Idempotencia divergente');
   const {criarCheckout}=require('../functions/assinaturas-mp-operacoes.cjs');
   const r=await criarCheckout(db,e.operacaoId,{email:env.MP_COMPRADOR_EMAIL,retorno:'https://www.mercadopago.com.br/'},op);
   e={...e,assinaturaId:r.assinaturaId,checkoutUrl:r.checkoutUrl||e.checkoutUrl,idempotenciaReservaConfirmada:true};salvar(e);
   console.log(JSON.stringify({estado:r.repetida?'existente':'checkout_preparado',plano:'prata',valorCentavos:1490,periodicidade:'mensal',checkoutUrl:e.checkoutUrl||null,beneficiosConcedidos:false}));return;
  }
  if(modo==='reconciliar-criacao'){
   const r=await require('../functions/assinaturas-mp-operacoes.cjs').reconciliarCriacao(db,e.operacaoId,op);salvar({...e,...r});console.log(JSON.stringify({reconciliada:!!r.assinaturaId,incerto:r.incerto===true}));return;
  }
  if(modo==='cancelar'){
   const r=await require('../functions/assinaturas-mp-operacoes.cjs').cancelarContrato(db,e.operacaoId,op);e.cancelamentoConfirmado=r.cancelamentoConfirmado;salvar(e);console.log(JSON.stringify(r));return;
  }
  if(modo==='consultar'||modo==='processar'){
   await cliente.validarIdentidade();const s=await cliente.consultarAssinatura(e.assinaturaId);
   require('../functions/assinaturas-mp-operacoes.cjs').validarContrato(s,{referencia:e.operacaoId},config);
   const f=await require('../functions/assinaturas-mp-operacoes.cjs').buscarTodos(offset=>cliente.buscarFaturas(e.assinaturaId,offset));
   if(modo==='processar'){
    const todos=await db.collection('assinaturasEventos').where('fila','==','mp_webhook').get();
    const permitidos=new Set([e.assinaturaId,...f.map(x=>String(x.id)),...f.map(x=>String(x.payment?.id))]);
    for(const d of todos.docs){const x=d.data();if(permitidos.has(x.recursoId)&&x.recursoId!=='123456')await require('../functions/assinaturas-mp-worker.cjs').processarNotificacao(db,d.id,op);}
   }
   const direito=(await db.doc(`assinaturasGrupos/${e.grupoId}`).get()).data();
   const saida={contrato:s.status,faturas:f.length,pagamentos:f.map(x=>x.payment?.status||'sem_pagamento'),planoServidor:require('../functions/assinaturas-dominio.cjs').resolverAssinatura(direito,agora).plano,estadoServidor:direito?.estado||'free'};
   salvar({...e,ultimaConsulta:saida});console.log(JSON.stringify(saida));return;
  }
  throw Error('Operacao desconhecida');
 }finally{if(modo!=='preparar')salvarParametros({MP_COMUNICACAO_TESTE:'false',MP_CRIACAO_TESTE:'false',MP_ALTERACAO_TESTE:'false'});await app.delete();}
}
main().catch(()=>{console.error('Etapa financeira nao concluida. Gates financeiros fechados; nao repetir criacao se o resultado for desconhecido.');process.exitCode=1;});
