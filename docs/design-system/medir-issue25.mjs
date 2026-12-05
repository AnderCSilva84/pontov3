// Evidências locais. Não abre o app, não conecta SDKs e não sobrescreve a #19.
import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name).replaceAll('\\','/')]);
const json=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const baseline=json('docs/design-system/baseline-2026-12-01.json');
const baseFiles=baseline.build.map(x=>({...x,path:x.path.replace('output/ds2-build/','')}));
const inventory=root=>walk(root).filter(p=>/\.(js|css)$/.test(p)).map(p=>({path:p.slice(root.length+1),bytes:fs.statSync(p).size,gzipBytes:gzipSync(fs.readFileSync(p)).length,sha256:sha(p)}));
const total=(files,ext)=>({files:files.filter(f=>f.path.endsWith(ext)).length,bytes:files.filter(f=>f.path.endsWith(ext)).reduce((s,f)=>s+f.bytes,0),gzipBytes:files.filter(f=>f.path.endsWith(ext)).reduce((s,f)=>s+f.gzipBytes,0)});
function closure(manifest,files){const names=new Set(),keys=new Set();const visit=k=>{if(keys.has(k)||!manifest[k])return;keys.add(k);const c=manifest[k];names.add(c.file);for(const css of c.css||[])names.add(css);for(const dep of c.imports||[])visit(dep);};for(const [k,v]of Object.entries(manifest))if(v.isEntry||k==='src/App.jsx'||v.name==='App')visit(k);return {note:'Fechamento estático da entrada + App dinâmico inicial. Não inclui navegação futura, rede ou cache.',keys:[...keys],files:[...names],bytes:[...names].reduce((s,n)=>s+(files.find(f=>f.path===n)?.bytes||0),0),gzipBytes:[...names].reduce((s,n)=>s+(files.find(f=>f.path===n)?.gzipBytes||0),0)};}
const comparable=inventory('output/issue25-comparable'),production=inventory('output/issue25-production');
const beforeManifest=json('docs/design-system/build-manifest.json'),afterManifest=json('output/issue25-comparable/.vite/manifest.json');
const css=walk('src/styles').filter(p=>p.endsWith('.css'));
const result={date:'2026-12-02',head:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),node:process.version,platform:process.platform,lockSha256:sha('package-lock.json'),lockLfSha256:createHash('sha256').update(fs.readFileSync('package-lock.json','utf8').replace(/\r\n/g,'\n')).digest('hex'),baselineLockSha256:'c4685f58237a9e94e672550ca22b8f899ae2556e721c90d603a8d644901d6250',method:'Bytes em disco e gzip por arquivo. Todos os chunks, worker e manifesto; não são bytes transferidos, LCP ou benchmark de build.',baseline:{js:total(baseFiles,'.js'),css:total(baseFiles,'.css'),initial:closure(beforeManifest,baseFiles)},comparable:{mode:'compras-test',js:total(comparable,'.js'),css:total(comparable,'.css'),initial:closure(afterManifest,comparable),files:comparable},production:{mode:'production',js:total(production,'.js'),css:total(production,'.css'),files:production},sourceCss:{scope:'src/styles, mesmo escopo lexical da #19; primitives.css em ui não entra nesta contagem',files:css.length,bytes:css.reduce((s,p)=>s+fs.statSync(p).size,0),important:css.reduce((s,p)=>s+(fs.readFileSync(p,'utf8').match(/!important\b/g)||[]).length,0)},images:walk('output/issue25-comparable').filter(p=>/\.(png|jpg|jpeg|webp|svg)$/.test(p)).map(p=>({path:p,bytes:fs.statSync(p).size,sha256:sha(p)})).sort((a,b)=>b.bytes-a.bytes).slice(0,8)};
result.delta=Object.fromEntries(['js','css'].map(ext=>{const a=result.baseline[ext],b=result.comparable[ext];return [ext,{bytes:b.bytes-a.bytes,percent:100*(b.bytes-a.bytes)/a.bytes,gzipBytes:b.gzipBytes-a.gzipBytes,gzipPercent:100*(b.gzipBytes-a.gzipBytes)/a.gzipBytes}];}));
fs.writeFileSync('docs/design-system/issue25-metricas.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify({baseline:result.baseline,comparable:{js:result.comparable.js,css:result.comparable.css,initial:result.comparable.initial},delta:result.delta,sourceCss:result.sourceCss,lockLfUnchanged:result.lockLfSha256===result.baselineLockSha256,largestImages:result.images.slice(0,3)},null,2));
