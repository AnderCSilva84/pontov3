# AP1303 — candidata PWA DS2 / missão 02

04/12/2026. Worktree `.worktrees/pwa-ds2-integracao`, branch `pwa/ds2-integracao`, criada diretamente em `d1783d0`. Nenhuma outra worktree alterada. Sem push, merge, deploy, mudança de Functions/Rules ou geração Android.

## Entrega e preservação

O cliente DS2 já está nesta referência: tokens, primitives, Gestão, navegação, Tarefas, Alimentação, Compras, Ponto, Financeiro, Relatórios, Lembretes e telas de entrada. O build web usa edição `completa`, sem aliases de `mobile-release`, mantendo Cuidados, Web Push e integração No Bolso.

Antes de qualquer reaplicação, foi confirmado diff vazio contra `hotfix/issue-30-adiantamento-folha` nos arquivos `EmpregadorCadastro.jsx`, `adiantamentosFolha.js` e `identificacaoContracheque.js`. Nenhum hotfix reaplicado. O teste AST do Financeiro compara os contratos de funções/handlers/cálculos com a fonte publicada `45e840a`; testes de domínio e PDF exercitam R$200, duplicação, competência, folhas finalizadas e reemissão sem alteração do histórico.

Também estão idênticos à branch publicada `pontoFila.js`, `pontoSincronizacao.js`, `appShell.js` e `firebase-messaging-sw.js`. Nome/versão IndexedDB `ap1303-ponto-v1`/1 preservados. Não se limpa armazenamento nem se desregistra worker. Correção de zoom/pinça e manifesto de bootstrap da referência DS2 preservados.

Configuração produtiva de Firebase, Netlify, regras e Functions permanece sem delta em relação à referência. Somente variáveis públicas `VITE_FIREBASE_*` existentes foram copiadas para `.env.production.local` ignorado pelo Git; nenhum segredo ou arquivo Android foi copiado. Dependências existentes foram reutilizadas. `functions/node_modules` é uma junction local ignorada para as dependências já instaladas, sem instalação ou alteração dos pacotes originais.

## Ajustes específicos da web

- `Planos.jsx`: consulta de plataforma independente; imports de Billing e painel de contratação carregados somente pelo caminho Android. Mensagem web explícita de contratação indisponível, mesmo se o servidor devolver disponibilidade nativa. Catálogo Prata/Ouro/Diamante, preços e consulta de direitos confirmados pelo servidor preservados.
- `playBillingPlataforma.js`: consulta de plataforma sem registrar a ponte; `playBilling.js` mantém o export compatível.
- Testes históricos alinhados aos contratos aprovados: complementos financeiros da #30 e datas já presentes no Android 15. A mudança intencional do efeito nativo de Planos é separada da preservação dos demais handlers/consulta de assinatura.
- Scripts de testes, build/preview seguro e fixture local; configuração de emuladores separada da configuração de produção.

## Evidências executadas

| Verificação | Resultado |
|---|---|
| `npm run lint` | Aprovado; log `lint-pwa02-final.log` |
| `npm run build` | Aprovado, 8,79 s; saída `dist`, log `build-pwa02.log` |
| Build `compras-test`, sem aliases Android | Aprovado, 8,71 s; saída `output/pwa-homologacao`, log `build-pwa02-local.log` |
| `npm run test:pwa` | 145 aprovados, zero falhas e zero ignorados; log `testes-pwa02-final.log` |
| HTTP local | 25 verificações aprovadas de hash do shell/worker/manifesto e index de oito rotas; `output/pwa02/http-local.json` |
| Emuladores | Auth 9098, Firestore 8877, Functions 5007; projeto `demo-ap1303`; hub 4412 |
| Fixture local | Duas contas, grupo, funcionário, tarefa, cuidado, empregador e adiantamento fictício de R$200 preparados; sem login automatizado |

A suíte inclui tokens/primitives, shell/perfis, módulos DS2, renderização SSR de entrada, contratos financeiros, PDFs fictícios, Cuidados/Lembretes, GPS/QR/PDF web, guardas nativas, pinça, Web Push e recuperação/isolamento/idempotência da fila com IndexedDB simulado. O teste do build passou contra `dist` real, sem o antigo skip condicionado a um pacote Free9 ausente.

Não foram executados login autenticado no navegador, teste físico de câmera/GPS, instalação, entrega real de Web Push ou ciclo real de atualização entre versões instaladas. A ponte de automação de navegador estava indisponível; não se afirma aceite visual por HTTP ou SSR. O checklist abaixo concentra esses aceites em uma rodada manual.

## Abrir a candidata

**URL:** http://127.0.0.1:5312/

Essa URL serve o build conectado somente aos emuladores locais. `dist` produtivo não é servido. Abrir no mesmo computador; não trocar por IP de rede, pois o build aponta para loopback.

| Perfil fictício local | Email | Senha exclusiva dos emuladores |
|---|---|---|
| Administrador | `pwa02-admin@example.test` | `Pwa02-Ficticio-2026!` |
| Funcionário | `pwa02-funcionario@example.test` | `Pwa02-Ficticio-2026!` |

São contas descartáveis locais, sem vínculo com contas reais. Nenhuma compra, benefício pago ou cobrança foi ativado. A fixture usa o modo legado sem assinaturas; a resposta de benefícios pagos é coberta por teste fictício de renderização, sem concessão manual de direitos.

Se os processos forem encerrados, no diretório desta worktree:

1. `npm run pwa:emuladores` em um terminal.
2. Em outro terminal PowerShell, executar:

```powershell
$env:GCLOUD_PROJECT='demo-ap1303'
$env:FIRESTORE_EMULATOR_HOST='127.0.0.1:8877'
$env:FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:9098'
node scripts/pwa-homologacao-seed.cjs
npm run pwa:build:local
npm run pwa:preview
```

O seed recusa outro projeto/host e preserva documentos já existentes da fixture. Os dados ficam em memória nos emuladores desta rodada; reiniciar sem export/import repõe a fixture inicial. Não há envio de email real no Auth Emulator; eventual link de recuperação deve ser obtido no log local, sem usar email pessoal.

## Checklist único de homologação manual

Registrar aprovado/reprovado e uma observação por item. Tudo abaixo permanece pendente de execução manual, mesmo quando há cobertura automatizada parcial.

| Item | Procedimento e resultado esperado |
|---|---|
| Entrada | Entrar com os dois perfis locais; conferir erro de senha fictícia, carregamento e logout. Abrir cadastro e recuperação; usar somente emails `example.test`. Cadastro deve criar grupo apenas no emulador; recuperação não envia email real. |
| Shell/DS2 | Conferir Gestão, Ponto, Tarefas, Alimentação, Compras, Financeiro, Relatórios e Planos. Cabeçalhos, cards, indicadores, navegação e estados devem seguir o DS2, respeitando permissões do funcionário. |
| Responsividade | Conferir 360/412 px e desktop ≥1024 px, foco/teclado, scroll, ausência de sobreposição e zoom 200%. Em instalação local compatível, conferir pinça sem bloqueio. |
| Folha/#30 | No grupo fictício, selecionar Pessoa Fictícia e a competência corrente: o adiantamento de R$200 deve aparecer uma única vez como automático. Não repetir no campo manual. Conferir PDF novo, identificação do empregador e reemissão explícita; valores e histórico original devem permanecer. Não pagar folha para verificar apresentação. |
| Lembretes/Cuidados | Conferir pessoa/cuidado fictícios, criação/edição/conclusão e lembrete comum. Cuidados e navegação completos devem continuar presentes. |
| Planos | Conferir Prata R$14,90, Ouro R$29,90 e Diamante R$49,90, sem CTA de compra/restauração web. Consulta deve terminar ou oferecer tentativa em caso de erro; não inicializar Billing. |
| Recursos web | Conferir permissão negada/aceita de GPS e câmera quando decidido pelo titular, leitura de QR fictício e abertura/download de PDF. Chamadas nativas não devem ser exigidas pelo navegador. Importações remotas fiscais e integrações externas não são homologadas pelo projeto demo. |
| Worker/offline | Aguardar instalação do worker e navegar pelas telas antes de desligar a rede. Conferir abertura do shell, captura offline elegível e estados. Reabrir a mesma origem/conta/grupo e verificar que a operação persiste; reconectar e conferir resultado, sem duplicação. |
| Atualização | Manter a fila pendente durante uma atualização controlada de build na mesma origem, depois conferir identidade/quantidade/status das operações. Esse ciclo entre versões ainda não foi executado e exige dois artefatos locais distintos. Nunca limpar dados para atualizar. |
| Web Push | Conferir presença do fluxo e guardas na web. Entrega FCM real não é fornecida por esses emuladores; deixar como pendência específica de ambiente seguro com FCM, sem usar dados reais ou alegar entrega neste localhost. |

Após o aceite, a próxima missão poderá preparar o pacote estático de publicação e conferir o delta final/rollback. Nenhuma publicação está incluída nesta entrega.
