import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
test('cores DS2 do grupo têm contraste e nome não ocupa a linha dos controles',()=>{
 const tokens=fs.readFileSync('src/styles/tokens.css','utf8');const cor=k=>tokens.match(new RegExp('--'+k+': (#[0-9a-fA-F]{6})'))[1];
 const luz=hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
 const ratio=(a,b)=>(Math.max(luz(a),luz(b))+.05)/(Math.min(luz(a),luz(b))+.05);
 const dados={home:ratio(cor('ds-text-on-action'),cor('ds-color-primary')),painel:ratio(cor('ds-text-primary'),cor('ds-surface-panel'))};
 assert.ok(dados.home>=4.5);assert.ok(dados.painel>=4.5);
 const home=fs.readFileSync('src/pages/Home.jsx','utf8'),inicio=home.indexOf('<div className="home-brand">');assert.doesNotMatch(home.slice(inicio,home.indexOf('</div>',inicio)),/GrupoAtivoRotulo/);
 const css=fs.readFileSync('src/styles/conta-grupo.css','utf8');assert.match(css,/\.home-greeting>div\{min-width:0;flex:1\}/);assert.match(css,/text-overflow:ellipsis;white-space:nowrap/);
 fs.writeFileSync('../../output/issue35-final/contraste.json',JSON.stringify(dados,null,2));
});
