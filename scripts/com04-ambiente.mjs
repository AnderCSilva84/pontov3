import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { connect } from 'node:net';
import { readFile, writeFile, mkdir, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ambienteComercialSeguro } from './ambiente-comercial-seguro.mjs';
const raiz = fileURLToPath(new URL('../', import.meta.url));
const pasta = new URL('../output/com04/', import.meta.url), arquivo = new URL('ambiente.local.json', pasta);
const dormir = ms => new Promise(r => setTimeout(r, ms));
const ler = async () => { try { return JSON.parse(await readFile(arquivo, 'utf8')); } catch { return null; } };
const porta = n => new Promise(resolve => { const s = connect({ host:'127.0.0.1',port:n }); s.once('connect',()=>{s.destroy();resolve(true);});s.once('error',()=>resolve(false));s.setTimeout(800,()=>{s.destroy();resolve(false);}); });
async function controle(estado, acao) {
  if (!estado?.controlePorta || !estado?.chaveControle) return null;
  try { const r = await fetch(`http://127.0.0.1:${estado.controlePorta}/${acao}`, { method:'POST',headers:{'x-controle-com04':estado.chaveControle},signal:AbortSignal.timeout(2000) }); return r.ok ? await r.json() : null; } catch { return null; }
}
const resumir = s => ({estado:s.estado,webhook:s.webhook||null,emulador:s.emulador,receptor:s.receptor,motivo:s.motivo||null});
async function recepcaoControlada(acao){try{const s=JSON.parse(await readFile(new URL('recepcao.local.json',pasta),'utf8'));return await controle(s,acao);}catch{return null;}}
async function estadoIntegrado(s){const ativo=await controle(s,'status'),recepcao=await recepcaoControlada('status');
  if(ativo&&recepcao?.estado==='ativo'&&ativo.motivo==='receptor encerrado')return {...ativo,estado:'ativo',receptor:'gerenciado_recepcao_teste',motivo:null};
  return ativo;
}
async function supervisor() {
  await mkdir(pasta,{recursive:true});
  const filhos=[], estado={estado:'iniciando',pid:process.pid,chaveControle:randomUUID(),controlePorta:0,emulador:'pendente',receptor:'pendente'};
  const salvar=()=>writeFile(arquivo,JSON.stringify(estado),{mode:0o600});
  const log=mensagem=>appendFile(new URL('operacao.log',pasta),new Date().toISOString()+' '+mensagem+'\n');
  function iniciar(executavel,args,tipo) {
    const p=spawn(executavel,args,{cwd:raiz,env:ambienteComercialSeguro(),windowsHide:true,stdio:['ignore','pipe','pipe']});
    const item={p,tipo,ativo:true};filhos.push(item);
    let acumulado='';
    // Nunca persistir saída bruta de CLI nem ambiente/cabeçalhos. Só URL pública validada.
    const receber=b=>{acumulado=(acumulado+b.toString()).slice(-12000);const urls=acumulado.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com\b/g);if(tipo==='tunel'&&urls?.length){estado.webhook=urls[0]+'/mercado-pago/teste/webhook';salvar().catch(()=>{});}};
    p.stdout.on('data',receber);p.stderr.on('data',receber);
    p.on('error',()=>{estado.estado='bloqueado';estado.motivo='Falha ao iniciar '+tipo;salvar().catch(()=>{});});
    p.on('exit',codigo=>{item.ativo=false;log(tipo+' encerrado; código '+codigo).catch(()=>{});if(estado.estado!=='encerrado'){estado.estado='bloqueado';estado.motivo=tipo+' encerrado';salvar().catch(()=>{});}});
    return p;
  }
  const parar=async()=>{
    estado.estado='encerrado';await salvar();
    for(const f of [...filhos].reverse())if(f.ativo&&f.p.pid){
      if(process.platform==='win32')await new Promise(resolve=>{const k=spawn('C:\\Windows\\System32\\taskkill.exe',['/PID',String(f.p.pid),'/T','/F'],{stdio:'ignore',windowsHide:true,env:ambienteComercialSeguro()});k.on('exit',resolve);k.on('error',resolve);});
      else f.p.kill('SIGTERM');
    }
    await log('Encerrados somente processos criados pelo supervisor; serviços reaproveitados preservados.');
  };
  const servidor=createServer(async(req,res)=>{
    if(req.method!=='POST'||req.headers['x-controle-com04']!==estado.chaveControle){res.writeHead(403);res.end();return;}
    if(req.url==='/status'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(resumir(estado)));return;}
    if(req.url==='/stop'){await parar();res.setHeader('Content-Type','application/json');res.end(JSON.stringify(resumir(estado)));servidor.close(()=>process.exit(0));return;}
    res.writeHead(404);res.end();
  });
  await new Promise(resolve=>servidor.listen(0,'127.0.0.1',resolve));estado.controlePorta=servidor.address().port;await salvar();
  try{
    const parametros=(await readFile(new URL('../functions/.env.mp.local',import.meta.url),'utf8')).split(/\r?\n/);
    const recepcaoHabilitada=parametros.includes('MP_NOTIFICACOES_TESTE=true');
    if(!parametros.includes('MP_LOCAL_HABILITADO=true')||['MP_COMUNICACAO_TESTE','MP_CRIACAO_TESTE','MP_ALTERACAO_TESTE'].some(n=>!parametros.includes(n+'=false'))||(!recepcaoHabilitada&&!parametros.includes('MP_NOTIFICACOES_TESTE=false')))throw Error('Configuração não corresponde aos gates autorizados');
    if(await porta(8893)){
      const s=await fetch('http://127.0.0.1:8893/v1/projects/demo-com01/databases/(default)/documents/__com04_nao_existente__',{signal:AbortSignal.timeout(2000)});
      if(![200,404,403].includes(s.status))throw Error('Porta 8893 não confirmada como Firestore');
      estado.emulador='reaproveitado';
    }else{iniciar(process.execPath,['scripts/comercial-local-seguro.mjs','emuladores'],'emulador');estado.emulador='gerenciado';for(let i=0;i<60&&!await porta(8893);i++)await dormir(500);if(!await porta(8893))throw Error('Emulador indisponível');}
    if(!await porta(5319)){iniciar(process.execPath,['scripts/comercial-local-seguro.mjs','webhook'],'receptor');estado.receptor='gerenciado';for(let i=0;i<30&&!await porta(5319);i++)await dormir(500);}
    else estado.receptor='reaproveitado';
    const r=await fetch('http://127.0.0.1:5319/',{signal:AbortSignal.timeout(2000)});
    if(recepcaoHabilitada ? (r.status!==405||(await r.json()).resultado!=='metodo_invalido') : (r.status!==503||(await r.json()).resultado!=='desabilitado'))throw Error('Receptor não corresponde ao estado autorizado esperado');
    await salvar();
    const cloudflared=process.env.ProgramFiles ? process.env.ProgramFiles+'\\cloudflared\\cloudflared.exe' : 'C:\\Program Files (x86)\\cloudflared\\cloudflared.exe';
    iniciar(cloudflared,['tunnel','--url','http://127.0.0.1:5319'],'tunel');
    for(let i=0;i<90&&!estado.webhook&&estado.estado!=='bloqueado';i++)await dormir(500);
    if(!estado.webhook)throw Error('URL do túnel indisponível');
    estado.estado='ativo';await salvar();await log('Ambiente COM04 ativo; túnel somente porta 5319.');
  }catch(e){estado.estado='bloqueado';estado.motivo=e.message;await salvar();await log('Inicialização bloqueada; ver status sanitizado.');}
}
const modo=process.argv[2]||'status';
if(modo==='recepcao'||modo==='validar-recepcao'){
  const p=spawn(process.execPath,['scripts/com04-recepcao.mjs',modo==='recepcao'?'habilitar':'validar'],{cwd:raiz,env:ambienteComercialSeguro(),stdio:'inherit',windowsHide:true});
  p.on('error',()=>{console.error('Etapa de recepção indisponível.');process.exitCode=1;});p.on('exit',c=>{process.exitCode=c??1;});
}else if(modo==='supervisor')await supervisor();
else if(modo==='start'){
  let s=await ler(),ativo=await estadoIntegrado(s);
  if(ativo){console.log(JSON.stringify(ativo));}
  else{
    const p=spawn(process.execPath,[fileURLToPath(import.meta.url),'supervisor'],{cwd:raiz,env:ambienteComercialSeguro(),detached:true,stdio:'ignore',windowsHide:true});p.unref();
    for(let i=0;i<110;i++){await dormir(500);s=await ler();if(s?.pid===p.pid&&['ativo','bloqueado'].includes(s.estado))break;}
    console.log(JSON.stringify(s?.pid===p.pid?resumir(s):{estado:'bloqueado',motivo:'Supervisor indisponível'}));
  }
}else if(['status','stop'].includes(modo)){const s=await ler();if(modo==='stop')await recepcaoControlada('stop');console.log(JSON.stringify((modo==='status'?await estadoIntegrado(s):await controle(s,modo))||{estado:'inativo',webhook:null}));}
else throw Error('Use start, status, stop, recepcao ou validar-recepcao.');
