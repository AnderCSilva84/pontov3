import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function pontoFixturePlugin(before=false){return {name:'ponto-local',enforce:'pre',resolveId(id,importer){
 if(id==='ponto-fixture-local'||importer?.replaceAll('\\','/').endsWith('/src/services/ponto.js')&&['./dadosGrupo','./firebase'].includes(id))return '\0ponto-fixture';
 if(id.endsWith('/usePontoOperacoes'))return '\0ponto-fila-local';
 if(id==='firebase/firestore'||id==='firebase/functions'||(/\/services\//.test(id)&&! /\/services\/(ponto|pontoFila)(\.js)?$/.test(id))||id.endsWith('/utils/localizacao'))return '\0ponto-fixture';
 if(id.endsWith('/AvatarPerfil'))return '\0ponto-avatar';
 if(/\/(PratosDia|PontoTitular)$/.test(id))return '\0ponto-auxiliar';
},load(id){if(id==='\0ponto-fixture')return readFileSync(new URL('./ponto-fixture.mjs',import.meta.url),'utf8').replace("'../../src/utils/dataPonto.js'",JSON.stringify(fileURLToPath(new URL('../../src/utils/dataPonto.js',import.meta.url))));if(id==='\0ponto-fila-local')return 'export {useFilaExemplo as default} from "ponto-fixture-local";';if(id==='\0ponto-avatar')return 'export default function Avatar(){return null}';if(id==='\0ponto-auxiliar')return 'import {createElement} from "react";export default function Aux(){return createElement("p",{className:"text-muted"},"Fluxo auxiliar preservado; não executado nesta prévia.")}';},transform(code,id){const path=id.replaceAll('\\','/');if(before&&['/src/pages/Ponto.jsx','/src/components/PontoAcompanhamento.jsx','/src/components/PontoOperacoes.jsx'].some(p=>path.endsWith(p)))return execFileSync('git',['show',`1b848b0:${path.slice(path.indexOf('/src/')+1)}`],{encoding:'utf8'});}};}
export default defineConfig(({mode})=>({cacheDir:`output/.vite-ponto-${mode==='before-preview'?'before':'after'}`,plugins:[pontoFixturePlugin(mode==='before-preview'),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:mode==='before-preview'?5251:5250,strictPort:true,hmr:{port:mode==='before-preview'?5253:5252}},build:{outDir:'output/issue24-ponto-preview',rollupOptions:{input:'docs/design-system/ponto-preview.html'}}}));
