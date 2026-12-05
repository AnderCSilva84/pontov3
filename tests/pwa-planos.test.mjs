import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import react from '@vitejs/plugin-react';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {shellFixturePlugin} from '../docs/design-system/shell-preview.config.mjs';

test('web com contratação liberada no servidor exibe benefícios, sem carregar Billing ou oferecer compra',async()=>{
  let pontes=0;
  const plugin={name:'plano-web-confirmado',enforce:'pre',resolveId(id){
    if(id.endsWith('/services/playBilling'))return '\0billing-proibido';
    if(id.endsWith('/services/playBillingPlataforma'))return '\0plataforma-web';
    if(id.endsWith('/services/assinaturas'))return '\0assinatura';
  },load(id){
    if(id==='\0billing-proibido'){pontes++;throw Error('Billing carregado no navegador');}
    if(id==='\0plataforma-web')return 'export const playBillingDisponivel=()=>false;';
    if(id==='\0assinatura')return 'export const consultarAssinatura=async()=>({});';
  },transform(code,id){
    // SSR não executa efeitos: injeta somente a resposta confirmada da consulta.
    if(id.replaceAll('\\','/').endsWith('/src/pages/Planos.jsx'))return code.replace("useState({ estado: 'carregando' })",`useState({estado:'pronto',dados:{contratacaoDisponivel:true,homologacaoPlayDisponivel:true,restauracaoPlayDisponivel:true,modo:'ativo',assinatura:{plano:'ouro',direitos:{nome:'Ouro confirmado pelo servidor'}}}})`);
  }};
  const s=await createServer({configFile:false,cacheDir:'output/.vite-pwa-planos',plugins:[plugin,shellFixturePlugin(),react()],server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true},appType:'custom'});
  try{
    const {default:Planos}=await s.ssrLoadModule('/src/pages/Planos.jsx');
    const html=renderToStaticMarkup(h(Planos,{user:{uid:'ficticio',grupoId:'fixture'},onNavigate:()=>{}}));
    for(const texto of ['Contratação indisponível no navegador','Ouro confirmado pelo servidor','Prata','Diamante','14,90','29,90','49,90','Seu plano'])assert.ok(html.includes(texto),texto);
    assert.doesNotMatch(html,/Assinar plano|Restaurar compras|Contratação pela Google Play/);
    assert.equal(pontes,0);
  }finally{await s.close();}
});
