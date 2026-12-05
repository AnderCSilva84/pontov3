# AP1303 — missão PWA09: consolidação GitHub

Consolidação iniciada em 04/12/2026 e concluída documentalmente em 05/12/2026, America/Fortaleza. Autorizações do titular: preservar branches/referências, abrir PRs separados e atualizar Issues/Projects. Merges continuam sem autorização. Nenhum novo build, suíte de testes, deploy, cobrança, APK/AAB ou alteração Firebase nesta missão.

## Conferência do lote e preservação

O repositório é público. Antes do push foram inspecionados somente os objetos ainda não presentes nas referências remotas: 1.409 objetos, incluindo 662 blobs de texto. Não foram encontrados tokens GitHub, chaves privadas, credenciais de service account/AWS ou arquivos locais proibidos pelos padrões verificados. Não é certificação exaustiva de ausência de dados sensíveis em todo o histórico já remoto.

Os nove blobs binários novos são fixtures PDF de androidTest (dados fictícios, origem conferida em `scripts/gerar-recibo-qa.cjs`) e recursos da loja revisados. Não foram enviados output, node_modules, ZIPs de publicação, APK/AAB, keystores, configurações locais de release ou credenciais. `android/release-signing.gradle` é código de leitura da configuração externa, sem senhas/keystore incorporados.

Consulta somente leitura confirmou Netlify `ponto1303` sem repo_url/repo_path/provider de Git CD, com o deploy vigente informado preservado. Não há workflow `.github` na referência enviada. O push autorizado foi atômico, sem force, rebase ou exclusão.

| Referência preservada no GitHub | Commit | Significado |
|---|---|---|
| `preservacao/base-comercial-d1783d0` | `d1783d0` | Base cliente comercial compartilhada |
| `preservacao/aab15-fonte-f801e44` | `f801e44` | Fonte exata documentada do AAB15, incluindo `d1783d0` |
| `release/pwa-ds2-2026-12-04` | `4df4693` | Preparação com cliente DS2 homologado `9b1268a`; ambos os SHAs preservados pelo histórico |
| `release/pwa-publicado-1122164` | `1122164` | Primeiro ajuste da foto efetivamente publicado |
| `pwa/ds2-integracao` | `6f2cd87` e commit documental desta missão | Inclui complemento `ae10bd8` ainda não publicado e o encerramento DS2 |
| `android/ds2-refinamentos` | **`8ca4166`** | Android standby exato; ponteiro e worktree não alterados |

As referências de release são branches de snapshot, não novas publicações ou GitHub Releases com binários. O AAB15 comercial e a alteração gerada preexistente de sua worktree foram preservados. `master` permanece `aabad8a` sem merge.

## PRs abertos, todos em rascunho

| PR | Origem → base | Escopo e decisão pendente |
|---|---|---|
| [#31](https://github.com/AnderCSilva84/pontov3/pull/31) | base comercial → master | Base acumulada, 117 commits/1.360 arquivos; inclui contratos backend/regras/fontes nativas e exige revisão própria. Não tratar como PR apenas visual |
| [#32](https://github.com/AnderCSilva84/pontov3/pull/32) | release DS2 → base comercial | Três commits PWA/refinamentos/preparação; cliente homologado, sem os ajustes posteriores da foto |
| [#33](https://github.com/AnderCSilva84/pontov3/pull/33) | PWA integração → release DS2 | Ajustes da foto e documentação de encerramento/consolidação. `1122164` publicado; `ae10bd8` preservado no GitHub, sem deploy/aceite físico |
| [#34](https://github.com/AnderCSilva84/pontov3/pull/34) | Android standby → fonte AAB15 | Refinamentos compartilhados em standby; frontend mobile-release/testes anteriores reaproveitados; nenhuma geração de pacote |

Releitura GraphQL confirmou os quatro PRs OPEN, draft=true, merged=false. A sequência proposta é revisar a base #31, a camada PWA #32 e o complemento #33 separadamente. Retargets/merges futuros devem ser decididos antes de execução, evitando integrar inadvertidamente a foto ainda não publicada. #34 permanece revisão/standby, com autorização física/comercial independente.

## Issues atualizadas e critérios de encerramento

Registros com marcador `ACS-PWA09` foram acrescentados preservando o histórico. Aceites do titular: visual 7/7 e produção 10/10. Deploy DS2 original `6b135cc9cb115be006ff1c0e`, fonte `9b1268a`; vigente conferido `6b1362061de28ca622496e46`, fonte `1122164`. Evidências detalhadas em [missão08](missao08-encerramento.md).

Atualizadas: **#6, #7, #9, #13, #16, #18, #19, #20, #21, #22, #23, #24, #25, #27 e #30**. Na #16 foi usado [comentário consolidado](https://github.com/AnderCSilva84/pontov3/issues/16#issuecomment-7429068992), preservando seu corpo histórico extenso. A #9 tem título ampliado e comentário próprio com critérios PWA.

**Nenhuma nova Issue foi encerrada:** o titular autorizou encerrar somente critérios integralmente comprovados. A leitura dirigida das evidências existentes encontrou as lacunas abaixo; o aceite visual/produção geral não as elimina.

| Issue conferida | Critérios comprovados | Critério que impede fechamento integral |
|---|---|---|
| #20 | Tokens/documentação/aplicação incremental, 23 pares sólidos de contraste, build/lint/testes | Estados acessíveis/foco e contraste computado da cascata completa não integralmente verificados |
| #21 | Primitives e exemplos aplicáveis, SSR/contratos/handlers, layouts dirigidos e foco do Mais | Responsividade/foco de todos os componentes/modais e WebView/tecnologia assistiva não integralmente homologados |
| #23 | Piloto Gestão e refinamentos aprovados; testes/lint/build; expansão após aceite | Ausência de regressão integral de acessibilidade/estado em todas as plataformas não comprovada |
| #24 | Oito módulos e validação visual por etapa; PWA 10/10, contratos e estados dirigidos | Critério completo inclui fluxos físicos Android/QR/comerciais ainda pendentes; não marcar tudo por aceite PWA |

Essas quatro continuam OPEN / Em validação, com checklist atual específico acima do histórico. #18/#19/#22/#25 e #13/#16 permanecem com pendências explícitas. #7 e #30 foram verificadas **CLOSED / Concluído**, sem reabrir ou fechar novamente. Critérios de #6 não ganham novo aceite específico 42h apenas pelo teste geral de Ponto. #12/#15/#29 e demais pendências exclusivamente Android não foram encerradas nem alteradas por consequência.

### Pendências comuns registradas

- Complemento da foto `ae10bd8`: preservado no PR #33, não publicado. O ajuste publicado `1122164` sozinho não resolveu todo o relato do titular.
- Cold start totalmente offline: shell/Auth/IndexedDB/fila preservados; perfil visual retorna após reconectar. Não limpar armazenamento como rotina de atualização.
- Métricas, acessibilidade assistiva e critérios físicos Android/Voltar/teclado/safe areas/notificações/Billing remanescentes continuam abertos; não repetir auditorias/testes aprovados sem delta.
- Ressalva de recontratação Play e autorizações comerciais anteriores permanecem independentes da entrega DS2.

## Projects #3

Quadro existente: [Tá no Ponto — Evolução do app](https://github.com/users/AnderCSilva84/projects/3), ID `PVT_kwHOB6fXHs4BrOnA`.

- #27: **Backlog → Em andamento**, pois a consolidação foi iniciada; permanece aberta até revisão/integração autorizadas.
- PRs #31, #32, #33 e #34: incluídos como seus próprios itens de PR, todos **Em validação**. Não foram criadas Issues/drafts duplicadas.
- #9: permanece **Em andamento**, agora coordenando também o planejamento PWA; não significa implementação/ativação comercial.
- #18–#25, #13/#16 mantidos **Em validação** onde já estavam.
- #7/#30 mantidos **Concluído** e fechados.
- Demais colunas, prioridades, tamanhos e itens não foram alterados. Releitura final confirmou os quatro PRs e os estados acima.

## Monetização PWA: Issue principal reaproveitada

**[#9 — Implementar assinaturas na produção — Android e monetização PWA](https://github.com/AnderCSilva84/pontov3/issues/9)**.

[Checklist PWA registrado](https://github.com/AnderCSilva84/pontov3/issues/9#issuecomment-7429092867): seleção do provedor, recorrência mensal, checkout web, webhooks seguros/idempotentes, benefícios centralizados no Firebase, compatibilidade Google Play, prevenção de duplicidade, renovação/cancelamento/expiração, sandbox e ativação comercial apenas autorizada. Sem Issue nova, implementação ou seleção prematura de provedor.

Preços preservados: **Prata R$14,90/mês, Ouro R$29,90/mês, Diamante R$49,90/mês**, por grupo/BRL. A existência do rótulo mercado_pago no domínio não seleciona provedor nem comprova checkout pronto. Próxima missão comercial deve definir provedor e contratos/estados; não ativar cobrança por consequência desta consolidação.

## Evidências e autorizações restantes

Registros locais ignorados: `output/pwa09/inspecao-lote.json`, `netlify-gitcd.json`, `project-antes.json`, `project-depois.json`, `project-resultados.json` e `issues-verificadas.json`. Contêm somente resultados do lote/gestão; credenciais não foram impressas ou copiadas. Releitura das Issues confirmou os marcadores/estados, e releitura dos comentários confirmou os registros #9/#16.

Ainda requerem autorização específica: merges/retargets, publicação do complemento da foto, empacotamento/homologação/publicação Android e implementação/implantação/ativação da monetização. O push e os PRs desta missão não concedem essas autorizações. Nenhuma dessas operações foi executada.
