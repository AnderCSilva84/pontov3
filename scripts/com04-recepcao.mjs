import { readFile, writeFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:http';
import { randomUUID, createHmac } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { ambienteComercialSeguro } from './ambiente-comercial-seguro.mjs';
const require=createRequire(import.meta.url),raiz=fileURLToPath(new URL('../',import.meta.url));
const estadoUrl=new URL('../output/com04/recepcao.local.json',import.meta.url);
const arquivoEnv=new URL('../functions/.env.mp.local',import.meta.url);
const dormir=ms=>new Promise(r=>setTimeout(r,ms));
async function lerSegredo(){const linhas=(await readFile(new URL('../functions/.secret.local',import.meta.url),'utf8')).split(/\r?\n/);const entradas=linhas.filter(l=>l.startsWith('MP_WEBHOOK_SECRET_TEST='));if(entradas.length!==1||!/^MP_WEBHOOK_SECRET_TEST=[A-Za-z0-9_.-]+$/.test(entradas[0]))throw Error('Assinatura privada ausente ou inválida');return entradas[0].slice('MP_WEBHOOK_SECRET_TEST='.length);}
async function estado(){try{return JSON.parse(await readFile(estadoUrl,'utf8'));}catch{return null;}}
async function comando(s,acao){try{const r=await fetch(`http://127.0.0.1:${s.controlePorta}/${acao}`,{method:'POST',headers:{'x-controle-com04':s.chaveControle},signal:AbortSignal.timeout(3000)});return r.ok?await r.json():null;}catch{return null;}}
function executarPs(codigo){const r=spawnSync('C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe',['-NoProfile','-Command',codigo],{cwd:raiz,env:ambienteComercialSeguro(),encoding:'utf8',windowsHide:true});if(r.status!==0)throw Error('Gerenciamento do receptor não concluído');return r.stdout.trim();}
async function verificar(){
  const s=await estado();if(!s||!await comando(s,'status'))throw Error('Receptor supervisionado indisponível');
  const principal=JSON.parse(await readFile(new URL('../output/com04/ambiente.local.json',import.meta.url),'utf8'));
  const url=new URL(principal.webhook);if(url.protocol!=='https:'||!url.hostname.endsWith('.trycloudflare.com')||url.pathname!=='/mercado-pago/teste/webhook')throw Error('URL do túnel inválida');
  const segredo=await lerSegredo(), id=String(Date.now()), requestId=randomUUID(), ts=String(Math.floor(Date.now()/1000));
  const v1=createHmac('sha256',segredo).update(`id:${id};request-id:${requestId};ts:${ts};`).digest('hex');
  const r=await fetch(url+'?data.id='+id,{method:'POST',headers:{'Content-Type':'application/json','x-request-id':requestId,'x-signature':`ts=${ts},v1=${v1}`},body:JSON.stringify({type:'payment',user_id:'3845624826',data:{id}}),redirect:'error',signal:AbortSignal.timeout(20000)});
  if(![200,201].includes(r.status))throw Error('Evento sintético não foi aceito pelo túnel; não repetido');
  const {validarNotificacao}=require('../functions/assinaturas-mp-webhook.cjs');
  const not=validarNotificacao({method:'POST',query:{'data.id':id},headers:{'x-request-id':requestId,'x-signature':`ts=${ts},v1=${v1}`},body:{type:'payment',data:{id}}},segredo);
  const admin=require('../functions/node_modules/firebase-admin');
  process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:8893';
  const app=admin.initializeApp({projectId:'demo-com01'},randomUUID());
  try{const ref=app.firestore().doc(`assinaturasEventos/mp_inbox_${not.entregaId}`), d=(await ref.get()).data();if(d?.estado!=='recebido'||d.provedor!=='mercado_pago'||d.ambiente!=='teste')throw Error('Persistência local não confirmada');
    // Marcar só o evento sintético do agente para não entrar futuramente no worker.
    await ref.update({estado:'validacao_tecnica',origemValidacao:'sintetica_com04',fila:'mp_validacao_tecnica'});
    const evidencia={tipo:'evento_sintetico_assinado',http:r.status,persistidoNoEmulador:true,workerExecutado:false,origemMercadoPagoComprovada:false,validadoEm:new Date().toISOString()};
    await writeFile(new URL('../output/com04/recepcao-evidencia.json',import.meta.url),JSON.stringify(evidencia));console.log(JSON.stringify(evidencia));
  }finally{await app.delete();}
}
async function main(){
  const modo=process.argv[2];
  if(modo==='validar'){await verificar();return;}
  if(modo==='supervisor'){
    const filho=spawn(process.execPath,['scripts/comercial-local-seguro.mjs','webhook'],{cwd:raiz,env:ambienteComercialSeguro(),stdio:'ignore',windowsHide:true});
    const s={pid:process.pid,receptorPid:filho.pid,chaveControle:randomUUID(),controlePorta:0,estado:'iniciando'};
    const servidor=createServer(async(req,res)=>{if(req.method!=='POST'||req.headers['x-controle-com04']!==s.chaveControle){res.writeHead(403);res.end();return;}
      if(req.url==='/status'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify({estado:s.estado,receptor:'recepcao_teste',porta:5319}));return;}
      if(req.url==='/stop'){s.estado='encerrado';await writeFile(estadoUrl,JSON.stringify(s),{mode:0o600});if(filho.exitCode===null)spawnSync('C:\\Windows\\System32\\taskkill.exe',['/PID',String(filho.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});res.end('{}');servidor.close(()=>process.exit(0));return;}res.writeHead(404);res.end();});
    filho.on('error',()=>{s.estado='bloqueado';writeFile(estadoUrl,JSON.stringify(s)).catch(()=>{});});
    filho.on('exit',()=>{if(s.estado!=='encerrado'){s.estado='bloqueado';writeFile(estadoUrl,JSON.stringify(s)).catch(()=>{});}});
    await new Promise(r=>servidor.listen(0,'127.0.0.1',r));s.controlePorta=servidor.address().port;
    for(let i=0;i<40;i++){try{const r=await fetch('http://127.0.0.1:5319/',{signal:AbortSignal.timeout(500)});if(r.status===405){s.estado='ativo';break;}}catch{}await dormir(250);}
    await writeFile(estadoUrl,JSON.stringify(s),{mode:0o600});return;
  }
  if(modo!=='habilitar')throw Error('Use habilitar ou validar');
  const anterior=await estado();if(anterior&&await comando(anterior,'status'))throw Error('Receptor já supervisionado; nenhuma duplicação realizada');
  const marcador=JSON.parse(await readFile(new URL('../output/com04/chave-webhook.local.json',import.meta.url),'utf8'));if(marcador.armazenada!==true)throw Error('Entrada privada ainda não concluída');
  await lerSegredo();
  const texto=await readFile(arquivoEnv,'utf8'),linhas=texto.split(/\r?\n/);
  if(!linhas.includes('MP_LOCAL_HABILITADO=true')||['MP_COMUNICACAO_TESTE','MP_CRIACAO_TESTE','MP_ALTERACAO_TESTE'].some(n=>!linhas.includes(n+'=false'))||linhas.filter(l=>l.startsWith('MP_NOTIFICACOES_TESTE=')).length!==1)throw Error('Gates não correspondem à autorização');
  const principal=JSON.parse(await readFile(new URL('../output/com04/ambiente.local.json',import.meta.url),'utf8'));
  if(!Number.isInteger(principal.pid))throw Error('Supervisor desconhecido');
  const pidTexto=executarPs(`$p=Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object {$_.ParentProcessId -eq ${principal.pid} -and $_.CommandLine -like '*comercial-local-seguro.mjs*webhook*'}; if(@($p).Count -ne 1){exit 1}; $p.ProcessId`);
  if(!/^\d+$/.test(pidTexto))throw Error('Árvore do receptor não identificada');
  await writeFile(arquivoEnv,texto.replace(/^MP_NOTIFICACOES_TESTE=.*$/m,'MP_NOTIFICACOES_TESTE=true'));
  const encerrado=spawnSync('C:\\Windows\\System32\\taskkill.exe',['/PID',pidTexto,'/T','/F'],{stdio:'ignore',windowsHide:true,env:ambienteComercialSeguro()});if(encerrado.status!==0)throw Error('Receptor anterior não encerrado; não iniciar duplicata');
  const p=spawn(process.execPath,[fileURLToPath(import.meta.url),'supervisor'],{cwd:raiz,env:ambienteComercialSeguro(),detached:true,stdio:'ignore',windowsHide:true});p.unref();
  for(let i=0;i<50;i++){await dormir(250);const s=await estado();if(s?.pid===p.pid){const r=await comando(s,'status');if(r){console.log(JSON.stringify(r));return;}}}throw Error('Reinício não confirmado');
}
main().catch(()=>{console.error('Operação COM04 não concluída; sem detalhes privados. Não repetir automaticamente.');process.exitCode=1;});
