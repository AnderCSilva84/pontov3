const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('metadados do grupo: leitura única, atualização e descarte de eventos de sessão anterior',()=>{
 const saida=[];let ok,erro,paradas=0,ref;
 const c={auth:{currentUser:{uid:'a'}},db:{},doc:(_db,...p)=>p,onSnapshot:(r,s,e)=>{ref=r;ok=s;erro=e;return()=>paradas++;}};
 vm.createContext(c);vm.runInContext(fs.readFileSync('src/services/identidadeGrupo.js','utf8').replace(/^import[^\n]*\n/gm,'').replace('export ',''),c);
 const parar=c.observarIdentidadeGrupo('a','g_a',r=>saida.push(r));assert.deepEqual(Array.from(ref),['grupos','g_a']);
 ok({data:()=>({ativo:true,nome:'Meu grupo',titularUid:'a'})});assert.equal(saida.at(-1).nome,'Meu grupo');assert.equal(saida.at(-1).titular,true);
 ok({data:()=>({ativo:false,nome:'Grupo desativado',titularUid:'a'})});assert.equal(saida.at(-1).nome,null);assert.equal(saida.at(-1).titular,false);
 c.auth.currentUser={uid:'b'};ok({data:()=>({ativo:true,nome:'Anterior'})});erro();assert.equal(saida.length,2);
 c.auth.currentUser={uid:'a'};erro();assert.equal(saida.at(-1).nome,null);parar();ok({data:()=>({ativo:true,nome:'Tardio'})});assert.equal(saida.length,3);assert.equal(paradas,1);
});
