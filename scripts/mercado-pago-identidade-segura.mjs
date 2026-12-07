// Executar somente após autorização específica. Uma única consulta, sem retries.
// O iniciador transmite apenas a allowlist do sistema; segredos são lidos neste filho.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../', import.meta.url));
function campo(arquivo, nome) {
  const linhas = readFileSync(new URL(arquivo, import.meta.url), 'utf8').split(/\r?\n/);
  const candidatas = linhas.filter(l => l.startsWith(nome + '='));
  if (candidatas.length !== 1) throw Error();
  return candidatas[0].slice(nome.length + 1);
}
async function main() {
  for (const arquivo of ['functions/.secret.local', 'functions/.env.mp.local']) {
    const rastreado = spawnSync('git', ['ls-files', '--error-unmatch', '--', arquivo], { cwd: raiz, stdio: 'ignore', windowsHide: true });
    const ignorado = spawnSync('git', ['check-ignore', '--quiet', '--no-index', arquivo], { cwd: raiz, stdio: 'ignore', windowsHide: true });
    if (rastreado.status !== 1 || ignorado.status !== 0) throw Error();
  }
  if (campo('../functions/.env.mp.local', 'MP_VENDEDOR_ID') !== '3845624826'
    || campo('../functions/.env.mp.local', 'MP_APPLICATION_ID') !== '4454308396319280') throw Error();
  // Não habilita nem altera gates persistidos. Este comando só tem GET /users/me.
  for (const nome of ['MP_LOCAL_HABILITADO', 'MP_COMUNICACAO_TESTE', 'MP_CRIACAO_TESTE', 'MP_ALTERACAO_TESTE', 'MP_NOTIFICACOES_TESTE']) {
    if (campo('../functions/.env.mp.local', nome) !== 'false') throw Error();
  }
  const token = campo('../functions/.secret.local', 'MP_ACCESS_TOKEN_TEST');
  if (!/^[A-Za-z0-9_.-]+$/.test(token)) throw Error();
  const r = await fetch('https://api.mercadopago.com/users/me', {
    method: 'GET', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  if (!r.ok) throw Error();
  const partes = []; let tamanho = 0;
  for await (const parte of r.body) {
    tamanho += parte.byteLength; if (tamanho > 65536) throw Error();
    partes.push(Buffer.from(parte));
  }
  const usuario = JSON.parse(Buffer.concat(partes).toString('utf8'));
  if (String(usuario.id) !== '3845624826' || usuario.site_id !== 'MLB' || !usuario.tags?.includes('test_user')) {
    process.stderr.write('Identidade divergente ou conta fictícia não confirmada. Integração bloqueada.\n');
    process.exitCode = 1; return;
  }
  process.stdout.write('Vendedor fictício 3845624826 confirmado (MLB/test_user). Gates permanecem fechados. Application ID configurado: 4454308396319280; /users/me não atesta a aplicação do token.\n');
}
main().catch(() => {
  process.stderr.write('Consulta não concluída ou configuração privada inválida. Integração bloqueada; nenhum detalhe sensível foi registrado.\n');
  process.exitCode = 1;
});
