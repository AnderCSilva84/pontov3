import test from 'node:test';
import assert from 'node:assert/strict';
import { validarCandidataPlayQa } from '../scripts/android-play-qa-validacao.mjs';
import { validarConfiguracaoRelease } from '../scripts/android-release-validacao.mjs';
import { versaoReleaseValida } from '../scripts/android-release-validacao.mjs';
const release={nomePublico:'Tá no Ponto',applicationId:'br.dev.acstech.ap1303',versionName:'1.0.0',versionCode:98,versionCodeDisponivel:true,firebaseProjectId:'ponto-app-1c55a',suporteUrl:'https://casa.com/suporte',privacidadeUrl:'https://casa.com/privacidade',exclusaoUrl:'https://casa.com/excluir',recuperacaoUrl:'https://casa.com/recuperar',identidadeAprovada:true,privacidadeAprovada:true,assinaturaAprovada:true,backendAndroidValidado:true,acessoRevisaoValidado:true};
const qa={canal:'teste_interno',versionCode:98,comprasTesteAprovadas:true,backendQaValidado:true,grupoQaValidado:true,contaLicenciadaConfirmada:true};
const opcoes={fontePlayQaSha256:'ab'.repeat(32),capacitor:{appId:release.applicationId,android:{allowMixedContent:false}},stamp:{destino:'producao',projectId:release.firebaseProjectId,emuladores:false,canalDistribuicao:'play-qa',fontePlayQaSha256:'ab'.repeat(32)},google:{project_info:{project_id:release.firebaseProjectId},client:[{client_info:{android_client_info:{package_name:release.applicationId}}}]},assinatura:{storeFile:'upload.jks',keyAlias:'upload',certificadoSha256:'ab'.repeat(32)},arquivoExiste:()=>true,env:{AP1303_STORE_PASSWORD:'ficticia',AP1303_KEY_PASSWORD:'ficticia'}};

test('candidata 11 aceita versão 1.1.0 sem dispensar disponibilidade e canal QA',()=>{
 const nova={...release,versionName:'1.1.0',versionCode:11},novaQa={...qa,versionCode:11};
 assert.equal(validarCandidataPlayQa(novaQa,nova,opcoes).length,0);
 assert.ok(validarCandidataPlayQa(novaQa,{...nova,versionCodeDisponivel:false},opcoes).length);
 for(const valor of ['',null,110,'1.1','1.1.0-dev',' 1.1.0'])assert.equal(versaoReleaseValida(valor),false);
 assert.equal(versaoReleaseValida('1.1.0'),true);
});

test('QA exige configuração explícita, licença, grupo e backend, mesmo com release válido',()=>{
  assert.equal(validarCandidataPlayQa(qa,release,opcoes).length,0);
  assert.ok(validarCandidataPlayQa({},release,opcoes).length);
  for(const campo of ['comprasTesteAprovadas','backendQaValidado','grupoQaValidado','contaLicenciadaConfirmada'])assert.ok(validarCandidataPlayQa({...qa,[campo]:false},release,opcoes).length);
  for(const alteracao of [{canal:'producao'},{versionCode:97}])assert.ok(validarCandidataPlayQa({...qa,...alteracao},release,opcoes).length);
});
test('QA recusa assets com fingerprint de fonte antiga ou ausente',()=>{
  assert.ok(validarCandidataPlayQa(qa,release,{...opcoes,fontePlayQaSha256:'cd'.repeat(32)}).some(e=>e.includes('Assets QA antigos')));
  assert.ok(validarCandidataPlayQa(qa,release,{...opcoes,fontePlayQaSha256:undefined}).some(e=>e.includes('fingerprint')));
});
test('assets de QA são recusados no release público; assets públicos não liberam QA',()=>{
  assert.ok(validarConfiguracaoRelease(release,opcoes).some(e=>e.includes('Assets QA')));
  const publico={...opcoes,stamp:{...opcoes.stamp,canalDistribuicao:undefined}};
  assert.equal(validarConfiguracaoRelease(release,publico).length,0);
  assert.ok(validarCandidataPlayQa(qa,release,publico).length);
});
test('QA não aceita dispensa de documentos nem código consumido, emuladores ou assinatura debug',()=>{
  assert.ok(validarCandidataPlayQa(qa,{...release,privacidadeAprovada:false},{...opcoes,somenteArtefato:true}).length);
  assert.ok(validarCandidataPlayQa(qa,{...release,versionCodeDisponivel:false},opcoes).length);
  for(const extra of [{env:{}},{stamp:{...opcoes.stamp,emuladores:true}},{assinatura:{...opcoes.assinatura,keyAlias:'androiddebugkey'}},{capacitor:{...opcoes.capacitor,server:{url:'http://localhost'}}}])assert.ok(validarCandidataPlayQa(qa,release,{...opcoes,...extra}).length);
});
test('QA exige identidade Play exata e não revela credenciais nos erros',()=>{
  assert.ok(validarCandidataPlayQa(qa,{...release,applicationId:'br.dev.acstech.ap1303.dev'},opcoes).length);
  assert.ok(validarCandidataPlayQa(qa,{...release,firebaseProjectId:'demo-ap1303'},opcoes).length);
  assert.doesNotMatch(validarCandidataPlayQa({},release,{...opcoes,env:{}}).join(' '),/ficticia/);
});
