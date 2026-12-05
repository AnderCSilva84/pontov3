import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},plugins:[{name:'avatar-local-sem-servicos',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/components/ui/index.jsx'))return code.replace(/import AvatarPerfil from ['"]\.\.\/AvatarPerfil['"];?/,'const AvatarPerfil=()=>null;')}},react()],server:{middlewareMode:true},appType:'custom'});
after(()=>server.close());
const ui=await server.ssrLoadModule('/src/components/ui/primitives.jsx');
const legacy=await server.ssrLoadModule('/src/components/ui/index.jsx');
const html=(Component,props)=>renderToStaticMarkup(createElement(Component,props));
test('Button preserva handler/type e bloqueia loading por disabled nativo',()=>{
  const handler=()=>{},node=ui.Button({onClick:handler,type:'submit',children:'Salvar'});
  assert.equal(node.props.onClick,handler);assert.equal(node.props.type,'submit');
  const busy=html(ui.Button,{loading:true,children:'Salvar'});
  assert.match(busy,/disabled=""/);assert.match(busy,/aria-busy="true"/);
  for(const variant of ['primary','secondary','outline','ghost','danger'])assert.match(html(ui.Button,{variant,children:'Ação'}),new RegExp('ds-button-'+variant));
});
test('campos associam label, ajuda, erro e descrição externa',()=>{
  const input=html(ui.Input,{id:'nome',label:'Nome',hint:'Ajuda',error:'Inválido','aria-describedby':'externo',defaultValue:'Teste',required:true});
  assert.match(input,/for="nome"/);assert.match(input,/aria-describedby="externo nome-hint nome-error"/);assert.match(input,/aria-invalid="true"/);assert.match(input,/value="Teste"/);
  assert.match(html(ui.Select,{id:'tipo',label:'Tipo',disabled:true,children:createElement('option',null,'A')}),/<select[^>]*disabled=""/);
});
test('segmentação conserva callback uma vez e opção desabilitada',()=>{
  const calls=[],group=ui.SegmentedTabs({value:'a',options:[['a','A'],['b','B',true]],onChange:value=>calls.push(value),label:'Vista'});
  const [a,b]=group.props.children;
  a.props.onClick();assert.deepEqual(calls,['a']);assert.equal(a.props['aria-pressed'],true);assert.equal(b.props.disabled,true);assert.equal(group.props.role,'group');
});
test('Accordion, loading e feedback mantêm semântica nativa',()=>{
  assert.match(html(ui.Accordion,{title:'Detalhes',open:true,children:'Conteúdo'}),/<details[^>]*open=""[\s\S]*<summary>Detalhes<\/summary>/);
  assert.match(html(ui.LoadingState,{}),/role="status"/);assert.match(html(ui.Feedback,{tone:'danger',children:'Erro'}),/role="alert"/);
  assert.match(html(ui.InteractiveCard,{children:'Abrir'}),/<button[^>]*type="button"/);
});
test('exports legados conservam badge, conteúdo vazio e seleção',()=>{
  assert.match(html(legacy.Badge,{children:'Confirmado'}),/ui-badge success/);
  assert.match(html(legacy.EmptyState,{title:'Vazio',children:'Descrição'}),/<h2>Vazio<\/h2><p>Descrição<\/p>/);
  const markup=html(legacy.Segmented,{value:'a',onChange:()=>{},label:'Legado',options:[['a','A'],['b','B']]});
  assert.match(markup,/ui-segmented/);assert.match(markup,/aria-pressed="true"/);assert.match(markup,/active/);
});
