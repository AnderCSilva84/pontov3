import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const origem='http://127.0.0.1:5312',pasta='output/pwa-homologacao';
const hash=b=>createHash('sha256').update(b).digest('hex');
const shell={};
runInNewContext(readFileSync(`${pasta}/app-shell-manifest.js`,'utf8'),{self:shell});
const resultados=[];
for(const path of [...shell.AP1303_SHELL.assets,'/firebase-messaging-sw.js','/app-shell-manifest.js']){
  const resposta=await fetch(origem+path,{signal:AbortSignal.timeout(8000)});
  assert.equal(resposta.status,200,path);
  assert.equal(hash(Buffer.from(await resposta.arrayBuffer())),hash(readFileSync(pasta+path)),path);
  resultados.push({path,status:200,hashIgual:true});
}
for(const path of ['/','/ponto','/admin','/cadastro','/recuperar-senha','/admin/financeiro','/lembretes','/planos']){
  const resposta=await fetch(origem+path,{signal:AbortSignal.timeout(8000)});
  assert.equal(resposta.status,200,path);
  assert.equal(hash(Buffer.from(await resposta.arrayBuffer())),hash(readFileSync(pasta+'/index.html')),path);
  resultados.push({path,status:200,indexIgual:true});
}
const hub=await fetch('http://127.0.0.1:4412/emulators',{signal:AbortSignal.timeout(8000)}).then(r=>r.json());
for(const [nome,port]of [['auth',9098],['firestore',8877],['functions',5007]])assert.equal(hub[nome]?.port,port,nome);
mkdirSync('output/pwa02',{recursive:true});
writeFileSync('output/pwa02/http-local.json',JSON.stringify({origem,projeto:'demo-ap1303',shell:shell.AP1303_SHELL.versao,resultados,emuladores:['auth:9098','firestore:8877','functions:5007']},null,2));
console.log(`${resultados.length} verificações HTTP/hash aprovadas; três emuladores locais disponíveis.`);
