import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function lembretesFixturePlugin(before=false){return {name:'lembretes-local',enforce:'pre',resolveId(id){
 if(id==='firebase/firestore'||/\/services\//.test(id)||/\/utils\/(exportarPdfLembretes|comprovantes)$/.test(id))return '\0lembretes-fixture';
 if(id.endsWith('/AvatarPerfil'))return '\0lembretes-avatar';
 if(id.endsWith('/PdfAcoes'))return '\0lembretes-pdf';
},load(id){if(id==='\0lembretes-fixture')return readFileSync(new URL('./lembretes-fixture.mjs',import.meta.url),'utf8');if(id==='\0lembretes-avatar')return 'export default function Avatar(){return null}';if(id==='\0lembretes-pdf')return 'export const PdfAcoes=()=>null;';},transform(code,id){const path=id.replaceAll('\\','/');if(before&&path.endsWith('/src/pages/Lembretes.jsx'))return execFileSync('git',['show','f567d6b:src/pages/Lembretes.jsx'],{encoding:'utf8'});}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-lembretes-${mode==='before-preview'?'before':'after'}`,plugins:[lembretesFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5241:5240,strictPort:true,hmr:{port:mode==='before-preview'?5243:5242}},build:{outDir:'output/issue24-lembretes-preview',rollupOptions:{input:'docs/design-system/lembretes-preview.html'}}}));
