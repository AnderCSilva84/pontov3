import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {parse} from '@babel/parser';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const server=await createServer({configFile:false,plugins:[react()],optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom'});
after(()=>server.close());
const {LoadingState,Button}=await server.ssrLoadModule('/src/components/ui/primitives.jsx');
test('skeleton é decorativo, status tem texto e botão preserva bloqueio local',()=>{
 const html=renderToStaticMarkup(h(LoadingState,{skeleton:true},'Carregando tarefas…'));
 assert.match(html,/role="status"/);assert.match(html,/aria-live="polite"/);assert.match(html,/aria-atomic="true"/);assert.match(html,/class="ds-skeleton" aria-hidden="true"/);assert.match(html,/Carregando tarefas/);
 const local=renderToStaticMarkup(h(LoadingState,null,'Atualizando…'));assert.ok(!local.includes('ds-skeleton'));
 const button=renderToStaticMarkup(h(Button,{loading:true},'Entrar'));assert.match(button,/disabled=""/);assert.match(button,/aria-busy="true"/);assert.match(button,/type="button"/);
});
test('mudanças preservam hooks e handlers nos consumidores alterados',()=>{
 // Congela o cliente comercial aprovado; Planos tem cobertura web específica em pwa-planos.
 const arquivos=execFileSync('git',['diff','--name-only','--diff-filter=M','fc7994b','d1783d0','--','src'],{encoding:'utf8'}).trim().split(/\r?\n/).filter(f=>f.endsWith('.jsx')&&!f.includes('/ui/primitives')&&!['src/pages/Planos.jsx','src/App.jsx','src/pages/Ponto.jsx','src/pages/Admin.jsx','src/pages/Login.jsx'].includes(f));
 const norm=n=>JSON.stringify(n,(k,v)=>['start','end','loc','extra','leadingComments','trailingComments','innerComments'].includes(k)?undefined:v);
 function collect(s){const resultado={hooks:[],handlers:[]};function walk(n){if(!n||typeof n!=='object')return;if(n.type==='CallExpression'&&/^use[A-Z]/.test(n.callee?.name||''))resultado.hooks.push(norm(n));if(n.type==='JSXAttribute'&&/^on[A-Z]/.test(n.name?.name||''))resultado.handlers.push(norm(n.value));for(const v of Object.values(n))if(v&&typeof v==='object'){if(Array.isArray(v))v.forEach(walk);else walk(v);}}walk(parse(s,{sourceType:'module',plugins:['jsx']}));return resultado;}
 for(const f of arquivos){
  // O hotfix aprovado acrescenta somente a notificação de pagamento pendente.
  // Conta/Home já incorporam o fluxo Google e identificação de grupo homologados na #35.
  const base=['src/pages/Conta.jsx','src/pages/Home.jsx'].includes(f)?'058bd85':f==='src/components/HomologacaoPlay.jsx'?'753ce4e3cfe5cc06a79c956f4c775d1e68ba3129':'d1783d0';
  const before=collect(execFileSync('git',['show',`${base}:${f}`],{encoding:'utf8'}));
  if(['src/App.jsx','src/components/AgendaTarefas.jsx','src/pages/Ponto.jsx'].includes(f)){
   // Deltas aprovados Home/Agenda/foto; demais invariantes continuam em d1783d0.
   const approved=collect(execFileSync('git',['show',`f1205e1:${f}`],{encoding:'utf8'}));
   const deps=hook=>JSON.stringify(JSON.parse(hook).arguments[1]);
   if(f==='src/App.jsx'){
    assert.equal(approved.hooks.length,before.hooks.length);assert.equal(deps(approved.hooks[1]),deps(before.hooks[1]));
    before.hooks[0]=approved.hooks[0];before.hooks[1]=approved.hooks[1];
    let i=0;const added=[];for(const h of approved.handlers){if(h===before.handlers[i])i++;else added.push(h);}
    assert.equal(i,before.handlers.length);assert.equal(added.length,2);
    for(const h of added)assert.deepEqual(JSON.parse(h),{type:'JSXExpressionContainer',expression:{type:'Identifier',name:'navegarPara'}});
    before.handlers=approved.handlers;
   }else if(f==='src/components/AgendaTarefas.jsx'){
    assert.equal(approved.hooks.length,before.hooks.length+1);assert.equal(JSON.parse(approved.hooks[0]).callee.name,'useState');
    assert.deepEqual(JSON.parse(approved.hooks[0]).arguments,[{type:'StringLiteral',value:'total'}]);before.hooks.unshift(approved.hooks[0]);
    const added=approved.handlers.filter(h=>!before.handlers.includes(h));assert.equal(added.length,1);
    assert.deepEqual(JSON.parse(added[0]),{type:'JSXExpressionContainer',expression:{type:'Identifier',name:'setFiltro'}});
    assert.deepEqual(approved.handlers.filter(h=>h!==added[0]),before.handlers);before.handlers=approved.handlers;
   }else{
    assert.equal(approved.hooks.length,before.hooks.length);let changed=0;
    before.hooks=before.hooks.map((hook,i)=>{if(hook===approved.hooks[i])return hook;changed++;
     assert.equal(JSON.parse(hook).callee.name,'useEffect');assert.equal(deps(approved.hooks[i]),deps(hook));
     assert.match(approved.hooks[i],/fotoPerfilUid/);return approved.hooks[i];});assert.equal(changed,1);
   }
  }
  assert.deepEqual(collect(fs.readFileSync(f,'utf8')),before,f);
 }
});
test('splash preserva marca original e zoom; cores nativas seguem os tokens',()=>{
 const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');assert.equal(hash('public/marca-ta-no-ponto.png'),hash('android/app/src/main/res/drawable-nodpi/ds2_brand.png'));
 const html=fs.readFileSync('index.html','utf8');assert.match(html,/role="status"/);assert.match(html,/bootstrap.css/);assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1/);
 const css=fs.readFileSync('public/bootstrap.css','utf8');assert.match(css,/prefers-reduced-motion:reduce/);assert.doesNotMatch(css,/touch-action|preventDefault/);
 const tokens=fs.readFileSync('src/styles/tokens.css','utf8'),native=fs.readFileSync('android/app/src/main/res/values/ds2_colors.xml','utf8');for(const cor of ['#f7f9fc','#082783']){assert.ok(tokens.includes(cor));assert.ok(native.includes(cor));}
 const styles=fs.readFileSync('android/app/src/main/res/values/styles.xml','utf8');assert.match(styles,/@drawable\/ds2_splash/);assert.match(styles,/@mipmap\/ic_launcher/);
});
