// Microbenchmark SSR sintético: não mede digitação, rerender, DOM, INP ou aparelho.
import fs from 'node:fs';
import {performance} from 'node:perf_hooks';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const server=await createServer({configFile:false,cacheDir:'output/.vite-issue25-perf',plugins:[react()],optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false,watch:{ignored:['**/output/**']}},appType:'custom'});
try {
 const {default:Autocomplete}=await server.ssrLoadModule('/src/components/ProdutoAutocomplete.jsx');
 const {default:Lista}=await server.ssrLoadModule('/src/components/ListaHistorico.jsx');
 const resultados=[];
 for(const size of [100,1000,5000]){
  const catalogo=Array.from({length:size},(_,i)=>({id:'p'+i,nome:'Produto fictício '+i,categoriaId:'c1'}));
  const registros=catalogo.map(p=>({produtoId:p.id,nomeSnapshot:p.nome,unidadeCompra:'un',marca:'Marca fictícia',apresentacao:'Embalagem de exemplo'}));
  for(const [componente,render]of [['ProdutoAutocomplete',()=>renderToStaticMarkup(h(Autocomplete,{registros,catalogo,categorias:[{id:'c1',nome:'Categoria fictícia'}],value:'',onChange:()=>{}}))],['ListaHistorico',()=>renderToStaticMarkup(h(Lista,{titulo:'Registros fictícios',registros},r=>h('article',{key:r.produtoId},r.nomeSnapshot))) ]]){
   render();render();const samples=[];let html='';for(let i=0;i<5;i++){const start=performance.now();html=render();samples.push(performance.now()-start);}const sorted=[...samples].sort((a,b)=>a-b);resultados.push({componente,size,samplesMs:samples,medianMs:sorted[2],maxMs:sorted.at(-1),htmlBytes:Buffer.byteLength(html)});
  }
 }
 const result={date:'2026-12-02',node:process.version,method:'SSR local, dados fictícios; 2 aquecimentos e 5 amostras por cenário, opções do autocomplete fechadas; sem rede. Não mede rerender/digitação/DOM/INP. Sem linha temporal inicial equivalente: não prova regressão DS2.',resultados};
 fs.writeFileSync('docs/design-system/issue25-listas.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
}finally{await server.close();}
