import {spawnSync} from 'node:child_process';

// Sem emuladores, rede, autenticação real ou testes de geração Android.
const suites={
  mjs:['design-tokens','ui-primitives','app-shell','gestao-piloto','tarefas-corporate','alimentacao-corporate','compras-corporate','lembretes-corporate','ponto-corporate','financeiro-corporate','relatorios-corporate','entrada-corporate','auth-loading-corporate','adiantamento-folha-hotfix','identificacao-contracheque','datas-exibicao','datas-pdf','pwa-planos'],
  js:['adiantamentos','folha-calculos','localizacao','scanner-qr','pdf-arquivos','ponto-fila','push-worker','push-lifecycle','interacao-instalada','play-billing','cadastro-titular','lembretes-sequencia'],
  cjs:['mobile-webguards','free-login','lembretes','pwa-shell-build']
};
const arquivos=Object.entries(suites).flatMap(([ext,nomes])=>nomes.map(n=>`tests/${n}.test.${ext}`));
const resultado=spawnSync(process.execPath,['--test','--test-concurrency=1',...arquivos],{stdio:'inherit'});
if(resultado.error)throw resultado.error;
process.exit(resultado.status??1);
