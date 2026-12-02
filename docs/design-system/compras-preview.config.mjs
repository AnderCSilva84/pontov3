import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
const auxiliares=/(?:\/|^)(CentralPrecosGestao|CategoriasComprasConfig|RevisarCategoriasProdutos|RevisarProdutosParecidos|AssociacoesProdutos|ConsultaPreco|GastosCompras|ComprasGraficos|CompararCompras|ImportarCupom|PrecosCidade|PdfAcoes)(?:\.jsx)?$/;
export function comprasFixturePlugin(before=false){return {name:'compras-local',enforce:'pre',resolveId(id){
 if(id==='firebase/firestore'||/\/services\//.test(id)||/\/utils\/(exportarPdf[^/]*|comprovantes)$/.test(id))return '\0compras-fixture';
 if(auxiliares.test(id))return '\0compras-auxiliar';
 if(id.endsWith('/AcessoRecurso'))return '\0compras-gate';
},load(id){if(id==='\0compras-fixture')return readFileSync(new URL('./compras-fixture.mjs',import.meta.url),'utf8');if(id==='\0compras-auxiliar')return 'import {createElement} from "react"; export default function Auxiliar(){return createElement("p",{role:"status"},"Fluxo auxiliar preservado, não executado nesta prévia.")} export const SugestoesProduto=()=>null;export const PdfAcoes=()=>null;';if(id==='\0compras-gate')return 'export default function Gate({children}){return children}';
},transform(code,id){if(before&&id.replaceAll('\\','/').endsWith('/src/components/ComprasModulo.jsx'))return execFileSync('git',['show','742c891:src/components/ComprasModulo.jsx'],{encoding:'utf8'});}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-compras-${mode==='before-preview'?'before':'after'}`,plugins:[comprasFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('android-sem-cuidados')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5231:5230,strictPort:true,hmr:{port:mode==='before-preview'?5233:5232}},build:{outDir:'output/issue24-compras-preview',rollupOptions:{input:'docs/design-system/compras-preview.html'}}}));
