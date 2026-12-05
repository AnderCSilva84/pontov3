# AP1303 — missão PWA 06: preparada, não publicada

## Aceite e congelamento

Em 04/12/2026, o titular concedeu aceite visual integral da missão PWA05: **7/7 aprovados** (botões, atalhos Gestão, Mais, etiquetas, Compras, Lembretes e Alimentação). Cliente aprovado: `9b1268a9962cc8bf6880110a5e5b38df6a299c40`. Nenhuma alteração em src/public/configuração de build nesta missão. Sem novo refino, refatoração, auditoria visual, push, merge, deploy, operação real ou ativação comercial.

## Evidências técnicas finais

| Verificação | Resultado |
|---|---|
| Atualização `45e840a` → `9b1268a` | Aprovada em Chrome headless, mesma origem/perfil, IndexedDB e SW reais; Auth/Firestore/Functions locais `demo-ap1303` |
| Worker | `controllerchange` observado, novo cache/shell e todos os assets do manifesto presentes |
| Sessão | UID Auth preservado na atualização e no fechamento/reabertura do processo Chrome |
| Armazenamento | Duas operações e respectivos payloads íntegros; banco IndexedDB adicional e localStorage sentinelas preservados; sem limpeza/desregistro |
| Sincronização | Retomada pelo aplicativo em `/ponto` e callable real emulada: 2 recibos, 2 pendências, 0 marcações; replay retorna mesmo resultado; segunda sincronização processa 0 |
| Retorno ao build anterior | Worker voltou ao shell anterior, mantendo sessão e operações locais |
| Financeiro dirigido | 17 testes aprovados, zero falhas/ignorados: adiantamentos, competência, snapshots/histórico, identificação e PDFs reais fictícios |
| Guardas web/Push | 6 testes aprovados, zero falhas/ignorados: sem compra/Billing no navegador mesmo com flag nativa do servidor, worker e Web Push |
| Lint | Aprovado |
| Build produção | Web normal `production`, aprovado em 8,32s, diretório isolado |
| HTTP do pacote | 98 verificações locais aprovadas: 85 arquivos públicos por SHA-256 e 13 rotas com index esperado; fallback local equivalente ao `_redirects`, sem alegar execução na Netlify |

O ensaio prepara uma cópia da fonte anterior em `tmp/pwa06-anterior` via `git archive 45e840a`, sem mudar a worktree hotfix. Ambos os builds de atualização usam `compras-test` para apontar aos emuladores. O servidor troca o diretório servido na **mesma origem** `http://127.0.0.1:5396`, preservando o perfil Chrome. Capturas são inseridas pelo adapter real com rede offline, usando coordenadas fictícias. A sincronização ocorre pelo hook real do aplicativo e endpoint emulado existente. Não se altera Functions.

**Limite explícito:** depois de encerrar/reabrir o Chrome completamente sem rede, shell, UID Auth e IndexedDB foram preservados; o perfil de acesso não apareceu na interface nesse ponto e voltou após reconectar. Portanto não se declara navegação autenticada integral offline após cold start, nem homologação física. Não houve instalação standalone em dispositivo, teste de GPS/câmera real ou entrega FCM real. As capturas offline recebidas aguardam análise; não foram promovidas artificialmente a ponto confirmado.

Artefatos de teste ignorados pelo Git: `output/pwa06/atualizacao-offline.json`, builds anterior-local/ds2-local e `atualizacao-pwa06.log`. Versões do shell local: anterior `74ce999c92b2b4467dab`, DS2 `575a65388d9d6457573d`. O shell do pacote produtivo difere porque usa configuração de produção, sem emuladores.

Os três testes legados de identidade de PDF inicialmente falharam porque o harness removia todos os imports do gerador sem fornecer as dependências adicionadas anteriormente (`dataExibicao`, `competenciaExibicao`, `rubricasAdiantamentosRecibo`). Corrigido somente o harness; os 17 passaram sem mudar o gerador. O bloqueio inicial de rede do ensaio também foi corrigido: o padrão amplo `*googleapis.com*` interceptava a string do destino dentro do URL HTTP local do Auth Emulator. Agora bloqueia somente hosts HTTPS externos. Nenhuma falha desses instrumentos é apresentada como defeito do produto.

## Pacote de produção

- Diretório: `output/pwa06/producao-9b1268a`.
- ZIP: `output/pwa06/PWA-DS2-9b1268a-producao.zip`.
- SHA-256: `9a988b2a0b36d63117358614c90747e50cdc93b4bafc61a2253e1485d20e2448`.
- Tamanho: **3.434.410 bytes**, **87 arquivos**.
- Manifesto completo: `output/pwa06/manifesto-producao.json`, SHA-256 e bytes de cada arquivo; contém commit do cliente, data UTC, projeto, edição, hash do ZIP e rollback.
- Shell produtivo: `576338d12127df673509`.
- Projeto efetivo: **ponto-app-1c55a**, destino produção, emuladores false. Verificado resolvendo o módulo Firebase com SDK substituído por stub que falha se algum connectEmulator for chamado; nenhuma conexão produtiva foi inicializada pelo verificador.
- O resolver compartilhado contém literais de destinos de teste inativos. Sua presença textual no bundle não significa configuração de emuladores ativa. As variáveis efetivas foram verificadas, não removidas por refatoração fora do escopo.
- Cuidados/Lembretes completos presentes; manifest, ícones, worker, páginas públicas e todos os assets do shell conferidos. Sem `mobile-build.json` ou `edicao-build.json` da loja. Web Push preservado, com entrega real fora do escopo.
- `_redirects` incluído no ZIP: `/* /index.html 200`, equivalente ao `netlify.toml` existente. `_headers` existente preservado. Não embalar fonte, configurações privadas, logs, evidências ou Functions.
- ZIP descompactado em memória e cada arquivo reconferido contra o manifesto. Cliente/configuração comparados com `9b1268a`: sem delta.
- Resultado HTTP: `output/pwa06/http-producao-local.json`, reproduzível com `node scripts/pwa06-http.mjs`.

Reprodução local: `node scripts/pwa06-pacote.mjs`. Requer somente as variáveis públicas de produção já aprovadas no arquivo local ignorado. Um novo empacotamento exige conferir novamente seu hash, não presumir igualdade do ZIP.

## Netlify vigente e rollback

Consulta somente leitura nesta missão confirmou projeto `ponto1303`, site ID `cf66ee21-9935-4013-8043-1471c62694e7`, domínio `https://ponto.acstech.dev.br`, deploy vigente `6b11d66af28d559d29dc2698`, ready/current, manual, título `Hotfix-Issue-30-45e840a-identificacao`, publicado em 03/12/2026 às 17:51:57 Fortaleza. Commit/branch nulos por ser upload manual. Nenhuma publicação nova foi executada. Reconfirmar o deploy vigente imediatamente antes de uma publicação futura; não sobrescrever trabalho posterior sem revisão.

Artefato anterior disponível e verificado: `.worktrees/hotfix-issue30/output/issue30/PWA-hotfix-30-45e840a.zip`, **3.382.972 bytes**, SHA-256 `67929cab82ba85805c2f2876b10f61c29cce7b33255fc93de6dd3557260b66fa`. Conteúdo conferido contra `manifesto-complemento.json` (81 arquivos).

Procedimento de rollback **a executar somente com autorização**:

1. Se um deploy falhar antes de publicar, o vigente permanece; não há troca a desfazer.
2. Se a DS2 for publicada e houver regressão, registrar sintomas e novo deploy ID; suspender novas alterações. Usar o ZIP anterior exato para **novo deploy estático corretivo** no mesmo site, sem reconstruir fonte, sem Functions/Rules ou mudanças de dados. Conferir hash antes de enviar. Não usar comandos de restauração automática nesta preparação.
3. Conferir ready/current, index/rotas e hashes públicos contra manifesto anterior. `_headers`/`_redirects` são consumidos pelo Netlify, não devem ser cobrados como arquivos HTTP públicos.
4. No aparelho, reconectar e reabrir/recarregar a mesma origem. O registro usa `updateViaCache:'none'`; o worker importa o manifesto anterior e altera o shell. O ensaio automatizado comprovou esse retorno entre builds locais; a observação no domínio após eventual rollback ainda precisa ocorrer.
5. Não limpar cache/armazenamento do site, IndexedDB, sessão, fila, reinstalar ou desregistrar o worker como atalho. Verificar UID/grupo, IDs e status das operações antes/depois e sincronizar a mesma fila. Preservar chunks de abas antigas até fechar/reabrir normalmente.

## Procedimento objetivo de publicação — não executado

1. Obter autorização expressa para **este ZIP e hash**. Não reconstruir nem gerar Android.
2. Reconfirmar `ponto1303`, domínio e deploy vigente. Verificar SHA-256 do ZIP e guardar o anterior com manifesto. Se houver outro deploy, revisar a diferença antes de continuar.
3. Enviar somente o ZIP estático acima ao mesmo site Netlify pelo fluxo de upload de pacote; arquivos na raiz do ZIP, sem diretório pai. Nenhum push/Git CD, build remoto, Functions, regras ou configuração comercial.
4. Aguardar ready/current e registrar o novo ID/horário. Comparar os arquivos públicos ao manifesto, exceto arquivos de configuração de hosting. Conferir index esperado nas rotas `/ponto`, `/admin`, `/admin/financeiro`, `/lista-compras`, `/tarefas`, `/avisos`, `/lembretes`, `/alimentacao`, `/conta`, `/planos`, `/historico-contabil`, `/cadastro`, `/recuperar-senha` e páginas públicas.
5. Com conta fictícia autorizada, observar worker/cache e recarga/sessão no navegador público sem limpar dados; não executar operações administrativas ou financeiras reais. Aceite local não substitui essa observação pós-publicação.
6. Se houver regressão, aplicar o procedimento corretivo acima mediante autorização. Não ativar cobranças ou misturar a entrega Android.

## Registro preparado para Issues — sem alterações remotas

| Issues existentes | Registro proposto para atualização posterior |
|---|---|
| #18–#24, #13, #16 | DS2 implementado; refinamentos compartilhados PWA `9b1268a`; aceite visual titular PWA05 7/7 em 04/12/2026; pacote pronto, ainda não publicado |
| #19/#25 | Evidência automatizada de atualização SW/IndexedDB/sessão/fila e 35 layouts anteriores; limites de cold start offline e homologação física explicitados; não encerrar critérios não medidos |
| #30 | Hotfix preservado, equivalência e 17 testes financeiros dirigidos aprovados, sem alterar cálculo/gerador ou dados reais; não duplicar issue |
| #7/#16 | Preparação web concluída; publicação e observação no domínio pendentes de autorização/execução |
| #9/#12/#15 e Android | Sem ativação comercial, pacote, publicação ou encerramento de pendências Android; ressalvas anteriores preservadas |

Android em standby intocado: `android/ds2-refinamentos` em `8ca41660314f2781dd7b60ba48577fc18d073e8a`, limpa. Comercial `ds2-issue19` permanece em `1773981`, com sua alteração gerada preexistente. Nenhuma versão, assinatura ou Application ID alterados.

**Estado final:** preparação concluída; publicação não autorizada nesta missão. Aguardar decisão expressa do titular.
