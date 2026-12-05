import test from 'node:test';
import assert from 'node:assert/strict';
import {mensagemErroCompraPlay} from '../src/utils/erroCompraPlay.js';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
test('mensagens distinguem reserva e autorização sem expor resposta privada',()=>{
 assert.match(mensagemErroCompraPlay({code:'functions/resource-exhausted'}),/15 minutos/);
 assert.match(mensagemErroCompraPlay({code:'functions/failed-precondition'}),/não autorizada/);
 assert.ok(!mensagemErroCompraPlay({message:'token-privado',code:'desconhecido'}).includes('token-privado'));
});
test('três CTAs comerciais exibem plano/preço da loja, benefícios e estado seguro',async()=>{
 const s=await createServer({configFile:false,plugins:[react()],server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},cacheDir:'output/monetizacao/.vite-cta',appType:'custom'});
 try{const {default:Botao}=await s.ssrLoadModule('/src/components/PlanoCompraBotao.jsx');
 for(const [plano,preco] of [['prata','R$ 14,90'],['ouro','R$ 29,90'],['diamante','R$ 49,90']]){
 const html=renderToStaticMarkup(createElement(Botao,{plano,preco}));assert.ok(html.includes(preco+'/mês'));assert.ok(html.includes('Assinar plano'));assert.ok(html.includes('funcionários'));assert.ok(html.includes('→'));assert.equal(html.includes('Plano recomendado'),plano==='ouro');
 const sem=renderToStaticMarkup(createElement(Botao,{plano}));assert.match(sem,/disabled/);assert.match(sem,/Indisponível na loja/);
 }
 }finally{await s.close();}
});
test('cores comerciais aprovadas atendem contraste AA de texto branco',()=>{
 for(const hex of ['475569','102F86','0B1F4D']){
 const c=hex.match(/../g).map(n=>parseInt(n,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
 const luminancia=c[0]*.2126+c[1]*.7152+c[2]*.0722;assert.ok(1.05/(luminancia+.05)>=4.5,hex);
 }
});
