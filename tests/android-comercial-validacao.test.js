import test from 'node:test';
import assert from 'node:assert/strict';
import {validarConfiguracaoRelease} from '../scripts/android-release-validacao.mjs';
test('Billing comercial exige aceite específico, homologação e código novo sem dispensa QA/local',()=>{
  const base={versionCode:12,maiorVersionCodePlay:11,assinaturasComerciaisAprovadas:true,homologacaoPlayCompraAprovada:true,backendComprasReaisValidado:true,planosBaseAtivosConferidos:true};
  const erros=(c,o={})=>validarConfiguracaoRelease(c,{billingComercial:true,...o}).filter(x=>/Billing comercial|versionCode Play/.test(x));
  assert.deepEqual(erros(base),[]);
  for(const campo of ['assinaturasComerciaisAprovadas','homologacaoPlayCompraAprovada','backendComprasReaisValidado','planosBaseAtivosConferidos'])assert.ok(erros({...base,[campo]:false}).some(x=>x.includes(campo)));
  assert.ok(erros({...base,versionCode:11}).length);
  assert.ok(erros(base,{somenteArtefato:true}).length);assert.ok(erros(base,{canalPlayQa:true}).length);
});
