import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function gestaoFixturePlugin(before=false){return {name:'gestao-local',enforce:'pre',resolveId(id){
  if(id==='firebase/firestore'||/\/services\//.test(id)||id.endsWith('/utils/localizacao')||id.endsWith('/utils/exportarPdfPonto'))return '\0gestao-fixture';
  if(/(?:\/|^)AvatarPerfil(?:\.jsx)?$/.test(id))return '\0avatar-ficticio';
  if(/\/(PontoRevisao|PontoAjuste|LocalMapa)$/.test(id))return '\0painel-ficticio';
},load(id){
  if(id==='\0gestao-fixture')return readFileSync(new URL('./gestao-fixture.mjs',import.meta.url),'utf8');
  if(id==='\0avatar-ficticio')return 'export default function Avatar(){return "EX"}';
  if(id==='\0painel-ficticio')return 'export default function Painel(){return null}';
},transform(code,id){const file=id.replaceAll('\\','/');if(before){const relative=['src/pages/Admin.jsx','src/styles/admin.css','src/styles/redesign.css','src/styles/nav.css'].find(p=>file.endsWith('/'+p));if(relative)return execFileSync('git',['show',`d764983:${relative}`],{encoding:'utf8'});}}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-gestao-${mode==='before-preview'?'before':'after'}`,plugins:[gestaoFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5201:5200,strictPort:true,hmr:{port:mode==='before-preview'?5203:5202}},build:{outDir:'output/issue23-preview',rollupOptions:{input:'docs/design-system/gestao-preview.html'}}}));
