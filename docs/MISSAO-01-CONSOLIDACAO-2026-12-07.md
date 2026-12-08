# Missão 01 — retomada da Issue #27

Referência: 07/12/2026, Fortaleza. Janela pretendida: 14–20/12/2026. Relatório local; nenhuma alteração de Issues, PRs ou Projects foi enviada nesta missão.

## Situação e ponto de retomada

Master local e remota conferidas: `aabad8a5d08a634d0d4a3f82c997cbeb314bf952`. Checkout raiz continua `qa/issue-9-play-qa10`/`ae9ca8b`, com documentação, marketing e scripts locais preexistentes. Não trocar esse checkout nem usar adição indiscriminada ao Git.

Retomar a worktree existente `.worktrees/integracao-issue27`, branch `integracao/issue27-comercial-1.1.0`, HEAD `d875b71`. Ela já contém a cadeia PWA, Home/Agenda `f1205e1` e diagnóstico sanitizado; além disso contém alterações **sem commit** posteriores à interrupção. Não recriar integração a partir de QA10 nem substituir seu conteúdo pelos PRs antigos.

| Worktree/branch | HEAD | Situação relevante |
| --- | --- | --- |
| integracao-issue27 | d875b71 | 17 arquivos rastreados modificados; três testes Play novos e ferramentas locais não rastreadas |
| ds2-issue19 | 1773981 | AAB15 preservado; hotfix local em Planos, HomologacaoPlay, playCompraTeste; helper/teste novos; caminho Gradle local separado |
| ds21-home-premium | f1205e1 | Limpa; Home e evolução Agenda preservadas |
| android-ds2-refinamentos | 8ca4166 | Limpa; standby |
| comercial-pwa-assinaturas | 027012b | COM04 parcialmente não versionada: documentação, scripts seguros e teste; preservar separadamente |
| pwa-ds2-integracao | 8c08126 | Limpa |
| hotfix-issue30 | ae659f8 | Limpa; correção publicada documentada |

## PRs e simulações

Todos os PRs #31–#34 continuam abertos e em rascunho, sem merge. O GitHub os apresenta como integráveis nas respectivas bases atuais; isso não valida sua combinação nem o conteúdo local não commitado.

| PR | Base → cabeça | Destino na consolidação |
| --- | --- | --- |
| #31 | master → preservacao/base-comercial-d1783d0 | Base acumulada; primeiro lote |
| #32 | base-comercial-d1783d0 → release/pwa-ds2-2026-12-04 | Camada PWA homologada |
| #33 | release/pwa-ds2-2026-12-04 → pwa/ds2-integracao | Foto e documentação; descrição de publicação ficou histórica |
| #34 | preservacao/aab15-fonte-f801e44 → android/ds2-refinamentos | Standby; não incorporar integralmente sobre o PWA |

Simulações `git merge-tree --write-tree`, sem mover referências ou alterar worktrees:

- master + integração HEAD: sem conflito textual.
- integração HEAD + fonte AAB15 `origin/preservacao/aab15-fonte-f801e44`: sem conflito; árvore resultante idêntica à anterior. O commit de diagnóstico tem SHA diferente, mas não há delta em `functions/` entre essas pontas.
- integração HEAD + Android standby: **conflito em `src/components/BottomNav.jsx`**; `nav.css` mescla automaticamente, o que ainda exige revisão semântica. Preservar Início/Home e navegação aprovada; reaproveitar apenas deltas Android necessários.
- integração HEAD + comercial/pwa-assinaturas: sem conflito textual. Isso **não inclui COM04 não commitada**, nem demonstra compatibilidade financeira.

As simulações consideram commits, não os arquivos locais modificados. Não houve tentativa de merge nas worktrees sujas. Objetos temporários de simulação foram escritos no Git; nenhuma branch mudou.

## Evolução comercial que deve acompanhar a integração

Fonte principal de evidência: `.worktrees/integracao-issue27/output/p0-comercial/resultado-liberacao.json`, `procedimento-final.txt`, manifesto e logs adjacentes. O início do procedimento registra que a liberação já foi executada; instruções antigas de aguardar autorização no mesmo arquivo são históricas.

Comercialização automática ativada em **07/12/2026 20:05:35 Fortaleza**, nove Functions implantadas. Corte de elegibilidade: **07/12/2026 19:15:34.124 Fortaleza**, epoch `1796681734124`. Novos grupos do cadastro normal precisam cumprir identidade, esquema, estado e validações existentes; grupos antigos não foram migrados. Preservar os seis arquivos locais `functions/assinaturas-play-{entrega,inicio,politica,reconciliacao,verificacao}.cjs` e `functions/assinaturas.cjs`, junto dos testes novos de elegibilidade, emulador e diagnóstico.

Evidência existente confirma compra comercial real Prata `teste=false`, entrega, direito ativo e ACK; assinatura e legado preservados. Novo cliente foi validado por chamadas autenticadas do contrato AAB15, sem allowlist manual, com três ofertas e sem compra adicional. Não equivale a percurso físico de um novo cliente. GET Play independente local ficou em 403; não ampliar permissões para repetir essa prova. Ouro/Diamante não têm compra real comprovada; recontratação antiga continua ressalva.

AAB15 publicado conforme confirmação do titular. Artefato preservado em `.worktrees/ds2-issue19/output/Ta-no-Ponto-15-1.1.0-Comercial.aab`, 10.736.617 bytes; SHA256 `3A8C6F9E1F4B4603523DA95C198365954A21AC65FD90899EB27A21356D8C30BC`. Fonte documentada `f801e44`, inclui `d1783d0`. Não houve nova inspeção da Play ou revalidação criptográfica nesta missão.

## Home, PWA e hotfix

Home aprovada já publicada: registro de preservação `docs/design-system/missao01c-preservacao.txt` identifica deploy posterior `6b14bca029b66e2bc6fd3066`, de 05/12 às 22:38:46, com Home, continuação Agenda e projeção completa da foto. Backup externo conferido anteriormente: 86 arquivos; ZIP SHA256 `ca053750a9eb1f501a242f883b0d742136eef89e4da19b3aac908625ee2455b7`. Equivalência integral fonte atual/produção **não foi certificada**. Não tratar o deploy DS2 inicial ou a descrição antiga do PR #33 como estado mais recente.

Home/Agenda estão em `f1205e1`. Na integração também existem ajustes locais de `/inicio` no worker e azul nativo `#082783`; preservar e revisar no lote apropriado. `firebase.pwa-local.json` muda runtime local para Node24; não confundir com configuração de produção. Os oito testes existentes alterados corrigem contratos/expectativas da evolução; não são novas funcionalidades.

Aviso indevido: assinatura ativa bloqueia nova contratação corretamente, mas AAB15 exibe texto “em breve”. Não liberar contratação para esconder o texto. Há patch simples não aplicado em `output/p0-comercial/hotfix-aviso-proximo-aab.patch`, porém a worktree **ds2-issue19 já contém correção mais completa**, com `statusPlanosAndroid.js`, estados de pagamento pendente e testes. Reaproveitar esse lote existente; não aplicar os dois cumulativamente. Alteração de caminhos Gradle fica fora do hotfix. Correção continua local, sem novo AAB ou publicação.

Mercado Pago: preservar COM01–COM03 versionadas e COM04 local. Recepção sintética HMAC por túnel até inbox do emulador foi comprovada; origem Mercado Pago e homologação financeira externa não estão demonstradas. Integração Play automática não autoriza abrir controles Mercado Pago, iniciar worker financeiro ou encerrar essa frente.

## Testes: reutilizados e necessários

Reaproveitados logs P0: regressão backend 48/48 e integração automática 15/15, total 63 referenciado no manifesto de liberação; outro log dirigido registra 17/17, sem somar como cobertura independente. Preservados também aceites DS2 7/7 e 10/10, Home 12 testes, Agenda 17, PWA 145 e Android dirigido 46, dentro dos limites documentados de cada entrega. Não foram repetidos.

Nesta missão: **9/9 testes aprovados**, zero falhas/ignorados, Node22 existente, em ds2-issue19: `tests/planos-hotfix16.test.js` e `tests/play-entrega-client.test.cjs`. Cobrem mensagem, pendência, confirmação dependente do servidor, restauração e troca de conta com mocks; sem compra ou acesso produtivo. Primeira tentativa foi bloqueada por EPERM de leitura no sandbox e Node do host; repetida com o runtime do projeto e concluída. Não foi defeito funcional.

Após transportar os deltas para candidata revisável: comparar hashes comerciais ao manifesto implantado; executar somente testes alterados e os de navegação/Home/Agenda/worker afetados pela resolução; lint dos arquivos afetados e build web/mobile frontend quando houver combinação efetiva. Emuladores comerciais somente se houver alteração de comportamento backend além do lote já validado. Não repetir homologação de compra nem gerar AAB. Homologação física do Android refinado continua futura, fora desta execução.

## Sequência segura para master e Issue #35

1. Preservar em commits/lotes separados os deltas locais da integração (comercial automático, correções de testes, worker/cores), hotfix da ds2-issue19 e COM04, excluindo configurações privadas, outputs, ferramentas e caminhos locais. Revisar diffs antes de adicionar arquivos; não houve commit/push nesta missão.
2. Usar a worktree de integração existente como referência da candidata; manter a cadeia #31 → #32 → #33 e a Home/Agenda já acumulada. Incluir diagnóstico AAB15 equivalente e comercial automático antes de considerar a base apta à master. Os quatro PRs antigos sozinhos são insuficientes.
3. Transportar hotfix local como lote próprio; resolver apenas navegação Android necessária, evitando reaplicar refinamentos compartilhados já presentes. Manter #34 em standby até revisão desse delta.
4. Preservar Mercado Pago separadamente; integrar fundação comprovada por delta, sem promover COM04 a homologada. Rever descrições/bases dos PRs na etapa de publicação das referências, sem merge automático em cadeia.
5. Executar a matriz mínima acima sobre a combinação final e apresentar diff/commits para autorização do merge definitivo. Nenhum merge à master autorizado ou executado aqui.
6. Derivar futuramente #35 da candidata consolidada: preservar Auth tradicional, UID/vínculos/claims, criação Free de grupos e elegibilidade automática; distinguir identidade Firebase da conta pagadora Play. Vinculação Google não pode duplicar grupo nem conceder assinatura. Não implementar login Google nesta missão.

## Issues: parecer de encerramento

| Issue | Parecer com evidências atuais |
| --- | --- |
| #12 | **Pode ser concluída no escopo de prontidão comercial Play**: banco validado, produtos/bases ativos, licença/infraestrutura e compra Prata/entrega/ACK comprovados. Pendências de ciclo completo devem permanecer rastreadas na #15; não afirmar teste real de Ouro/Diamante. Checklist histórico precisa ser reconciliado antes do fechamento. |
| #9 | **Manter aberta**: abertura automática e compra Prata concluídas, mas escopo amplo inclui Mercado Pago e validações ainda não comprovadas. |
| #15 | **Manter aberta**: reconhecimento e entrega comprovados; recontratação antiga, cadeias/trocas e estados completos sem evidência suficiente de fechamento integral. |
| #27 | **Manter aberta**: revisão retomada; deltas locais e integração definitiva ainda pendentes. |
| #35 | **Manter aberta, implementação futura**: requisitos lidos; nenhuma funcionalidade implementada. |

Não há autorização inferida para mensagens públicas ou mudança de estado das Issues; este relatório fornece o parecer solicitado. Nenhuma compra, gate, assinatura, grupo, deploy, AAB, branch ou worktree foi alterado por esta missão, exceto a criação deste relatório local e objetos Git de simulação.
