import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ambienteComercialSeguro } from '../scripts/ambiente-comercial-seguro.mjs';
test('launcher comercial transmite apenas allowlist e projeto demo fixo', () => {
  const origem = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot,
    API_FOOTBALL_KEY: 'sentinela-api', FOOTBALL_DATA_KEY: 'sentinela-api',
    MP_ACCESS_TOKEN_TEST: 'sentinela-mp', GITHUB_TOKEN: 'sentinela-github', NETLIFY_AUTH_TOKEN: 'sentinela-netlify',
    GOOGLE_APPLICATION_CREDENTIALS: 'sentinela-firebase', NODE_OPTIONS: 'sentinela-node',
    DEBUG: 'sentinela-debug', NODE_REPL_TRUSTED_BROWSER_CLIENT_SHA256S: 'sentinela-interno',
    GCLOUD_PROJECT: 'projeto-proibido', FIRESTORE_EMULATOR_HOST: 'host-proibido' };
  const env = ambienteComercialSeguro(origem);
  assert.deepEqual(Object.keys(env).sort(), ['PATH','SystemRoot','GCLOUD_PROJECT','FUNCTIONS_EMULATOR','FIRESTORE_EMULATOR_HOST'].sort());
  assert.equal(env.GCLOUD_PROJECT, 'demo-com01');
  assert.equal(env.FIRESTORE_EMULATOR_HOST, '127.0.0.1:8893');
  const filho = spawnSync(process.execPath, ['-e', 'process.stdout.write(JSON.stringify(Object.keys(process.env).filter(k=>/TOKEN|SECRET|KEY|CREDENTIAL|SHA256|NODE_OPTIONS|DEBUG/.test(k))))'], { env, encoding: 'utf8', windowsHide: true });
  assert.equal(filho.status, 0); assert.deepEqual(JSON.parse(filho.stdout), []);
  assert.equal(ambienteComercialSeguro({ Path: 'caminho-ficticio' }).Path, 'caminho-ficticio');
});
