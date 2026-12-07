const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),{transformSync}=require('esbuild');
function fixture(opcoes={}) {
 let consultas=0,encerradas=0,antes,grupo='grupo_a';const chamadas=[],user={uid:'ana',grupoId:'grupo_a'};
 const ponte={addListener:async()=>({remove:async()=>{}}),configurarSessao:async()=>({}),encerrarSessao:async()=>{encerradas++;},
  consultarCompras:async()=>{consultas++;await antes?.();if(opcoes.erroConsulta)throw opcoes.erroConsulta;return{compras:opcoes.compras||[{token:'ficticio_pendente',pendente:true},{token:'ficticio',pendente:false}]};}};
 const Capacitor={isNativePlatform:()=>true,getPlatform:()=> 'android'},auth={currentUser:{uid:'ana'}};
 const mocks={'@capacitor/core':{Capacitor,registerPlugin:()=>ponte},'./firebase':{auth,functions:{}},'firebase/functions':{httpsCallable:()=>async d=>{
  chamadas.push(d);if(opcoes.erroBackend)throw opcoes.erroBackend;return{data:opcoes.resposta||{direitosConcedidos:true,teste:true}};
 }},'./dadosGrupo':{obterGrupoAtual:()=>grupo},'../utils/playCompraTeste':{criarFluxoCompraTeste:()=>{throw Error('Fluxo de compra não pertence ao teste de restauração');}}};
 const cache=new Map();function carregar(p){if(cache.has(p))return cache.get(p);const module={exports:{}};
  const requireMock=id=>{if(id==='../utils/playBilling')return carregar('src/utils/playBilling.js');if(id==='./playBillingPlataforma')return carregar('src/services/playBillingPlataforma.js');if(Object.hasOwn(mocks,id))return mocks[id];throw Error('Import não autorizado: '+id);};
  const code=transformSync(fs.readFileSync(p,'utf8'),{format:'cjs',loader:'js',target:'node22'}).code;
  vm.runInNewContext(code,{module,exports:module.exports,require:requireMock,crypto:require('node:crypto').webcrypto,TextEncoder},{filename:p});cache.set(p,module.exports);return module.exports;
 }
 const api=carregar('src/services/playBilling.js');return {api,user,chamadas,auth,Capacitor,consultas:()=>consultas,encerradas:()=>encerradas,antes:fn=>{antes=fn;},trocarGrupo:g=>{grupo=g;}};
}
test('restauração só envia tokens existentes não pendentes e encerra sessão sem compra',async()=>{
 const f=fixture(),r=await f.api.restaurarComprasTestePlay(f.user);assert.equal(r.confirmadas,1);assert.equal(r.pendentes,1);
 assert.equal(f.chamadas.length,1);assert.equal(f.chamadas[0].token,'ficticio');assert.deepEqual(Object.keys(f.chamadas[0]),['token']);assert.equal(f.encerradas(),1);
});
test('troca de conta durante consulta e plataforma web não enviam token ao backend',async()=>{
 const f=fixture();f.antes(()=>{f.auth.currentUser={uid:'outra'};});await assert.rejects(f.api.restaurarComprasTestePlay(f.user),/sessão mudou/);assert.equal(f.chamadas.length,0);assert.equal(f.encerradas(),1);
 const web=fixture();web.Capacitor.isNativePlatform=()=>false;await assert.rejects(web.api.restaurarComprasTestePlay(web.user),/Android/);assert.equal(web.consultas(),0);
});
test('restauração recusa troca de grupo e encerra sessão',async()=>{
 const f=fixture();f.antes(()=>f.trocarGrupo('outro'));await assert.rejects(f.api.restaurarComprasTestePlay(f.user),/sessão mudou/);assert.equal(f.chamadas.length,0);assert.equal(f.encerradas(),1);
});
test('restauração não confirma benefício sem prova explícita do backend',async()=>{
 for(const resposta of [{direitosConcedidos:false,teste:true},{direitosConcedidos:true,teste:false}]){const f=fixture({resposta});assert.equal((await f.api.restaurarComprasTestePlay(f.user)).confirmadas,0);assert.equal(f.encerradas(),1);}
});
test('restauração preserva erros de consulta e backend e encerra sessão',async()=>{
 for(const campo of ['erroConsulta','erroBackend']){const erro=Error('falha fictícia'),f=fixture({[campo]:erro});await assert.rejects(f.api.restaurarComprasTestePlay(f.user),e=>e===erro);assert.equal(f.encerradas(),1);if(campo==='erroConsulta')assert.equal(f.chamadas.length,0);}
});
