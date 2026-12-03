// Somente leitura. Reaproveita a fixture privada já identificada; não abre gates.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const admin = require('../functions/node_modules/firebase-admin');
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== '--fixture') throw Error('Uso: node scripts/preparar-janela-play.cjs --fixture arquivo-privado.json');
if (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST) throw Error('Não misturar emuladores e janela Play.');
const fixture = JSON.parse(fs.readFileSync(args[1], 'utf8').replace(/^\uFEFF/, ''));
assert.match(fixture.grupoId, /^[\w-]{1,128}$/);
admin.initializeApp({projectId:'ponto-app-1c55a'});
(async () => {
  const db = admin.firestore(), grupoId = fixture.grupoId;
  const grupo = (await db.doc(`grupos/${grupoId}`).get()).data();
  assert.equal(grupo?.ativo, true);
  const uid = grupo.titularUid;
  assert.match(uid, /^[\w-]{1,128}$/);
  const caminhos = ['assinaturasConfiguracao/google_play', `vinculosUsuarios/${uid}`, `grupos/${grupoId}/users/${uid}`,
    `contaSolicitacoes/${uid}`, `assinaturasGrupos/${grupoId}`,
    `assinaturasEventos/inicio_play_${createHash('sha256').update(grupoId).digest('hex')}`];
  const snaps = await db.getAll(...caminhos.map(p => db.doc(p)));
  const [config, vinculo, perfil, exclusao, direito, reserva] = snaps.map(s => s.data());
  assert.equal(vinculo?.ativo, true); assert.equal(vinculo.grupoId, grupoId);
  assert.equal(perfil?.role, 'admin'); assert.notEqual(perfil.ativo, false);
  assert.ok(!exclusao?.etapa); assert.ok(!direito); assert.ok(!(reserva?.ate > Date.now()));
  assert.equal((await admin.auth().getUser(uid)).disabled, false);
  const gates = ['homologacaoAtiva','inicioCompraTesteAtivo','entregaTesteAtiva','direitosHomologados','reconhecimentoTesteAtivo'];
  for (const k of gates) assert.notEqual(config?.[k], true);
  assert.equal(config?.gruposPermitidos?.length || 0, 0);
  for (const k of ['comercialAtivo','inicioCompraComercialAtivo','entregaComercialAtiva','direitosComerciaisHomologados','reconhecimentoComercialAtivo']) assert.notEqual(config?.[k], true);
  const compras = await db.collection('assinaturasCompras').where('grupoId','==',grupoId).limit(1).get();
  assert.ok(compras.empty, 'Há compra vinculada: revisar restauração antes de nova compra.');
  const plano = {somenteLeitura:true, criadoEm:new Date().toISOString(), pacote:'br.dev.acstech.ap1303',versionCode:11,
    grupoId, uid, antes:{config:config || null, assinaturasAtivas:grupo.assinaturasAtivas === true},
    proposta:{gates:Object.fromEntries(gates.map(k=>[k,true])),gruposPermitidos:[grupoId],assinaturasAtivas:true},
    duracaoPropostaMinutos:30, ativado:false,
    condicoes:['titular confirmar planos-base ativos e conta licenciada','autorização específica para abrir janela privada','revalidar somente os documentos de controle ao abrir','fechar gates ao terminar; preservar compra/direito para acompanhar ACK/RTDN e ciclo em janela autorizada']};
  fs.mkdirSync('output/monetizacao',{recursive:true});
  fs.writeFileSync('output/monetizacao/janela-privada.json',JSON.stringify(plano,null,2));
  console.log(JSON.stringify({preparada:true,ativada:false,aab:11,grupoFicticioConferido:true,publicoBloqueado:true,ajusteModoGrupoNecessario:grupo.assinaturasAtivas !== true}));
})().catch(() => { console.error('Preparação interrompida: conferir a fixture e os controles privados, sem alterações remotas.'); process.exitCode=1; }).finally(()=>admin.app().delete());
