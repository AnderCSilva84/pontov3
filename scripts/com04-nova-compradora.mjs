import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url));
const envPath=path.join(raiz,'functions/.env.mp.local');
const privado=path.join(raiz,'output/com04/nova-compradora.local.json');
function ler(arquivo){return Object.fromEntries(fs.readFileSync(arquivo,'utf8').split(/\r?\n/).filter(x=>x.includes('=')).map(x=>{const i=x.indexOf('=');return [x.slice(0,i),x.slice(i+1)];}));}
async function main(){
 const env=ler(envPath);
 if(process.env.GCLOUD_PROJECT!=='demo-com01'||process.env.FIRESTORE_EMULATOR_HOST!=='127.0.0.1:8893'||env.MP_VENDEDOR_ID!=='3845624826'||env.MP_APPLICATION_ID!=='4454308396319280'||['MP_COMUNICACAO_TESTE','MP_CRIACAO_TESTE','MP_ALTERACAO_TESTE'].some(k=>env[k]!=='false'))throw Error();
 if(fs.existsSync(privado)){console.log(JSON.stringify({resultado:'tentativa_ja_registrada_nao_repetida'}));return;}
 const token=ler(path.join(raiz,'functions/.secret.local')).MP_ACCESS_TOKEN_TEST;
 if(!token)throw Error();
 // Registro anterior ao POST: uma interrupção jamais provoca criação automática duplicada.
 fs.writeFileSync(privado,JSON.stringify({estado:'iniciado',endpoint:'/users/test',site:'MLB'}),{flag:'wx',mode:0o600});
 const r=await fetch('https://api.mercadopago.com/users/test',{method:'POST',redirect:'error',signal:AbortSignal.timeout(20000),headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({site_id:'MLB',description:'COM04 compradora ficticia Ta no Ponto'})});
 const dados=await r.json();
 if(!r.ok){fs.writeFileSync(privado,JSON.stringify({estado:'rejeitado',http:r.status}));console.log(JSON.stringify({resultado:'criacao_rejeitada',http:r.status}));return;}
 const conta={id:String(dados.id||''),email:dados.email,nickname:dados.nickname,password:dados.password,site_id:dados.site_id,site_status:dados.site_status};
 const valida=/^\d+$/.test(conta.id)&&!['3845624826','3845972436'].includes(conta.id)&&conta.site_id==='MLB'&&conta.site_status==='active'&&/^[A-Za-z0-9_.+-]+@testuser\.com$/.test(conta.email||'')&&typeof conta.nickname==='string'&&typeof conta.password==='string'&&conta.password.length>0;
 fs.writeFileSync(privado,JSON.stringify({estado:valida?'validada':'validacao_pendente',http:r.status,origem:'POST https://api.mercadopago.com/users/test',conta}),{mode:0o600});
 if(valida){let linhas=fs.readFileSync(envPath,'utf8').split(/\r?\n/);for(const [k,v]of Object.entries({MP_COMPRADOR_ID:conta.id,MP_COMPRADOR_EMAIL:conta.email})){if(linhas.filter(l=>l.startsWith(k+'=')).length!==1)throw Error();linhas=linhas.map(l=>l.startsWith(k+'=')?k+'='+v:l);}fs.writeFileSync(envPath,linhas.join('\n'));}
 console.log(JSON.stringify({resultado:valida?'compradora_validada_configurada':'validacao_pendente',http:r.status,id:conta.id,site:conta.site_id||null,natureza:valida?'conta_ficticia_criada_no_endpoint_oficial':null,emailArmazenado:valida,credenciaisExibidas:false}));
}
main().catch(()=>{console.error('Criacao nao concluida ou resposta incerta. Nenhuma repeticao automatica.');process.exitCode=1;});
