import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import {entradaFixturePlugin} from './entrada-preview.config.mjs';
import {pontoFixturePlugin} from './ponto-preview.config.mjs';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export function authLoadingPreviewPlugin(){return {name:'auth-loading-local',enforce:'pre',configureServer(server){server.middlewares.use((req,res,next)=>{
 if(req.url!=='/__bootstrap')return next();
 res.setHeader('Content-Type','text/html; charset=utf-8');res.end(readFileSync('index.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<link rel="manifest"[^>]*>/g,''));
 });},transform(code,id){
 const pagina=id.replaceAll('\\','/').match(/\/src\/pages\/(Ponto|Admin|Login)\.jsx$/)?.[1];if(!pagina)return;
 const nomes={Ponto:['loadingLogin','erroLogin'],Admin:['adminLoading','adminErro'],Login:['loading','erro']}[pagina];
 const estado="new URLSearchParams(globalThis.location?.search||'').get('estado')";
 code=code.replace(new RegExp('(\\['+nomes[0]+',\\s*\\w+\\]\\s*=\\s*useState\\()false(\\))'),`$1${estado}==='carregando'$2`);
 code=code.replace(new RegExp('(\\['+nomes[1]+',\\s*\\w+\\]\\s*=\\s*useState\\()["\u0027]["\u0027](\\))'),`$1${estado}==='erro'?'Erro fictício: confira os dados e tente novamente.':''$2`);
 return code;
 }};}
export default defineConfig({cacheDir:'output/.vite-auth-loading',plugins:[authLoadingPreviewPlugin(),entradaFixturePlugin(),pontoFixturePlugin(),shellFixturePlugin(),react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},optimizeDeps:{noDiscovery:true,include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},server:{host:'127.0.0.1',port:5300,strictPort:true,hmr:{port:5302}},build:{outDir:'output/issue25-auth-loading-preview',rollupOptions:{input:'docs/design-system/auth-loading-preview.html'}}});
