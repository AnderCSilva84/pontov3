import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function financeiroFixturePlugin(before=false){return {name:'financeiro-local',enforce:'pre',resolveId(id){
 if(id==='firebase/firestore'||/\/services\//.test(id)||id.endsWith('/utils/exportarReciboFinanceiro'))return '\0financeiro-fixture';
 if(id.endsWith('/AvatarPerfil'))return '\0financeiro-avatar';
 if(id.endsWith('/PdfAcoes'))return '\0financeiro-pdf';
},load(id){if(id==='\0financeiro-fixture')return readFileSync(new URL('./financeiro-fixture.mjs',import.meta.url),'utf8').replace("'../../functions/folha-calculos.mjs'",JSON.stringify(fileURLToPath(new URL('../../functions/folha-calculos.mjs',import.meta.url))));if(id==='\0financeiro-avatar')return 'export default function Avatar(){return null}';if(id==='\0financeiro-pdf')return 'export const PdfAcoes=()=>null;';},transform(code,id){if(before&&id.replaceAll('\\','/').endsWith('/src/pages/Financeiro.jsx'))return execFileSync('git',['show','115b94b:src/pages/Financeiro.jsx'],{encoding:'utf8'});}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-financeiro-${mode==='before-preview'?'before':'after'}`,plugins:[financeiroFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5261:5260,strictPort:true,hmr:{port:mode==='before-preview'?5263:5262}},build:{outDir:'output/issue24-financeiro-preview',rollupOptions:{input:'docs/design-system/financeiro-preview.html'}}}));
