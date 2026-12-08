# Issue #27 — candidata consolidada

Entrega local concluída em 08/12/2026, Fortaleza. Branch `candidata/issue27-lancamento-202612`, worktree `.worktrees/candidata-issue27`. Commit funcional validado: `e1d815d`; o commit documental posterior constitui a ponta de entrega (consultar `git log -1`). Master permanece `aabad8a5d08a634d0d4a3f82c997cbeb314bf952`. Nenhum push ou merge definitivo.

## Recuperação e preservação

Índices temporários criaram pontos de recuperação sem mover branches originais ou limpar seus deltas:

| Referência de recuperação | Commit | Arquivos locais |
| --- | --- | --- |
| recuperacao/issue27-etapa02-integracao | 0c31c1f | 20 |
| recuperacao/issue27-etapa02-hotfix | 753ce4e | 6 |
| recuperacao/issue27-etapa02-mercadopago | 8b24ede | 15 |
| recuperacao/issue27-etapa02-raiz | 4aa5b73 | 15 |

Os **56 arquivos** mantêm os hashes originais. Cópias e manifesto SHA256 em `output/missao01-etapa02/files/` e `recuperacao.json`, na raiz original; bundle independente `repositorio-recuperacao.bundle`. Os commits de recuperação não incluem credenciais/configurações privadas, dependências, builds ou perfis de navegador. Marketing, caches, ferramentas e configurações privadas continuam nas localizações originais, sem alteração; não foram adicionados à candidata. Configuração de caminhos Gradle da worktree AAB15 preservada no ponto de recuperação, excluída da integração funcional.

A candidata usa junctions para dependências já instaladas, sem reinstalação. Scripts de operação COM04 foram preservados como código, sem executá-los. Não se abriu túnel nem iniciou worker financeiro.

## Conteúdo e commits

A candidata parte de `d875b71` da integração retomada. Confirmação por ancestralidade: contém as pontas dos PRs #31, #32 e #33, `f1205e1`, Android standby `8ca4166` e Mercado Pago `027012b`. PRs originais continuam abertos e em rascunho.

| Commit | Conteúdo |
| --- | --- |
| 5321522 | Seis fontes de comercialização automática implantada e três testes preservados |
| 2dd9b36 | Offline `/inicio`, azul nativo, runtime de emulador e contratos locais de testes |
| e5b98f1 | Merge local Android #34 com resolução comportamental de navegação |
| 93140d5 | Merge local Mercado Pago COM01–COM03 |
| 12cc46d | Deltas preexistentes COM04: scripts, documentação e teste de ambiente seguro |
| ae202fd | Isolamento da reserva experimental MP, mantendo o início Play produtivo |
| 2e4b81c | Hotfix do aviso/plano ativo e pagamento pendente, combinado com checkout web |
| e1d815d | Contratos de testes reconciliados, fixture web e regressão de isolamento/navegação |

Home/Agenda já incorporadas em `f1205e1`, foto em `ae10bd8`/`1122164` e diagnóstico equivalente à fonte AAB15 permanecem preservados. O fonte desta candidata não é apresentado como reprodução bit a bit do PWA publicado.

## Conflitos e compatibilidade

**BottomNav.jsx:** foram examinados os dois trechos conflitantes, não selecionada uma versão inteira. A base Android já tinha menu Mais, fechamento externo/Escape, foco, adaptação por largura, filtros de módulo/perfil/edição, badges e Comprovantes. Home acrescentou Início e os atalhos Início/Ponto/Tarefas/Mais. A resolução mantém esses acréscimos junto aos controles Android; Compras continua acessível em Mais e na navegação expandida. O teste renderiza as duas edições e confirma destinos/permissões e atalhos compactos. CSS compartilhado já equivalente, sem introduzir o hover antigo sobre tokens aprovados.

**Planos:** o hotfix local foi combinado com COM03, preservando carregamento lazy do Billing no Android, contrato de API web, diálogo, idempotência e retorno de checkout. O Android exibe plano ativo e pagamento pendente por estado confirmado; não altera elegibilidade para esconder mensagem. O patch simplificado anterior não foi aplicado em duplicidade. A atualização é local, ainda sem distribuição Android.

**Reserva entre canais:** o merge Mercado Pago trazia uma reserva persistente para o início Play, sem liberação por timeout. Isso mudaria a contratação implantada e poderia bloquear novas tentativas. O endpoint ativo `assinaturas-play-inicio.cjs` foi mantido exatamente na fonte comercial. A implementação experimental preexistente foi preservada em `assinaturas-play-inicio-mp-local.cjs`, com recusa antes de acessar dados fora de emuladores demo/loopback; não é exportada pelo index. Os testes COM01 entre canais usam esse módulo local. Isso preserva a fundação para a futura missão financeira sem promover a reserva experimental ao fluxo comercial.

## Evidências comerciais

As **seis fontes comerciais** na candidata foram confrontadas com `implantacao-preparada.json` da abertura de 07/12/2026 às **20:05:35 Fortaleza**: seis SHA256 correspondentes no checkout entregue. Git pode normalizar LF/CRLF em novos checkouts; a equivalência de conteúdo normalizado também foi conferida. Não houve nova leitura nem escrita produtiva.

Corte de novos grupos: 07/12/2026 19:15:34.124 Fortaleza, epoch `1796681734124`. Elegibilidade, titularidade, esquema e validação financeira preservados; sem migração de grupos antigos, edição de allowlists ou gates.

AAB15 intacto: 10.736.617 bytes, SHA256 `3A8C6F9E1F4B4603523DA95C198365954A21AC65FD90899EB27A21356D8C30BC`. Publicação confirmada anteriormente pelo titular; esta missão não operou a Play. Compra comercial real Prata, entrega e ACK são evidências anteriores reaproveitadas, não nova compra. Recontratação antiga continua ressalva; GET Play independente local em 403; sem homologação real nova de Ouro/Diamante.

PWA/Home/Agenda publicados e seus backups anteriores preservados. Nenhum deploy, configuração externa, dado de cliente, assinatura ou gate alterado. Nenhum APK/AAB gerado.

## Validação final

| Verificação | Resultado |
| --- | --- |
| Suíte final `scripts/test.mjs`, Node22 existente, com `PWA_BUILD_DIR=output/validacao-pwa` | **616 testes: 541 aprovados, 75 ignorados, zero falhas/cancelados** |
| Lint geral ESLint | Aprovado |
| Lint comercial direcionado aos módulos backend pertinentes | Aprovado |
| Build Vite PWA completo | Aprovado |
| Build Vite `mobile-release`, somente frontend Android | Aprovado; guardas de edição incluídas |
| Mercado Pago COM01/COM02/COM03, Firestore isolado `demo-issue27-mp`, API simulada | **30/30 aprovados**, zero ignorados/falhas |
| Hashes fontes comerciais/AAB15 e 56 originais | Conferidos e preservados |
| `git diff --check` | Aprovado |

Logs na raiz `output/missao01-etapa02/`: `suite-fechamento.log/json`, `validacao.json`, `validacao-restante.json`, `integracao-mp-final.log`, builds/lints e `preservacao-conferida.json`. Resumo versionável em `docs/evidencias/issue27-etapa02.json`.

A suíte cobre contratos de autenticação/cadastro, perfis/permissões, Home/Agenda, DS2, fila/ponto/offline, Play, plano ativo e checkout web. Os 75 ignorados não comprovam integração Firebase; a integração Mercado Pago executada está discriminada acima. As 63 verificações comerciais anteriores foram reaproveitadas porque as seis fontes comerciais permanecem idênticas; não se repetiu compra/homologação financeira. Testes de mocks/emuladores não equivalem a operação real de pagamento.

Rodada inicial: 536 aprovados, quatro falhas e 75 ignorados. Três falhas eram contratos/fixtures anteriores ao hotfix/COM03; uma exigia o build PWA ainda ausente. As referências foram reconciliadas com os commits aprovados e a fixture ganhou somente serviços simulados bloqueados. Uma invocação excessivamente ampla do lint comercial aplicou parser inadequado ao index preexistente; lint geral e lint comercial com escopo correto passaram, sem alterar o index. A suíte final limpa acima supera essas tentativas; logs históricos mantidos.

## Issues e Project

Atualização autorizada limitada a #9/#12/#15/#27/#35, preservando requisitos e histórico. Registro de execução remoto em `output/missao01-etapa02/github-atualizado.json`.

- #12: prontidão comercial concluída; cadastro/banco/produtos ativos, QA, infraestrutura e compra Prata/entrega/ACK comprovados. Ciclo completo continua rastreado na #15.
- #9: Android comercial concluído; aberta/Em andamento por monetização PWA e demais ressalvas.
- #15: aberta/Em validação; compra real/entrega/ACK registrados, sem encerrar recontratação/cadeias/trocas/estados não comprovados.
- #27: aberta/Em andamento, candidata pronta para revisão/autorização de merge.
- #35: aberta/Backlog, base identificada e invariantes preservadas; implementação não iniciada.

## Integração definitiva, somente após autorização

Sem bloqueio técnico pendente para a revisão/integração da base local. Homologação física do Android refinado, publicação futura do hotfix, ressalvas de recontratação e monetização PWA permanecem nas frentes correspondentes; esta candidata não certifica lançamento binário.

1. Conferir a ponta desta branch e que master remota continua `aabad8a`; se mudou, revisar apenas o novo delta antes de integrar.
2. Abrir worktree dedicada à master, mantendo checkout raiz e originais sujos intactos: `git worktree add .worktrees/master-integracao-autorizada master`.
3. Após autorização expressa, integrar a candidata pela referência revisada: `git -C .worktrees/master-integracao-autorizada merge --ff-only candidata/issue27-lancamento-202612`. Conferir SHA resultante. Não executar os merges antigos #31–#34 em paralelo sobre a nova base.
4. Publicação das referências/PR consolidado, push da master e reconciliação dos PRs originais pertencem à etapa autorizada seguinte. Fechar #27 somente com integração definitiva comprovada. Manter branches/worktrees de recuperação.
5. Derivar a próxima missão #35 da base consolidada: login tradicional, UID/vínculos/claims, criação Free e elegibilidade automática devem permanecer; login Google não concede assinatura nem confunde identidade de autenticação com conta pagadora Play.
