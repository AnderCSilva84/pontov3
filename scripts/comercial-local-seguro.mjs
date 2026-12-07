import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { ambienteComercialSeguro } from './ambiente-comercial-seguro.mjs';
const raiz = fileURLToPath(new URL('../', import.meta.url));
const modo = process.argv[2];
const comandos = {
  'nova-compradora': [fileURLToPath(new URL('./com04-nova-compradora.mjs', import.meta.url))],
  // Preparado; requer autorização para recepção e gates privados correspondentes.
  webhook: ['--env-file=functions/.env.mp.local', '--env-file=functions/.secret.local',
    fileURLToPath(new URL('./mercado-pago-local.cjs', import.meta.url)), 'webhook'],
  identidade: [fileURLToPath(new URL('./mercado-pago-identidade-segura.mjs', import.meta.url))],
  previa: [fileURLToPath(new URL('./com03-preview.mjs', import.meta.url))],
  testes: ['--test', '--test-concurrency=1', 'tests/com03-checkout-emulador.test.cjs',
    'tests/mercado-pago-com02-emulador.test.cjs', 'tests/mercado-pago-emulador.test.cjs', 'tests/play-inicio-emulador.test.cjs'],
};
if (process.argv[2] === 'financeiro' && ['preparar','criar','consultar','processar','cancelar','reconciliar-criacao'].includes(process.argv[3])) {
  comandos.financeiro = [fileURLToPath(new URL('./com04-financeiro.cjs', import.meta.url)), process.argv[3]];
}
let args = comandos[modo];
if (modo === 'emuladores') {
  // Resolve apenas a instalação já existente. Não instala nem usa npx.
  const require = createRequire(import.meta.url);
  let pacote;
  try { pacote = require.resolve('firebase-tools/package.json'); }
  catch {
    const appdata = process.env.APPDATA;
    if (!appdata) throw Error('Instalação local Firebase CLI não encontrada.');
    pacote = path.join(appdata, 'npm', 'node_modules', 'firebase-tools', 'package.json');
  }
  args = [path.join(path.dirname(pacote), 'lib', 'bin', 'firebase.js'), 'emulators:start',
    '--project', 'demo-com01', '--config', 'firebase.comercial-emulator.json', '--only', 'firestore'];
}
if (!args) throw Error('Use emuladores, previa, testes, webhook ou identidade. Recepção externa e identidade exigem autorizações específicas.');
const filho = spawn(process.execPath, args, { cwd: raiz, env: ambienteComercialSeguro(),
  stdio: 'inherit', shell: false, windowsHide: true });
filho.on('error', () => { console.error('Não foi possível iniciar o processo comercial local.'); process.exitCode = 1; });
filho.on('exit', codigo => { process.exitCode = codigo ?? 1; });
