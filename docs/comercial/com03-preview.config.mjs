import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';
import { shellFixturePlugin } from '../design-system/shell-preview.config.mjs';
const require = createRequire(import.meta.url);
const { fixture } = require('../../tests/helpers/mercado-pago-com02.cjs');
const { consultarCheckoutWeb, iniciarCheckoutWeb } = require('../../functions/assinaturas-mp-checkout.cjs');
const { consultarAssinatura } = require('../../functions/assinaturas.cjs');
const { processarNotificacao } = require('../../functions/assinaturas-mp-worker.cjs');

export function comercialPreviewPlugin() {
  const amostras = new Map(); let app, db;
  const estados = ['disponivel', 'processando', 'pendente', 'ativo', 'recusado', 'carencia', 'cancelamento_agendado', 'mudanca_agendada', 'falha', 'outro_canal', 'somente_titular', 'android'];
  async function amostra(url) {
    const estado = url.searchParams.get('estado') || 'disponivel', numero = url.searchParams.get('amostra') || '1';
    if (!estados.includes(estado) || !/^\d{1,16}$/.test(numero)) throw Error('Cenário inválido.');
    const chave = `${estado}:${numero}`;
    if (!amostras.has(chave)) amostras.set(chave, (async () => {
      const f = await fixture(db, { criarReserva: false });
      const agora = f.relogio.agora;
      if (['ativo', 'carencia', 'cancelamento_agendado', 'mudanca_agendada', 'recusado', 'outro_canal'].includes(estado)) {
        const direito = { versao: 1, provedor: estado === 'outro_canal' ? 'google_play' : 'mercado_pago', verificado: estado !== 'recusado',
          plano: 'ouro', estado: estado === 'outro_canal' ? 'ativo' : estado, inicioEm: agora - 86400000,
          validoAte: agora + 30 * 86400000, pagoAte: agora + 30 * 86400000, renovacaoAutomatica: estado === 'ativo' };
        if (estado === 'mudanca_agendada') Object.assign(direito, { proximoPlano: 'diamante', trocaEm: direito.pagoAte });
        await db.doc(`assinaturasGrupos/${f.grupoId}`).set(direito);
      }
      if (['processando', 'pendente'].includes(estado)) {
        const { reservaRef } = require('../../functions/assinaturas-reserva.cjs');
        await reservaRef(db, f.grupoId).set({ provedor: 'mercado_pago', estado: estado === 'pendente' ? 'checkout_pendente' : 'resultado_incerto' });
      }
      if (estado === 'somente_titular') await db.doc(`grupos/${f.grupoId}`).update({ titularUid: 'outro_titular_ficticio' });
      f.estadoTela = estado;
      f.op = () => ({ ...f.opcoes(), simulacao: true, emailCompradorTeste: 'comprador@example.invalid', retornoCheckout: 'https://example.invalid/planos?checkout=retorno',
        urlCheckoutSimulado: id => `/__com03/checkout?operacao=${id}&estado=${estado}&amostra=${numero}` });
      return f;
    })());
    return amostras.get(chave);
  }
  return {
    name: 'com03-preview-emulador', enforce: 'pre',
    resolveId(id) {
      if (id.endsWith('/services/assinaturas')) return '\0com03-assinaturas';
      if (id.endsWith('/services/checkoutWeb')) return '\0com03-checkout';
      if (id.endsWith('/services/playBillingPlataforma')) return '\0com03-plataforma';
      if (id.endsWith('/services/playBilling')) return '\0com03-billing';
    },
    load(id) {
      const cliente = `const query=()=>{const p=new URLSearchParams(location.search);return new URLSearchParams({estado:p.get('estado')||'disponivel',amostra:p.get('amostra')||'1'}).toString()};const pedir=async(acao,dados)=>{const r=await fetch('/__com03/api/'+acao+'?'+query(),{method:dados?'POST':'GET',headers:{'Content-Type':'application/json'},...(dados?{body:JSON.stringify(dados)}:{})});if(!r.ok)throw Error('Comunicação simulada indisponível');return r.json()};`;
      if (id === '\0com03-assinaturas') return `${cliente} export const consultarAssinatura=async()=> (await pedir('consulta')).dados;`;
      if (id === '\0com03-checkout') return `${cliente} export const contratacaoWebPermitida=()=>new URLSearchParams(location.search).get('estado')!=='android';export const consultarCheckoutWeb=async()=> (await pedir('consulta')).web; export const iniciarCheckoutWeb=d=>pedir('checkout',d);`;
      if (id === '\0com03-plataforma') return `export const playBillingDisponivel=()=>new URLSearchParams(location.search).get('estado')==='android';`;
      if (id === '\0com03-billing') return `export const abrirSessaoPlayBilling=()=>({consultarProdutos:async()=>({produtos:[]}),encerrar:async()=>{}});`;
    },
    configureServer(server) {
      if (process.env.GCLOUD_PROJECT !== 'demo-com01' || process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8893') throw Error('Prévia exige demo-com01 e Firestore local 8893.');
      const admin = require('../../functions/node_modules/firebase-admin');
      app = admin.initializeApp({ projectId: 'demo-com01' }, `com03-preview-${Date.now()}`); db = app.firestore();
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url, 'http://127.0.0.1:5313');
        if (!url.pathname.startsWith('/__com03/')) return next();
        const json = (codigo, dados) => { res.writeHead(codigo, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(dados)); };
        try {
          const f = await amostra(url), request = { auth: { uid: f.uid }, data: {} };
          if (url.pathname === '/__com03/api/consulta') {
            const dados = await consultarAssinatura(db, request, f.relogio.agora);
            if (f.estadoTela === 'falha') return json(503, { erro: 'falha_simulada' });
            return json(200, { dados, web: await consultarCheckoutWeb(db, request, f.op()) });
          }
          if (req.method === 'POST' && url.pathname === '/__com03/api/checkout') {
            let corpo = ''; for await (const parte of req) { corpo += parte; if (corpo.length > 4096) return json(413, {}); }
            return json(200, await iniciarCheckoutWeb(db, { auth: request.auth, data: JSON.parse(corpo) }, f.op()));
          }
          if (url.pathname === '/__com03/checkout') {
            const id = url.searchParams.get('operacao');
            if (!f.assinaturas.some(s => s.external_reference === id)) return json(404, {});
            const retorno = `/docs/comercial/com03-preview.html?${new URLSearchParams({ estado: url.searchParams.get('estado') || 'disponivel', amostra: url.searchParams.get('amostra') || '1', checkout: 'retorno' })}`;
            if (req.method === 'POST') {
              const { p } = f.fatura();
              await processarNotificacao(db, await f.evento('payment', p.id), f.opcoes());
              res.writeHead(303, { Location: retorno }); return res.end();
            }
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
            return res.end(`<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Checkout simulado</title><body style="font:18px system-ui;max-width:600px;margin:40px auto;padding:24px"><h1>Checkout simulado</h1><p>Nenhum pagamento externo será criado.</p><p><a href="${retorno}">Voltar ao PWA sem confirmar pagamento</a></p><form method="post"><button style="padding:16px">Simular aprovação financeira no servidor</button></form></body></html>`);
          }
          return json(404, {});
        } catch { return json(409, { erro: 'contratacao_bloqueada' }); }
      });
      server.httpServer?.once('close', () => { app?.delete(); });
    },
  };
}
export default defineConfig({ envFile: false, mode: 'comercial-preview', plugins: [comercialPreviewPlugin(), shellFixturePlugin(), react()],
  cacheDir: 'output/.vite-com03', optimizeDeps: { noDiscovery: true, include: ['react', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
  server: { host: '127.0.0.1', port: 5313, strictPort: true },
});
