# COM02 — Backend comercial e preparação sandbox

05/12/2026, America/Fortaleza. Branch `comercial/pwa-assinaturas`, worktree `.worktrees/comercial-pwa-assinaturas`. Continuação direta do commit aprovado `1284353`, cuja base é `1122164`. Nenhuma alteração no PWA publicado, Android standby ou AAB15.

## Entrega local

Reaproveitados catálogo, domínio de benefícios, reservas entre canais, HMAC, Firestore privado e testes COM01. Não se reconstruiu o motor comercial. Benefícios continuam em `assinaturasGrupos/{grupoId}` e são consumidos pelos acessos/cotas existentes.

- Adaptador agora oferece HTTP autenticado real, além do transporte simulado. Host fixo `api.mercadopago.com`, sem redirects ou retries automáticos, timeout e limite de resposta de 1 MiB, erros sanitizados. Nenhuma chamada Mercado Pago foi executada nesta missão.
- Operação durável por grupo/chave guarda a intenção antes do possível envio. Um POST com resposta desconhecida nunca é repetido automaticamente. Histórico da chave sobrevive à liberação; repetir uma chave encerrada não recria assinatura.
- Worker associa evento → referência privada → operação/grupo → assinatura/fatura/pagamento, consulta os recursos e projeta benefícios somente após prova financeira. Gera os bindings de ciclos no servidor, dispensando fixtures manuais de período usadas na COM01.
- Receptor HTTP local, fila durável, lease, deduplicação, retomada e revisão após oito tentativas. Nenhum handler foi exportado no `functions/index.js` de produção.
- Cancelamento confirmado preserva o período pago. Troca programada cancela a renovação antiga, registra plano/data e exige novo checkout consentido a partir do próximo ciclo; não faz PUT de preço imediato nem cria cobrança futura automaticamente.
- Rotinas `atualizarRelogio`/`varrerVigencias` aplicam carência e expiração com relógio controlável, sem inventar pagamento. O comando `processar` também varre as vigências; `relogio` permite varredura sem comunicação externa. Não se criou scheduler remoto.

## Contratos HTTP e fontes oficiais

Documentação consultada em 05/12/2026; autenticação Bearer exclusivamente no servidor.

| Operação | Recurso/método implementado | Referência |
| --- | --- | --- |
| Identidade fictícia | GET `/users/me`, ID, MLB e tag `test_user` | Contrato da COM01 e confirmação administrativa pelo titular |
| Checkout hospedado | POST `/preapproval`, status pending, reason, external_reference, payer_email, back_url, auto_recurring mensal/BRL | [API de criação](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/create-preapproval/post), [pagamento pendente](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/integration-configuration/subscription-no-associated-plan/pending-payments) |
| Consultar contrato | GET `/preapproval/{id}` | [Visão geral](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/overview) |
| Busca pós-timeout | GET `/preapproval/search?payer_id=...&limit=100&offset=...`; correspondência exata da referência no servidor | [SDK oficial — filtros](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/preApproval/search/types.ts) |
| Faturas e tentativas | GET `/authorized_payments/{id}` e `/authorized_payments/search?preapproval_id=...` | [API de fatura](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/get-authorized-payment/get), [filtros oficiais](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/invoice/search/types.ts) |
| Pagamentos associados | GET `/v1/payments/{id}`, a partir da fatura consultada | [Visão geral](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/overview) |
| Atualização/cancelamento | PUT `/preapproval/{id}`; allowlist reason/status, sem cartão ou atualização imediata de preço | [API de atualização](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/update-preapproval/put), [SDK — cancelamento](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/preApproval/search/types.ts) |
| Reclamação | GET `/post-purchase/v1/claims/{id}`, associação ao pagamento e vendedor | [Detalhes](https://www.mercadopago.com.br/developers/pt/reference/claims/get-claim-details/get) |
| Contestação | GET `/v1/chargebacks/{id}`, Bearer e X-Caller-Id do vendedor fictício | [API de contestação](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-api-payments/chargebacks/get-chargeback/get) |

A referência de `/preapproval` não promete `X-Idempotency-Key` como a API Payments. Não foi presumido suporte a esse header nem aplicada política de retry dos pagamentos à criação de assinaturas. O SDK oficial também implementa [POST](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/preApproval/create/index.ts) e [PUT](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/preApproval/update/index.ts) sem estabelecer tal garantia. A idempotência desta entrega é transacional no aplicativo. Busca vazia, filtros imprecisos ou consistência eventual NÃO provam inexistência de criação.

O PUT usa `cancelled`, grafia presente no SDK oficial; leituras toleram `cancelled`/`canceled`. A página de gerenciamento contém a grafia alternativa. Confirmar a resposta real no primeiro ensaio, sem retry cego. `init_point` só é aceito em HTTPS no host brasileiro do Mercado Pago e caminho de assinaturas. Não se manipula cartão/CVV.

## Ciclos e benefícios

Política local: uma fatura autenticada mensal corresponde a um ciclo de serviço que começa em `debit_date` e termina no próximo aniversário mensal, preservando a âncora original, inclusive dia 31 e ano bissexto. Essa é uma política do aplicativo, não uma alegação de que a API retorna uma data de término de serviço. A API descreve `debit_date` como débito programado e `payment` como resultado da tentativa.

A primeira âncora vem da fatura mais antiga do contrato, com paginação completa. Nova tentativa da mesma fatura pode ter outro pagamento: o período privado da fatura é imutável e cada tentativa tem binding próprio. Data deslocada, preço/moeda incorretos, ausência de fatura ou calendário inesperado bloqueiam concessão e exigem reconciliação. O comportamento real de retries e datas ainda precisa de evidência externa.

| Cenário comprovado localmente | Resultado |
| --- | --- |
| Primeira aprovação | Prova de pagamento approved + vendedor/aplicação/comprador/ciclo válidos → plano pago |
| Primeira pendência/recusa/autorização sem captura | Free; sem carência gratuita |
| Renovação aprovada | Próximo ciclo confirmado; não soma meses por repetição de evento |
| Renovação recusada | Carência exatamente desde pagoAte até pagoAte + 3 dias |
| Recuperação na carência, inclusive nova tentativa da fatura | Reativa o ciclo financeiro comprovado |
| Término da carência/expiração | Free pelo domínio; sem apagar dados |
| Cancelamento pago | Preserva até pagoAte; não acrescenta carência de cancelamento |
| Recontratação | Somente após encerramento financeiro confirmado e nova reserva/chave |
| Reembolso/estorno parcial/charged_back | Revogação conservadora; aprovação tardia não restaura automaticamente |
| Upgrade/downgrade | Intenção no próximo ciclo, plano atual preservado e renovação antiga cancelada; novo checkout exige consentimento |
| Falha temporária | Evento durável retenta; sem benefício novo pela falha |
| Resultado desconhecido | Reserva bloqueada/revisão; sem criação compensatória |

As revisões financeiras são comparadas por recurso (pagamento, fatura e contrato). Eventos inferiores não sobrescrevem versões novas; mesma revisão com conteúdo divergente é inconsistente. Consulta/commit revalidam vínculo e titularidade. Reembolso de ciclo anterior ou uma exceção financeira têm tratamento conservador e exigem revisão antes de nova contratação.

## Reserva compartilhada e liberação

Mantida a reserva COM01 em `assinaturasEventos/reserva_canais_{hash(grupo)}`. O início Play não foi alterado nesta missão. Testes cobrem concorrência web/web, Play/web nos dois sentidos, mesma chave e histórico após liberação.

Uma reserva de 15 minutos só pode ser liberada por expiração se **nenhum envio externo tiver sido iniciado**. Falha de validação/identidade anterior ao envio não marca criação. A marca de possível envio é gravada antes do POST; falha depois dela, inclusive resposta inválida ou perda ao persistir, mantém resultado incerto.

Pós-timeout: buscar contratos do comprador fictício e filtrar referência exata. Somente um resultado exato, novamente consultado e validado, vincula o contrato. Zero, múltiplos resultados ou paginação incompleta mantêm bloqueio. Nunca criar outra assinatura para compensar.

Liberação de contrato conhecido exige cancelamento consultado, todas as faturas/pagamentos conciliados, ausência de pendências/estorno/risco, término do período pago e ausência de reserva Play legada. O resumo financeiro documentado no [SDK oficial](https://raw.githubusercontent.com/mercadopago/sdk-nodejs/master/src/clients/preApproval/commonTypes.ts) precisa confirmar zero pendências e concordar com quantidade/valor pagos; o contrato é consultado novamente após a varredura. Resumo ausente ou divergente bloqueia, inclusive diante de uma lista vazia. Operação, reserva e direito são comparados novamente na transação. Preserva-se um registro de encerramento com o direito anterior. Não se libera automaticamente Play, reserva legada, resultado incerto ou exceção financeira. Um sweep não apaga cadastros nem históricos.

## Endpoint e tópicos de notificações

Receptor preparado em `http://127.0.0.1:5319/mercado-pago/teste/webhook`. Somente POST JSON, máximo 16 KiB. Query `data.id` única, HMAC da COM01, timestamp com tolerância de cinco minutos, request ID e corpo coerente. Retorna 201 na primeira persistência, 200 em repetição, 401 na assinatura inválida e 503 se desabilitado ou sem persistência. Logs contêm apenas componente e código fixo.

Ambiente/provedor são definidos pela rota/configuração do servidor e pela identidade consultada. `APP_USR` e `live_mode` não provam ambiente seguro. Nenhum corpo recebido é prova de pagamento. IPN sem assinatura, QR Code e tópicos desconhecidos não recebem bypass.

| Opção do painel | Tópico exato | Uso planejado |
| --- | --- | --- |
| Planos e assinaturas | subscription_preapproval | Criação e mudança contratual |
| Planos e assinaturas | subscription_authorized_payment | Fatura/tentativas recorrentes |
| Planos e assinaturas | subscription_preapproval_plan | Dispensável no fluxo sem planos associados; não selecioná-lo no primeiro ensaio |
| Pagamentos (legacy) | payment | Confirmação financeira, reembolso e status final; necessário |
| Reclamações | topic_claims_integration_wh | Sinal de risco; consultar, associar ao pagamento/grupo e revisar |
| Contestações | topic_chargebacks_wh | Preparado conservadoramente; confirmar suporte à recorrência e formato real antes de selecionar |

Base: [Webhooks](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/webhooks), [tipos e IPN](https://www.mercadopago.com.br/developers/pt/docs/iset/additional-content/your-integrations/notifications), [SDK HMAC](https://github.com/mercadopago/sdk-nodejs/blob/master/docs/webhooks.md). O painel e as páginas oficiais apresentam diferenças sobre configurar Assinaturas via painel ou na criação. Não foi inventado `notification_url` em `/preapproval` sem comprovação do contrato. Confirmar o canal suportado no ensaio autorizado/suporte antes da primeira contratação.

Para Webhooks assinados, HMAC é exigido em todos os tópicos aceitos. O suporte/documentação não comprova que IPN, simulação de painel e credenciais produtivas de usuários fictícios tenham o mesmo comportamento: sem assinatura válida, rejeitar e investigar, não reduzir a validação. Contas fictícias com APP_USR podem precisar do canal de notificações produtivo da aplicação fictícia, embora as operações sejam de teste. Nenhuma configuração foi feita.

Reclamações/contestações não são tratadas como pagamento aprovado. Quando a consulta autentica e correlaciona o pagamento, registram risco e bloqueiam liberação; não revogam só pelo webhook. `charged_back`/`refunded` consultados no pagamento efetivam a revogação. Formatos de caso sem associação inequívoca ficam em revisão. Fechamento de reclamação não limpa o bloqueio automaticamente.

## Gates e segredos

| Controle | Padrão | Finalidade |
| --- | --- | --- |
| MP_LOCAL_HABILITADO | false | Fundação no emulador, projeto demo e loopback |
| MP_COMUNICACAO_TESTE | false | HTTP com vendedor fictício; necessário para qualquer consulta real |
| MP_CRIACAO_TESTE | false | POST de assinatura fictícia, além do controle anterior |
| MP_ALTERACAO_TESTE | false | PUT/cancelamento fictício, além do controle de comunicação |
| MP_NOTIFICACOES_TESTE | false | Recepção/processamento; consulta do worker também exige comunicação |
| webProducao | false, sem implementação habilitável | Contratação web produtiva bloqueada |
| Android | Gates Play existentes | Nenhuma autorização Play abre Mercado Pago |

Produção Firebase/Firestore é recusada pela guarda. Identidades fixas autorizadas: aplicação `4454308396319280`, vendedor `3845624826`, comprador `3845972436`. Credencial da conta comercial verdadeira não deve ser usada. `/users/me` precisa confirmar o vendedor fictício antes de POST/PUT; a aplicação é revalidada em contratos consultados. O titular também deve conferir no painel a aplicação das credenciais antes da primeira chamada: `/users/me` sozinho não atesta o Application ID.

Comandos para execução **pessoal**, em terminal privado, sem captura/valores enviados ao Codex:

```powershell
Set-Location 'C:\Users\ander\projetos\app-ponto-3\.worktrees\comercial-pwa-assinaturas'
powershell.exe -NoProfile -File scripts/configurar-segredos-mp-local.ps1
# Quando a assinatura secreta existir:
powershell.exe -NoProfile -File scripts/configurar-segredos-mp-local.ps1 -AdicionarWebhook
git check-ignore --no-index functions/.secret.local functions/.env.mp.local
```

Entrada mascarada de `MP_ACCESS_TOKEN_TEST`, e de `MP_WEBHOOK_SECRET_TEST` quando disponível. O script não foi executado nesta missão. Gera `.secret.local` e parâmetros não secretos em `.env.mp.local`, ambos ignorados, sem exibir valores. Pode usar `-ComWebhook` no primeiro preenchimento se já possuir ambos. Não muda política PowerShell; se bloqueado, preencher pessoalmente os mesmos arquivos em editor privado.

O arquivo de parâmetros nasce com todos os gates fechados, IDs fictícios e chave de idempotência gerada uma vez. Preencher apenas dados fictícios: `MP_TITULAR_UID=com02_titular_fixture`, `MP_COMPRADOR_EMAIL` da conta de ID `3845972436`, `MP_PLANO=prata` e `MP_RETORNO_URL` HTTPS controlada. Não alterar a chave durante retry/resultado incerto. Secret Manager e handlers de ambientes separados continuam sendo a estratégia futura para hospedagem; nada foi criado ou implantado.

## Infraestrutura para primeiro ensaio externo

Recomendação econômica: emulador Firestore local `demo-com01`, receptor dedicado em loopback e um túnel HTTPS temporário **somente após autorização**. A configuração demo não possui recursos reais nem requer criação de projeto, conforme [Firebase](https://firebase.google.com/docs/emulator-suite/use_hosting). Não carregar exportação, backup, credencial Admin ou dados da produção.

[Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) fornecem hostname temporário, sem conta/domínio e sem garantia de disponibilidade. A opção é [gratuita para testes](https://developers.cloudflare.com/workers/wrangler/commands/tunnel/). Usaria a máquina e internet existentes, sem contratar serviço. O endereço muda ao reiniciar; exige reconfiguração manual no painel. Não usar autenticação interativa por e-mail para Webhook servidor-servidor.

Não foi instalado cliente nem aberto túnel. O comando futuro, sujeito a autorização, seria:

```powershell
cloudflared tunnel --url http://127.0.0.1:5319
```

A URL a cadastrar seria `https://HOST_GERADO.trycloudflare.com/mercado-pago/teste/webhook`; `HOST_GERADO` não é uma URL disponibilizada. O túnel deve expor apenas o receptor, nunca porta 8893, UI/Admin do emulador ou app inteiro. TLS termina no provedor; o HMAC permanece obrigatório no receptor. Para ensaio durável, avaliar projeto Firebase separado, credenciais/IAM próprios e custos de Functions/Secret Manager; isso demandará nova autorização de criação/billing/deploy. Nenhuma estimativa de tarifa recorrente MP foi convertida em contrato.

## Roteiro futuro de primeira comunicação/pagamento fictício

Estas etapas estão preparadas, **não executadas nem autorizadas externamente pela COM02**. Logins, segredos, seleção de eventos e dados administrativos são feitos pelo titular.

1. Confirmar painel da aplicação fictícia, vendedor/comprador e credenciais corretos; substituir senhas fictícias conforme necessário. Preencher os arquivos privados acima. Confirmar tarifa recorrente e recebimento imediato antes de futura ativação comercial.
2. Iniciar somente Firestore local com dados vazios. No arquivo privado habilitar apenas `MP_LOCAL_HABILITADO=true`. Preparar a fixture local pelo comando abaixo; ele recusa sobrescrita. O CLI é ferramenta de operador local, não um endpoint de contratação autenticado público.

```powershell
firebase.cmd emulators:start --project demo-com01 --config firebase.comercial-emulator.json --only firestore
# Outro terminal, na mesma worktree:
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs preparar-fixture
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs reservar
```

3. Após autorização específica de **consulta externa**, habilitar só `MP_COMUNICACAO_TESTE=true` e executar identidade. Saída é apenas confirmação genérica; não imprime token, usuário completo ou resposta bruta.

```powershell
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs identidade
```

4. Após autorização específica do túnel/configuração, iniciar o receptor pelo comando abaixo, disponibilizar HTTPS e confirmar no painel os tópicos subscription_preapproval, subscription_authorized_payment e payment; incluir reclamações quando o formato estiver confirmado. Sem assinatura secreta/gate o receptor responde 503 e não persiste notificações. Investigar a seleção de contestações separadamente. Armazenar a assinatura secreta com `-AdicionarWebhook`; habilitar notificações só após configuração correta e **reiniciar o receptor** para reler os arquivos. Qualquer alteração de gates/segredos exige reinício do processo correspondente. Manter criação/alteração desligadas até as respectivas autorizações.

```powershell
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs webhook
```
5. Após autorização de **uma assinatura fictícia**, habilitar criação de teste e executar checkout com o ID de operação retornado pela reserva. O ID é identificador local não secreto. Não executar outra reserva/chave para contornar resultado incerto.

```powershell
$operacaoCom02 = Read-Host 'ID da operação local retornada pela reserva'
node.exe --env-file=functions/.secret.local --env-file=functions/.env.mp.local scripts/mercado-pago-local.cjs checkout $operacaoCom02
```

6. O titular abre pessoalmente a URL hospedada validada, entra com o comprador fictício e usa exclusivamente os meios de teste oficiais. Não há formulário de cartão no Tá no Ponto. Confirmar valor R$14,90 e ausência de conta real antes de concluir. Retorno do navegador mantém Free até consulta financeira aprovada.
7. Processar a fila com `processar`; comparar contrato/fatura/pagamento reais, IDs/aplicação/comprador, datas e política de ciclo. Registrar somente evidências sanitizadas. Em timeout usar `reconciliar $operacaoCom02`; jamais repetir POST ou criar outra assinatura. Relógio pode ser varrido por `relogio`; não simular datas no dado externo.
8. Após autorização de cancelamento, habilitar alteração de teste e executar `cancelar $operacaoCom02`, que reconcilia por GET e confirma o estado. Executar `liberar $operacaoCom02` somente quando finanças/período estiverem encerrados; benefício fictício pago ainda vigente impede liberação. Não forçar exclusão para liberar.
9. Cancelar todas as assinaturas fictícias realmente criadas, confirmar pelo GET que não renovam, fechar gates, parar túnel/receptor e remover a URL temporária pelo painel quando autorizado. Preservar evidências locais até revisão. Não existe DELETE de assinatura implementado; “limpeza” significa cancelamento confirmado, sem apagar histórico. Reiniciar o emulador sem exportação limpa somente a fixture local, nunca contratos externos.

Preparar checkout PWA público, autenticação do titular na futura rota de contratação e integração Android continuam sendo o passo seguinte, sem usar o CLI como rota pública.

## Testes e restrições

Comandos direcionados, na worktree:

```powershell
node --test tests/mercado-pago.test.cjs tests/mercado-pago-com02.test.cjs tests/mercado-pago-http.test.cjs tests/assinaturas.test.cjs tests/assinaturas-play.test.cjs tests/assinaturas-play-reconciliacao.test.cjs
firebase.cmd emulators:exec --project demo-com01 --config firebase.comercial-emulator.json --only firestore "node --test --test-concurrency=1 tests/mercado-pago-com02-emulador.test.cjs tests/mercado-pago-emulador.test.cjs tests/play-inicio-emulador.test.cjs"
npm.cmd run lint
node node_modules/eslint/bin/eslint.js --config eslint.comercial.config.mjs functions/assinaturas-mp*.cjs functions/assinaturas-reserva.cjs tests/mercado-pago*.cjs tests/helpers/mercado-pago*.cjs scripts/mercado-pago-local.cjs
git diff --check
```

Resultados finais: **41 testes unitários/HTTP e 31 testes emulados aprovados, zero falhas/ignorados**. Incluem regressões comerciais Play e COM01, concorrência, idempotência, eventos fora de ordem, retomada, calendários, primeira compra, renovação, carência, recuperação, cancelamento, recontratação, reembolso/contestação, troca programada e preservação do histórico. Lint geral e direcionado aprovados, inclusive o iniciador local final; sintaxe Node e parser PowerShell aprovados. `git diff --check` aprovado. Ignore de `.secret.local`/`.env.mp.local` confirmado; busca dirigida não encontrou padrões de credenciais reais no conjunto. Conferência Git confirmou cliente, Android, catálogo, início Play e exports produtivos iguais à COM01.

Logs locais ignorados: `output/com02-unitarios.log`, `output/com02-emuladores.log`. Testes executados com Node 20.20 e Java 21 existentes, sem instalar dependências ou modificar lockfiles. Testes usam mocks para qualquer chamada MP e HTTP real apenas em loopback para o receptor. O teste Play reaproveitado usa namespace demo-inicio separado e pode gerar aviso singleProjectMode. A CLI Firebase consulta seus próprios metadados públicos; isso não é chamada Mercado Pago. A sandbox bloqueou inicialmente o Node com EPERM; execuções locais autorizadas fora da sandbox passaram. Build não pertinente, pois não houve alteração do cliente ou assets.

Limitações deliberadas: homologação externa de calendário/assinaturas/tópicos ainda pendente; busca sem resultados não libera criação incerta; exceções exigem revisão; varreduras têm limite de 1.000 direitos/rodada e fila processa até 100 eventos/rodada. O índice da fila fica separado em `firestore.comercial.indexes.json`, usado só na configuração local. Sem deploy ou cron remoto, os comandos locais são acionados pelo operador.

Sem chamadas Mercado Pago, cobranças, criação de assinaturas externas, configuração de Webhooks, túnel, projeto/serviço contratado, deploy, escrita em Firestore produtivo, ativação comercial, push/merge, alteração de Issues/Projects, PWA publicado, APK/AAB ou Android standby. Nenhum segredo real foi solicitado ao chat ou lido pelo agente. O commit é exclusivamente local.

Próximo passo: primeira consulta externa autorizada à identidade fictícia; depois HTTPS/notificações e uma contratação fictícia controlada, com autorizações específicas. Nenhuma homologação sandbox externa está declarada concluída.
