import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function alimentacaoFixturePlugin(before=false){return {name:'alimentacao-local',enforce:'pre',resolveId(id){
 if(/\/services\//.test(id)||id.endsWith('/utils/imagemRefeicao'))return '\0alimentacao-fixture';
 if(/(?:\/|^)AvatarPerfil(?:\.jsx)?$/.test(id))return '\0avatar-alimentacao';
},load(id){if(id==='\0alimentacao-fixture')return readFileSync(new URL('./alimentacao-fixture.mjs',import.meta.url),'utf8');if(id==='\0avatar-alimentacao')return 'import {createElement} from "react"; export default function Avatar({usuario,className}){return createElement("span",{className,"aria-label":usuario.nome},"EX")}';
},transform(code,id){if(before){const path=id.replaceAll('\\','/'),file=['src/pages/Alimentacao.jsx','src/components/ProgramacaoAlimentar.jsx'].find(p=>path.endsWith('/'+p));if(file)return execFileSync('git',['show',`94928b6:${file}`],{encoding:'utf8'});}}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-alimentacao-${mode==='before-preview'?'before':'after'}`,plugins:[alimentacaoFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5221:5220,strictPort:true,hmr:{port:mode==='before-preview'?5223:5222}},build:{outDir:'output/issue24-alimentacao-preview',rollupOptions:{input:'docs/design-system/alimentacao-preview.html'}}}));
