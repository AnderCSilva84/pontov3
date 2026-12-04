import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {execFileSync} from 'node:child_process';import {parse} from '@babel/parser';
test('sessão mantém logout e não altera contrato de pendências',()=>{
 const src=fs.readFileSync('src/pages/Conta.jsx','utf8');assert.ok(!src.includes('Sair preservando pendências'));assert.match(src,/>Sair<\/button>/);assert.ok(src.includes('onClick={()=>logout()}'));
 assert.equal(fs.readFileSync('src/services/auth.js','utf8').replaceAll('\r\n','\n'),execFileSync('git',['show','e8a472b:src/services/auth.js'],{encoding:'utf8'}).replaceAll('\r\n','\n'));
});
test('Play oculta No Bolso sem apagar Financeiro ou implementação PWA',()=>{
 const conta=fs.readFileSync('src/pages/Conta.jsx','utf8'),app=fs.readFileSync('src/App.jsx','utf8');assert.ok(conta.includes('sessao&&!edicaoPlay'));assert.ok(app.includes('VITE_AP1303_EDICAO !== "android-sem-cuidados"'));assert.ok(fs.existsSync('src/pages/NoBolsoConnection.jsx'));assert.ok(fs.existsSync('src/pages/Financeiro.jsx'));
 for(const p of ['src/pages/Conta.jsx','src/App.jsx','src/components/ComprasModulo.jsx','src/components/NotificacoesAndroidLoja.jsx'])parse(fs.readFileSync(p,'utf8'),{sourceType:'module',plugins:['jsx']});
});
test('avisos mantêm controles/permissões e só simplificam aviso de instalação',()=>{
 const p='src/components/NotificacoesAndroidLoja.jsx',s=fs.readFileSync(p,'utf8');assert.ok(!s.includes('Este APK demo ainda'));for(const acao of ['controlePush.ativar(true)','controlePush.suspender(true)','pontePush.configuracoes()','testarNotificacaoPush'])assert.ok(s.includes(acao));
});
