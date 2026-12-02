import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {configurarInteracaoInstalada} from '../src/utils/interacaoInstalada.js';
for(const standalone of [false,true]) test('zoom livre e cleanup, standalone='+standalone,()=>{
 const classes=new Set(),original='width=device-width, initial-scale=1.0, viewport-fit=cover',meta={content:original};
 let alteracao,removido=false;
 const modo={matches:false,addEventListener:(n,f)=>{assert.equal(n,'change');alteracao=f;},removeEventListener:(n,f)=>{assert.equal(f,alteracao);removido=true;}};
 const doc={querySelector:()=>meta,documentElement:{classList:{toggle:(n,v)=>v?classes.add(n):classes.delete(n),remove:n=>classes.delete(n)}},addEventListener:()=>assert.fail('Não instalar bloqueios globais de gestos')};
 const win={navigator:{standalone},matchMedia:()=>modo};
 const parar=configurarInteracaoInstalada(win,doc);
 assert.equal(classes.has('ap1303-instalado'),standalone);
 assert.doesNotMatch(meta.content,/maximum-scale|user-scalable/);
 assert.match(meta.content,/viewport-fit=cover/);
 modo.matches=true;alteracao();assert.equal(classes.has('ap1303-instalado'),true);
 modo.matches=false;alteracao();assert.equal(classes.has('ap1303-instalado'),standalone);
 parar();assert.equal(meta.content,original);assert.equal(classes.size,0);assert.equal(removido,true);
});
test('CSS instalado permite rolagem e pinça',()=>{
 assert.ok(readFileSync(new URL('../src/styles/redesign.css',import.meta.url),'utf8').includes('.ap1303-instalado { touch-action:pan-x pan-y pinch-zoom; }'));
});
