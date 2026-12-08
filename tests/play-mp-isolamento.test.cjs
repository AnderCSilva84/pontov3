const test = require('node:test');
const assert = require('node:assert/strict');
const { autorizarInicioCompraPlayComercial } = require('../functions/assinaturas-play-inicio-mp-local.cjs');

test('coordenação experimental MP recusa execução fora de emuladores antes de acessar dados', async () => {
  assert.ok(!process.env.FIRESTORE_EMULATOR_HOST, 'executar este teste sem emulador');
  let acessos = 0;
  const db = new Proxy({}, { get() { acessos++; throw Error('acesso indevido'); } });
  await assert.rejects(autorizarInicioCompraPlayComercial(db, { data: {} }), /somente teste local isolado/);
  assert.equal(acessos, 0);
});
