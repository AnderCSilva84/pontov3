// Verifica somente o artefato estático local; não abre nem executa o cliente Firebase.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const root=resolve('output/pwa06/producao-9b1268a'),origem='http://127.0.0.1:5397';
const manifesto=JSON.parse(await readFile('output/pwa06/manifesto-producao.json','utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const server=createServer(async(req,res)=>{try{const p=resolve(root,'.'+new URL(req.url,origem).pathname);assert.ok(p.startsWith(root));let b;try{b=await readFile(p);}catch{b=await readFile(resolve(root,'index.html'));}res.setHeader('Content-Type',extname(p)==='.js'?'text/javascript':'application/octet-stream');res.end(b);}catch{res.writeHead(500).end();}});
await new Promise(r=>server.listen(5397,'127.0.0.1',r));
const checks=[];
try{
 for(const [p,meta]of Object.entries(manifesto.arquivos)){
  if(['_headers','_redirects'].includes(p))continue;
  const r=await fetch(origem+'/'+p);assert.equal(r.status,200,p);assert.equal(sha(Buffer.from(await r.arrayBuffer())),meta.sha256,p);checks.push({arquivo:p,hashIgual:true});
 }
 for(const rota of ['/ponto','/admin','/admin/financeiro','/lista-compras','/tarefas','/avisos','/lembretes','/alimentacao','/conta','/planos','/historico-contabil','/cadastro','/recuperar-senha']){
  const r=await fetch(origem+rota);assert.equal(r.status,200,rota);assert.equal(sha(Buffer.from(await r.arrayBuffer())),manifesto.arquivos['index.html'].sha256,rota);checks.push({rota,indexIgual:true});
 }
 await writeFile('output/pwa06/http-producao-local.json',JSON.stringify({origem,tipo:'HTTP local; fallback equivalente ao _redirects, não execução Netlify',checks},null,2));
 console.log(`${checks.length} verificações locais de arquivos/rotas aprovadas.`);
}finally{await new Promise(r=>server.close(r));}
