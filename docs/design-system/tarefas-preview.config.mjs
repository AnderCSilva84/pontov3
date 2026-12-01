import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function tarefasFixturePlugin(before=false){return {name:'tarefas-sem-servicos',enforce:'pre',resolveId(id){
 if(id==='firebase/firestore'||/\/services\//.test(id))return '\0tarefas-fixture';
 if(id.endsWith('/components/PratosDia'))return '\0cardapio-preservado';
},load(id){if(id==='\0tarefas-fixture')return readFileSync(new URL('./tarefas-fixture.mjs',import.meta.url),'utf8');if(id==='\0cardapio-preservado')return 'export default function PratosDia(){return null}';
},transform(code,id){if(before){const path=id.replaceAll('\\','/'),file=['src/pages/Tarefas.jsx','src/components/AgendaTarefas.jsx','src/styles/tarefas.css'].find(p=>path.endsWith('/'+p));if(file)return execFileSync('git',['show',`e35171c:${file}`],{encoding:'utf8'});}}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-tarefas-${mode==='before-preview'?'before':'after'}`,plugins:[tarefasFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5211:5210,strictPort:true,hmr:{port:mode==='before-preview'?5213:5212}},build:{outDir:'output/issue24-tarefas-preview',rollupOptions:{input:'docs/design-system/tarefas-preview.html'}}}));
