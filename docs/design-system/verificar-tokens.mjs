import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import postcss from 'postcss';

export const luminance = hex => {
  const rgb = hex.replace('#', '').match(/.{2}/g).map(x => parseInt(x, 16) / 255)
    .map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
};
export const contrast = (a,b) => {
  const x=luminance(a), y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
};
export function readTokens() {
  return Object.fromEntries([...fs.readFileSync('src/styles/tokens.css','utf8').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m=>[m[1],m[2].trim()]));
}
export function colorPairs() {
  const t=readTokens();
  const pairs=[];
  const add=(name,foreground,background,minimum)=>pairs.push({name,foreground:t[foreground],background:t[background],minimum});
  for(const bg of ['--ds-surface-panel','--ds-surface-page','--ds-color-primary-soft']) {
    for(const fg of ['--ds-text-primary','--ds-text-secondary','--ds-text-placeholder']) add(`${fg} / ${bg}`,fg,bg,4.5);
    add(`foco / ${bg}`,'--ds-color-focus',bg,3);
    add(`borda controle / ${bg}`,'--ds-border-control',bg,3);
  }
  for(const bg of ['--ds-color-primary','--ds-color-primary-hover','--ds-color-primary-deep','--ds-color-success','--ds-color-success-hover']) add(`texto inverso / ${bg}`,'--ds-text-on-action',bg,4.5);
  for(const type of ['success','warning','danger']) add(`estado ${type}`,type==='success'?'--ds-text-success':`--ds-color-${type}`,`--ds-color-${type}-soft`,4.5);
  return pairs.map(p=>({...p,ratio:contrast(p.foreground,p.background),pass:contrast(p.foreground,p.background)>=p.minimum}));
}
if(process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const files=['redesign.css','refino.css','acabamento.css'];
  const inventory=files.map(name=>{
    const source=execFileSync('git',['show',`22f1a62:src/styles/${name}`],{encoding:'utf8'});
    return {file:`src/styles/${name}`,declarations:[...source.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m=>({name:m[1],value:m[2].trim()})),breakpoints:[...source.matchAll(/@media\s*([^{}]+)/g)].map(m=>m[1].trim())};
  });
  const cascade=files.map(name=>{
    const before=postcss.parse(execFileSync('git',['show',`22f1a62:src/styles/${name}`],{encoding:'utf8'}));
    const after=postcss.parse(fs.readFileSync('src/styles/'+name,'utf8'));
    const selectors=root=>{const values=[];root.walkRules(rule=>{if(rule.selector!==':root')values.push(rule.selector)});return values};
    const important=root=>{let count=0;root.walkDecls(decl=>{if(decl.important)count++});return count};
    return {file:name,sameSelectors:JSON.stringify(selectors(before))===JSON.stringify(selectors(after)),importantBefore:important(before),importantAfter:important(after)};
  });
  const report={date:'2026-12-01',baselineCommit:'22f1a62',method:'sRGB WCAG: luminância relativa; comparação sem arredondar. Cores sólidas de tokens, não auditoria da aplicação. Disabled excluído; marca vermelha e borda sutil não aprovados para texto/contorno de controle.',inventory,contrast:colorPairs(),cascade};
  fs.writeFileSync('docs/design-system/tokens-evidencias.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify({inventario:inventory.map(x=>({file:x.file,tokens:x.declarations.length})),pairs:report.contrast.length,failed:report.contrast.filter(x=>!x.pass)},null,2));
  if(report.contrast.some(x=>!x.pass)||cascade.some(x=>!x.sameSelectors||x.importantBefore!==x.importantAfter))process.exitCode=1;
}
