// Executar da raiz: node docs/design-system/medir-baseline.mjs
// Somente leitura de fontes/build e escrita de evidências; nenhuma chamada de rede.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {gzipSync} from 'node:zlib';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name).replaceAll('\\','/')]);
const read=p=>fs.readFileSync(p,'utf8');
const css=walk('src/styles').filter(p=>p.endsWith('.css'));
const sources=walk('src').filter(p=>/\.(jsx?|css)$/.test(p));
const imports=sources.flatMap(p=>[...read(p).matchAll(/(?:import\s*(?:[^;'"\n]*?from\s*)?['"]([^'"]+\.css)['"]|@import\s+['"]([^'"]+)['"])/g)].map(m=>({source:p,target:m[1]||m[2],offset:m.index})));
const sheets=css.map(p=>{const s=read(p);return {path:p,bytes:fs.statSync(p).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),important:(s.match(/!important\b/g)||[]).length,media:[...s.matchAll(/@media\s*([^{}]+)/g)].map(m=>m[1].trim()),globals:[...s.matchAll(/([^{}]+)\{/g)].map(m=>m[1].trim()).filter(x=>/(?:^|,)\s*(?::root|\*|html\b|body\b|button\b|input\b|select\b|textarea\b|h[1-6]\b)/.test(x))};});
const names=new Map();
for(const p of css)for(const m of read(p).matchAll(/([^{}]+)\{/g)){const selector=m[1].trim();if(selector.startsWith('@')||selector.includes(';'))continue;for(const x of selector.split(',').map(x=>x.trim())){if(!names.has(x))names.set(x,new Set());names.get(x).add(p);}}
const duplicates=[...names].filter(([,v])=>v.size>1).map(([selector,files])=>({selector,files:[...files]}));
const build=fs.existsSync('output/ds2-build')?walk('output/ds2-build').filter(p=>/\.(js|css)$/.test(p)).map(p=>({path:p,bytes:fs.statSync(p).size,gzipBytes:gzipSync(fs.readFileSync(p)).length,sha256:crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')})):[];
const result={date:'2026-12-01',base:'ae9ca8bdce7ca41947c8dcbd7dd835bc5d83b384',node:process.version,platform:process.platform,method:'Contagens lexicais, não parser CSS. Duplicação é candidata a conflito, não defeito comprovado. Gzip por arquivo, não transferência real.',counts:{pages:fs.readdirSync('src/pages').filter(x=>x.endsWith('.jsx')).length,componentsTopLevel:fs.readdirSync('src/components').filter(x=>x.endsWith('.jsx')).length,css:sheets.length,cssBytes:sheets.reduce((n,x)=>n+x.bytes,0),important:sheets.reduce((n,x)=>n+x.important,0)},sheets,imports,selectorsInMultipleSheets:duplicates,build};
fs.mkdirSync('docs/design-system',{recursive:true});
fs.writeFileSync('docs/design-system/baseline-2026-12-01.json',JSON.stringify(result,null,2)+'\n');
const lines=['# Inventário CSS — 01/12/2026','','Gerado por `medir-baseline.mjs`. Contagens lexicais; repetição não comprova conflito de cascata.','','| Folha | Bytes | !important |','| --- | ---: | ---: |',...sheets.map(x=>`| ${x.path} | ${x.bytes} | ${x.important} |`),'','## Imports na ordem textual por arquivo','','A ordem entre chunks lazy depende da navegação; não há uma ordem global única.','',...imports.map(x=>`- ${x.source} → ${x.target}`),'','## Seletores presentes em mais de uma folha','',...duplicates.map(x=>`- \`${x.selector}\`: ${x.files.join(', ')}`),'','## Seletores globais e media queries por folha','',...sheets.flatMap(x=>[`### ${x.path}`,'',`Globais: ${x.globals.map(s=>'`'+s+'`').join('; ')||'nenhum detectado'}`,`Media queries: ${x.media.join('; ')||'nenhuma'}`,''])];
fs.writeFileSync('docs/design-system/inventario-css.md',lines.join('\n')+'\n');
console.log(JSON.stringify({counts:result.counts,buildFiles:build.length,jsBytes:build.filter(x=>x.path.endsWith('.js')).reduce((n,x)=>n+x.bytes,0),cssBuildBytes:build.filter(x=>x.path.endsWith('.css')).reduce((n,x)=>n+x.bytes,0),largest:build.sort((a,b)=>b.bytes-a.bytes).slice(0,5)},null,2));
