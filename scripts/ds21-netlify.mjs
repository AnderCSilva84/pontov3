import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const siteId='cf66ee21-9935-4013-8043-1471c62694e7',base='output/ds21-publicacao';
await fs.mkdir(base,{recursive:true});
const config=JSON.parse(await fs.readFile(path.join(process.env.APPDATA,'netlify/Config/config.json'),'utf8'));
const account=config.users[config.userId];
const token=account?.auth?.token||account?.auth?.access_token;
assert.ok(token,'Credencial Netlify existente indisponível');
const api=async(endpoint,options={})=>{const r=await fetch('https://api.netlify.com/api/v1'+endpoint,{...options,headers:{Authorization:'Bearer '+token,...options.headers}});assert.ok(r.ok,`Netlify HTTP ${r.status}`);return r.json();};
const summary=s=>({id:s.id,name:s.name,custom_domain:s.custom_domain,url:s.ssl_url,published_deploy:s.published_deploy&&{id:s.published_deploy.id,state:s.published_deploy.state,published_at:s.published_deploy.published_at,deploy_ssl_url:s.published_deploy.deploy_ssl_url},build_settings:{repo_url:s.build_settings?.repo_url}});
const current=await api('/sites/'+siteId);assert.equal(current.id,siteId);assert.equal(current.name,'ponto1303');assert.equal(current.custom_domain,'ponto.acstech.dev.br');
const mode=process.argv[2];
if(mode==='inspect'){
 const before=summary(current);await fs.writeFile(base+'/antes.json',JSON.stringify(before,null,2));
 const shell=await fetch('https://ponto.acstech.dev.br/app-shell-manifest.js');assert.ok(shell.ok);await fs.writeFile(base+'/shell-anterior.js',await shell.text());console.log(JSON.stringify(before));
}else if(mode==='deploy'){
 const before=JSON.parse(await fs.readFile(base+'/antes.json','utf8'));
 assert.equal(current.published_deploy.id,before.published_deploy.id,'Publicação mudou desde a conferência');
 const m=JSON.parse(await fs.readFile(base+'/manifesto.json','utf8'));
 const zip=await fs.readFile(base+'/'+m.zip);assert.equal(createHash('sha256').update(zip).digest('hex'),m.zipSha256);
 const d=await api('/sites/'+siteId+'/deploys?title='+encodeURIComponent('DS2.1 Home Premium — azul oficial #082783'),{method:'POST',headers:{'Content-Type':'application/zip'},body:zip});
 const record={id:d.id,state:d.state,url:d.deploy_ssl_url,rollback:before.published_deploy,zipSha256:m.zipSha256,requestedAt:new Date().toISOString()};
 await fs.writeFile(base+'/deploy.json',JSON.stringify(record,null,2));console.log(JSON.stringify(record));
}else if(mode==='verify'){
 const record=JSON.parse(await fs.readFile(base+'/deploy.json','utf8'));
 const d=await api('/deploys/'+record.id);assert.equal(d.state,'ready');assert.equal(current.published_deploy.id,record.id);
 const m=JSON.parse(await fs.readFile(base+'/manifesto.json','utf8')),checks=[];
 for(const [name,meta]of Object.entries(m.arquivos)){
  if(['_headers','_redirects'].includes(name))continue;
  const r=await fetch('https://ponto.acstech.dev.br/'+name);assert.equal(r.status,200,name);
  assert.equal(createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),meta.sha256,name);checks.push(name);
 }
 for(const route of ['/','/inicio','/ponto','/admin','/lista-compras','/tarefas','/avisos','/lembretes','/alimentacao','/conta','/planos','/recuperar-senha']){
  const r=await fetch('https://ponto.acstech.dev.br'+route);assert.equal(r.status,200,route);assert.equal(createHash('sha256').update(Buffer.from(await r.arrayBuffer())).digest('hex'),m.arquivos['index.html'].sha256,route);checks.push(route);
 }
 const result={...record,state:d.state,publishedAt:current.published_deploy.published_at,verifiedAt:new Date().toISOString(),shell:m.shell,checks};await fs.writeFile(base+'/verificacao.json',JSON.stringify(result,null,2));console.log(JSON.stringify({id:d.id,state:d.state,checks:checks.length,shell:m.shell}));
}else throw Error('Modo inválido');
