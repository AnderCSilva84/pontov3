const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const pasta=process.env.PWA_BUILD_DIR||'dist';
test('build PWA: primeira abertura offline inclui App, Firebase e estilo do aplicativo',()=>{
 assert.ok(fs.existsSync(pasta+'/app-shell-manifest.js'),'Execute o build web antes deste teste');
 const self={};vm.runInNewContext(fs.readFileSync(pasta+'/app-shell-manifest.js','utf8'),{self});
 const assets=fs.readdirSync(pasta+'/assets');
 for(const padrao of [/^App-.*\.js$/,/^firebase-.*\.js$/,/^App-.*\.css$/]){
  const nome=assets.find(n=>padrao.test(n));assert.ok(nome,'Dependência de bootstrap ausente do build');
  assert.ok(self.AP1303_SHELL.assets.includes('/assets/'+nome),'Bootstrap não será instalado no cache: '+nome);
 }
 for(const nome of self.AP1303_SHELL.assets)assert.ok(fs.existsSync(pasta+nome),'Manifesto aponta arquivo ausente: '+nome);
});
