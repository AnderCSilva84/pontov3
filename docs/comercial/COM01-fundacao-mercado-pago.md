# COM01 — Fundação comercial Mercado Pago

Data: 05/12/2026, Fortaleza. Entrega exclusivamente local; integração externa não homologada.

## Base e evidências reaproveitadas

Worktree `.worktrees/comercial-pwa-assinaturas`, branch `comercial/pwa-assinaturas`, criada diretamente de `1122164`. A referência local `release/pwa-publicado-1122164` não existia. Esse commit contém catálogo, domínio, cotas, acessos, persistência, autorização/recontratação/entrega/reconciliação Play e política comercial. Não foi necessário importar backend da branch QA ou Android. Não inclui o complemento `ae10bd8`. A correspondência com o deploy foi informada pelo titular; esta missão não auditou o deploy remoto.

Reaproveitados a [Issue #9](https://github.com/AnderCSilva84/pontov3/issues/9), consultada somente para leitura, e os roteiros [51](../mobile/51-inicio-compra-qa-play.md) e [56](../mobile/56-deploy-seletivo-play-qa.md). O roteiro 56 registra publicação seletiva anterior de início Play/consulta, sem comprovar compra autenticada. Preservadas worktrees e alterações anteriores da raiz. PRs 31–34 não foram modificadas.

## Decisões comerciais

Uma assinatura mensal por grupo, compartilhando benefícios via Firebase no PWA e Android. Free R$0; Prata R$14,90; Ouro R$29,90; Diamante R$49,90. Os valores vêm exclusivamente de `functions/assinaturas-planos.json`. Carência de três dias desde o fim efetivamente pago; primeira contratação recusada não recebe carência. Cancelamento encerra renovação e preserva o período pago. Após expiração, domínio resolve Free sem apagar funcionários, pontos, finanças ou históricos.

Upgrade e downgrade só no próximo ciclo. A referência de 4,98% serve para planejamento: tarifa de recorrência e recebimento imediato ainda dependem de confirmação comercial. Nenhuma tarifa definitiva foi codificada.

## Arquitetura e contratos

- `assinaturas-mp-config.cjs`: desabilitado por padrão; somente ambiente teste, vendedor e aplicação fictícios conhecidos, projeto `demo-*`, emulador Functions e Firestore em loopback. Produção é recusada, inclusive com gates Play abertos.
- `assinaturas-mp-adaptador.cjs`: transporte simulado obrigatório, consultas GET e contrato puro de checkout hospedado com `status=pending`, periodicidade mensal e BRL. Sem transporte HTTP real, POST, PUT, credenciais ou criação externa. A futura integração deve consumir `init_point` da resposta validada do provedor; o retorno do navegador nunca é evidência de pagamento.
- `assinaturas-mp.cjs`: reserva a partir de UID autenticado, vínculo/grupo/perfil/titularidade/exclusão revalidados transacionalmente. Aceita somente `plano` e `idempotencia`; preço, grupo e titular não são recebidos do navegador. Gate privado local `assinaturasConfiguracao/mercado_pago.testeLocalAtivo`, ausente/desligado por padrão.
- `assinaturas-mp-webhook.cjs`: valida método, HMAC-SHA256, query `data.id`, request ID, timestamp e tolerância local de cinco minutos; comparação constante. Recusa assinatura ausente/inválida e corpo divergente. Inbox durável em `assinaturasEventos`, resposta contratual 200/201 após persistência. Não há endpoint exportado nem configuração externa.
- `assinaturas-mp-reconciliacao.cjs`: consulta recursos atuais via adaptador simulado, confirma vendedor fictício `/users/me` (ID, MLB e `test_user`), aplicação no contrato, assinatura/fatura/pagamento correlacionados, referência privada, preço, moeda e versão financeira. Só `payment.status=approved` com período privado válido concede benefício. Não persiste cartão/CVV/token, corpo completo ou resposta bruta.
- `assinaturas-mp-dominio.cjs`: projeta o documento versão 1 já usado por `resolverAssinatura`, `assinaturasGrupos/{grupoId}`, cotas/acessos e Rules. Nenhum segundo modelo de benefícios.

`reconciliar(db, {eventoId,cicloId}, opcoesServidor)` exige binding privado de ciclo em `assinaturasEventos/{cicloId}`: `provedor`, `ambiente`, `grupoId`, `uid`, `plano`, `referencia`, `assinaturaId`, `faturaId`, `pagamentoId`, `inicioEm`, `fimEm`. Nesta missão só fixtures criam bindings. O período pago NÃO é inferido de `next_payment_date`, identificador ou autorização. O mapeamento do ciclo real, inclusive datas da fatura e correlação com pagamento, deve ser comprovado em sandbox antes de implementar o produtor desses bindings.

## Estados

| Evidência do provedor/servidor | Projeção interna |
| --- | --- |
| Reserva/checkout iniciado | Reserva privada; nenhum direito |
| Assinatura pending/authorized sem captura aprovada | pendente; Free na primeira contratação |
| Pagamento pending/in_process/authorized | Não estende período pago |
| Pagamento approved, valor/identidade/ciclo confirmados | ativo, verificado=true, vigência paga |
| Renovação aprovada | Novo período pago do mesmo plano; não soma pelo webhook |
| rejected inicial | recusado, sem direito ou carência |
| Falha de renovação após fim pago | carencia até pagoAte + 3 dias |
| Fim da carência | expirado; resolução Free |
| Assinatura cancelled/canceled/paused | cancelamento_agendado até fim pago; sem carência de cancelamento |
| Troca privada programada | mudanca_agendada; plano atual até trocaEm |
| refunded/charged_back ou estorno parcial identificado | revogado; revisão financeira antes de nova contratação |
| Status desconhecido/consulta incerta | Bloqueio preservado; nenhum novo direito |

`pagoAte` separa pagamento de extensão de carência em `validoAte`. A função pura pode calcular o estado em cada reconciliação; um agendador de carência ainda não é exportado. Sem esse agendador, a expiração ocorre pelo relógio do domínio, mas a extensão de carência depende da reconciliação. Esse é um requisito para COM02, antes de ativar o produto.

Não foi comprovada troca programada nativa. A estratégia futura é registrar intenção privada, confirmar encerramento da renovação antiga e preparar a mudança na data paga, com reconciliação e consentimento antes de novo checkout. Nenhuma atualização imediata de preço, pro rata ou cobrança automática foi implementada. O projetor só permite troca com plano/data previamente agendados e início exatamente no ciclo aprovado.

## Duplicidade e concorrência

Reserva comum `assinaturasEventos/reserva_canais_{sha256(grupoId)}`, consumida na mesma transação tanto pelo início Play (teste/comercial) como pela reserva MP. Reserva MP inclui hash da chave por titular, plano e preço servidor. Repetir a mesma chave/plano retorna a mesma reserva; trocar plano com a chave antiga falha.

Documento de assinatura anterior, inclusive expirado, bloqueia web até reconciliação explícita; é deliberadamente conservador. Autorização Play legada também bloqueia web mesmo vencida. A reserva compartilhada NÃO expira automaticamente: timeout não comprova ausência de cobrança. Liberação futura exige confirmação financeira de ambos os canais, sendo `liberada_confirmada` um estado exclusivamente servidor. COM01 não fornece uma operação de liberação nem permite recontratar após pagamento anterior.

O patch de `assinaturas-play-inicio.cjs` é apenas local. Produção continua sem a exclusão mútua nova; web não pode ser ativada antes de um rollout coordenado explicitamente autorizado. Fluxos Play já em curso/restauração e reservas legadas precisam ser reconciliados nesse rollout. A consulta atual pode continuar sinalizando disponibilidade antes da reserva; a autorização servidor é a barreira definitiva. Guardas nativas em `src/utils/playBilling.js` e gates Play existentes foram preservados; não se abre checkout web no Android nesta missão.

Inbox deduplica a entrega assinada, mas entregas diferentes do mesmo recurso podem ser necessárias para atualizações. A reconciliação transacional deduplica evento processado, guarda revisão `date_last_updated` por pagamento e hash da projeção. Versão inferior é obsoleta; mesmo timestamp com conteúdo divergente exige revisão. Dois workers lendo versões distintas não permitem sobrescrita pela versão inferior. Cancelamento com mudança contratual sem nova versão do pagamento pode exigir revisão; não se presume uma ordem global entre recursos. Reembolso antigo é tratado conservadoramente como exceção financeira; análise de direitos por múltiplos ciclos continua pendente.

## Webhooks e fontes oficiais

Consultadas em 05/12/2026:

1. [Referência de criação de assinatura](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/create-preapproval/post): contrato `preapproval`, frequência, moeda, referência e checkout hospedado. Nenhuma criação executada.
2. [Webhooks de Assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/additional-content/your-integrations/notifications/webhooks): tópicos `subscription_preapproval`, `subscription_authorized_payment`, `payment`; `subscription_preapproval_plan` somente com planos associados. Recursos de consulta: `/preapproval/{id}`, `/authorized_payments/{id}`, `/v1/payments/{id}`. Reclamações `topic_claims_integration_wh`; contestações `topic_chargebacks_wh` exigem avaliação de suporte à recorrência (tabela não relaciona este último explicitamente a Assinaturas). HMAC usa `id:<id minúsculo>;request-id:<request-id>;ts:<ts>;`. O corpo não é autenticado integralmente: não concede direitos. Há aviso de indisponibilidade da configuração via painel para Assinaturas e orientação alternativa durante criação; isso diverge das opções observadas pelo titular. Resolver com documentação/suporte e evidência real na COM02. Teste com credenciais de conta produtiva fictícia pode seguir canal de notificações produtivo; o prefixo APP_USR e live_mode não identificam sozinhos ambiente seguro. Nenhum bypass de assinatura foi criado.
3. [Informações adicionais](https://www.mercadopago.com.br/developers/pt/docs/zero-dollar-auth/additional-content/your-integrations/notifications/additional-info): a documentação usa `payments` ao descrever configuração, enquanto o evento recebido é `payment`. Não confundir rótulos com tópicos.
4. [SDK oficial — webhooks](https://github.com/mercadopago/sdk-nodejs/blob/master/docs/webhooks.md): timestamp, consulta do recurso atual, fila e deduplicação. SDK não instalado; HMAC local não foi homologado com notificação real.
5. [Gerenciamento de assinaturas](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/subscription-management): cancelamento/pausa e alterações contratuais; não constitui prova de troca programada no próximo ciclo.

Inbox aceita os seis tópicos listados para preparar o contrato. O worker atual trata apenas assinatura, fatura e pagamento correlacionados; plano, reclamação e chargeback dedicado exigem revisão e não concedem direitos. Uma contestação refletida em `payment.status=charged_back` é tratada. Ainda faltam handlers dedicados de exceções antes da ativação externa.

## Segredos e ação do titular

Nenhum segredo real foi necessário ou lido. Os testes geram material HMAC efêmero ou usam strings explicitamente unitárias, sem criar credenciais fictícias de API. Nenhuma variável VITE, log ou documento inclui token. `functions/.secret.local` e `.secret.*` estão explicitamente ignorados, além de `*.local` existente.

Quando for necessário na COM02, o titular pode executar pessoalmente, em um terminal privado e fora de sessão capturada pelo agente:

```powershell
Set-Location 'C:\Users\ander\projetos\app-ponto-3\.worktrees\comercial-pwa-assinaturas'
powershell.exe -NoProfile -File scripts/configurar-segredos-mp-local.ps1
```

O script solicita `MP_ACCESS_TOKEN_TEST` e `MP_WEBHOOK_SECRET_TEST` com entrada mascarada, confirma ignore, recusa sobrescrita e escreve somente `.secret.local` no formato do emulador Firebase. Não executá-lo através do Codex nem enviar valores ao chat. Caso a política PowerShell o bloqueie, o titular pode usar um editor privado para preencher o mesmo arquivo, sem imprimir seu conteúdo. O script não foi executado nesta missão.

Futuro deploy: Secret Manager com secrets `MP_ACCESS_TOKEN_TEST`, `MP_WEBHOOK_SECRET_TEST`, `MP_ACCESS_TOKEN_PROD`, `MP_WEBHOOK_SECRET_PROD`, vinculados explicitamente aos handlers de seus ambientes via `defineSecret`. Nunca usar `.env` versionado, VITE, argumento de CLI com valor ou imprimir segredos. Produção permanece sem implementação habilitável nesta fundação. Confirmar aplicação/titularidade/vendedor fictício antes da primeira chamada externa; a checagem simulada de `/users/me` não comprova a identidade real.

## Validação e próximos passos

Comandos locais, executados na worktree:

```powershell
node --test tests/mercado-pago.test.cjs tests/assinaturas.test.cjs tests/assinaturas-play.test.cjs tests/assinaturas-play-reconciliacao.test.cjs
firebase.cmd emulators:exec --project demo-com01 --config firebase.comercial-emulator.json --only firestore "node --test --test-concurrency=1 tests/mercado-pago-emulador.test.cjs tests/play-inicio-emulador.test.cjs"
npm.cmd run lint
node node_modules/eslint/bin/eslint.js --config eslint.comercial.config.mjs functions/assinaturas-mp*.cjs functions/assinaturas-reserva.cjs functions/assinaturas-play-inicio.cjs tests/mercado-pago*.cjs
git diff --check
```

Validação final: 34 testes unitários direcionados e 16 testes emulados aprovados, zero falhas/ignorados. Lint geral e lint específico dos CJS aprovados; `git diff --check` aprovado. Parser PowerShell não encontrou erros no script de configuração (sem executá-lo). Ignore de `.secret.local`, `.secret.com01` e `.env.local` confirmado; busca direcionada não encontrou padrões de credenciais reais nos módulos/testes novos. Revisão manual confirmou ausência de transporte externo MP, endpoints exportados ou concessão por retorno do navegador. A proteção após revogação também impede restauração automática por aprovação de outro ciclo.

O emulador executou com projeto `demo-com01`, porta 8893; o teste Play existente cria um segundo namespace `demo-inicio-*`, ocasionando avisos de singleProjectMode, sem uso de produção. A CLI consultou metadados públicos próprios, sem chamada à API Mercado Pago. Logs finais locais ignorados em `output/com01-unitarios.log` e `output/com01-emuladores.log`. Dependências existentes reaproveitadas por junctions locais ignoradas; lockfiles iguais à base local, sem instalação ou alteração. Build frontend não pertinente: não houve edição no cliente, Design System ou assets. Nenhum teste físico repetido. A execução inicial dos testes foi bloqueada por EPERM do Node; as execuções finais autorizadas fora da sandbox passaram. Isso não é falha funcional nem homologação externa.

COM02: transporte autenticado real somente após autorização específica; comprovar identidade/aplicação, checkout hospedado, contrato de ciclo/fatura, assinatura e canal de notificações; concluir liberação de reservas, transição/troca e agendador de carência; handlers de reclamações/contestações e testes reais antes de ativar. Confirmar tarifa/recebimento e substituir senhas/recriar contas fictícias conforme necessário. Logins/configurações ficam com o titular.

Não houve push, merge, alteração remota de Issue/Projects, deploy Firebase/Netlify, escrita Firestore produtiva, configuração de notificações, assinatura externa, pagamento, ativação de gates remotos, APK/AAB ou alteração do Android standby/AAB15. Tais operações continuam dependendo de autorização específica; esta documentação e o commit local não as autorizam.
