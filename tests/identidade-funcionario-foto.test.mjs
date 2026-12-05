import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('acompanhamento encaminha UID da conta e versão para a consulta autorizada, sem confundir ID do funcionário',async()=>{
 const s=await createServer({configFile:false,plugins:[{name:'avatar-observavel',enforce:'pre',resolveId(id){if(id==='./AvatarPerfil')return '\0avatar';},load(id){if(id==='\0avatar')return 'export default function Avatar(){return null}';}},react()],optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false},appType:'custom',cacheDir:'output/.vite-avatar-hotfix'});
 try{
  const {default:Identidade}=await s.ssrLoadModule('/src/components/IdentidadeFuncionario.jsx');
  // Executa a projeção real do snapshot usada pelo Ponto. O ID do cadastro
  // é diferente do UID Auth, como pode ocorrer nos vínculos existentes.
  const fonte=readFileSync('src/pages/Ponto.jsx','utf8');
  const inicio=fonte.indexOf('const porId = new Map();'),fim=fonte.indexOf('setFuncionariosPonto(opcoes);',inicio);
  assert.ok(inicio>=0&&fim>inicio);
  const doc=(id,perfil)=>({id,data:()=>perfil});
  const cLista={normalizeRole:r=>r,snapshot:{docs:[
    doc('conta-ficticia',{funcionarioId:'cadastro-diferente',nome:'Pessoa Fictícia',role:'funcionario',ativo:true,temFotoPerfil:true,fotoPerfilVersao:2}),
    doc('inativa',{funcionarioId:'outra',role:'funcionario',ativo:false,temFotoPerfil:true}),
    doc('admin',{funcionarioId:'admin',role:'admin',ativo:true}),
  ]}};
  vm.createContext(cLista);vm.runInContext(fonte.slice(inicio,fim)+';globalThis.lista=opcoes;',cLista);
  assert.equal(cLista.lista.length,1);
  const funcionario=cLista.lista[0];assert.equal(funcionario.id,'cadastro-diferente');
  const props=Identidade({funcionario}).props.children[0].props.usuario;
  assert.equal(props.uid,'conta-ficticia');assert.equal(props.fotoPerfilVersao,2);assert.equal(props.temFotoPerfil,true);assert.ok(!Object.hasOwn(props,'fotoInteracao'));
  assert.match(renderToStaticMarkup(h(Identidade,{funcionario})),/Pessoa Fictícia/);
  const chamadas=[],sessao={uid:'admin-ficticio',grupoId:'grupo-ficticio'};
  const c={auth:{currentUser:{uid:sessao.uid}},navigator:{onLine:true},functions:{},obterGrupoAtual:()=>sessao.grupoId,window:{addEventListener(){}},httpsCallable:()=>async d=>{chamadas.push(d);return {data:{foto:'miniatura-ficticia'}};}};
  vm.createContext(c);vm.runInContext(readFileSync('src/services/fotoPerfil.js','utf8').replace(/^import .*;\r?\n/gm,'').replace(/export /g,''),c);
  assert.equal(await c.consultarFotoPerfil(sessao,props),'data:image/jpeg;base64,miniatura-ficticia');assert.equal(chamadas[0].usuarioId,'conta-ficticia');
  const removida=Identidade({funcionario:{...funcionario,temFotoPerfil:false,fotoPerfilVersao:3}}).props.children[0].props.usuario;
  assert.equal(await c.consultarFotoPerfil(sessao,removida),null);assert.equal(chamadas.length,1);
  const legado=Identidade({funcionario:{nome:'Legado',fotoUrl:'https://example.test/legado.jpg'}}).props.children[0].props.usuario;
  assert.equal(legado.fotoInteracao,'https://example.test/legado.jpg');
  const perfil={uid:'perfil',nome:'Gestão'};assert.equal(Identidade({funcionario,perfil}).props.children[0].props.usuario,perfil);
  const sem=Identidade({funcionario:{id:'cadastro',nome:'Sem foto'}}).props.children[0].props.usuario;assert.equal(sem.fotoInteracao,null);assert.equal(sem.uid,undefined);
 }finally{await s.close();}
});
