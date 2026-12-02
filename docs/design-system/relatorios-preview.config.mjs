import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function relatoriosFixturePlugin(before=false){return {name:'relatorios-local',enforce:'pre',resolveId(id){
 if(id==='firebase/firestore'||/\/services\//.test(id)||id.endsWith('/utils/localizacao')||id.endsWith('/utils/exportarPdfPonto'))return '\0relatorios-fixture';
 if(id.endsWith('/AvatarPerfil'))return '\0relatorios-avatar';
 if(/\/(PontoRevisao|PontoAjuste|LocalMapa)$/.test(id))return '\0relatorios-auxiliar';
 if(id.endsWith('/PdfAcoes'))return '\0relatorios-pdf';
 if(id==='jspdf')return '\0relatorios-jspdf';
 if(id==='jspdf-autotable')return '\0relatorios-autotable';
},load(id){if(id==='\0relatorios-fixture'){let source=readFileSync(new URL('./relatorios-fixture.mjs',import.meta.url),'utf8');for(const name of ['gestao-fixture.mjs','financeiro-fixture.mjs'])source=source.replaceAll(`'./${name}'`,JSON.stringify(fileURLToPath(new URL(name,import.meta.url))));return source;}if(id==='\0relatorios-avatar')return 'export default function Avatar(){return null}';if(id==='\0relatorios-auxiliar')return 'export default function Aux(){return null}';if(id==='\0relatorios-pdf')return 'export const PdfAcoes=()=>null;';if(id==='\0relatorios-jspdf')return 'export class jsPDF{constructor(){throw Error("PDF bloqueado na prévia")}}';if(id==='\0relatorios-autotable')return 'export function autoTable(){throw Error("PDF bloqueado na prévia")}';},transform(code,id){const path=id.replaceAll('\\','/');if(before){const relative=['src/pages/Admin.jsx','src/pages/HistoricoContabil.jsx'].find(p=>path.endsWith('/'+p));if(relative)return execFileSync('git',['show',`a2b949f:${relative}`],{encoding:'utf8'});}}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-relatorios-${mode==='before-preview'?'before':'after'}`,plugins:[relatoriosFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5271:5270,strictPort:true,hmr:{port:mode==='before-preview'?5273:5272}},build:{outDir:'output/issue24-relatorios-preview',rollupOptions:{input:'docs/design-system/relatorios-preview.html'}}}));
