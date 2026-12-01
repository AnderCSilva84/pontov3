# Baseline DS 2.0 — Issue #19 — 01/12/2026

Execução documental autorizada pelo titular em 01/12. Issues #18 e #19 consultadas diretamente no GitHub. Nenhuma execução da #20. Este relatório não substitui homologação funcional nem aprova uma direção visual.

## Base e isolamento

- Branch: `ds2/issue-19-baseline`; worktree: `.worktrees/ds2-issue19`.
- Base: `ae9ca8bdce7ca41947c8dcbd7dd835bc5d83b384`, ponta local de `feat/rebrand-ta-no-ponto` e da QA10, incluindo evolução Free9. `master` (`aabad8a`) e `feat/ponto-operacoes-offline` (`06531c9`) são anteriores.
- Não houve fetch/push: “mais recente” refere-se às referências locais inspecionadas. Não certifica ausência de commits remotos adicionais.
- Preservados checkout `qa/issue-9-play-qa10`, seus dois arquivos rastreados modificados, documentos/scripts não rastreados e configurações ignoradas. Não houve stash, reset, cherry-pick ou troca da branch original.
- Histórico contém infraestrutura QA isolada já ancestral da Free9; não foi removida nem incorporada configuração local QA10. A worktree não recebeu `.env*` locais, `release.local.json`, `play-qa.local.json`, credenciais ou assets gerados QA. Build web explícito para emuladores; não executar release Android a partir deste relatório.
- A informação atual do titular (QA10 disponível internamente) prevalece sobre o roteiro local84, anterior, que ainda descreve AAB bloqueado. Nenhuma nova consulta à Play foi necessária.

## Evidências reaproveitadas

1. Diagnóstico estático de 16/11 preservado na #18: 22 páginas, 71 componentes principais, 27 CSS, 206 `!important`; não apresentava Lighthouse/runtime. Documentos `docs/mobile/32-auditoria-projects-16-11.md` e `61-auditoria-final-projects.md` preservam contexto e limites dos aceites.
2. Onze PNGs Android em `capturas-ui/2026-11-16_21-03-27-156/`, mais README e relatório técnico: SM-A057M, Android15/API35, 1080×2400, pacote dev, captura ADB aprovada individualmente. Índice de bytes/SHA256: `capturas-referencia-16-11.json`. Imagens permanecem privadas e locais; não foram reenviadas. Não certificam Free9 atual, responsividade CSS em pixels ou métricas de performance; dados não foram revalidados para compartilhamento.
3. Capturas e roteiros existentes das #13/#16: `docs/mobile/capturas/16/` com PWA360/1366, estados inválidos, modais, foco, carregando/offline e Android; `output/visual16.{html,jsx,config.mjs}`, mocks e capturas `output/qa16-*` preservados. São evidência histórica, não nova execução. A fixture antiga não usa exatamente a cascata atual (por exemplo, não importa acabamento.css), portanto não foi adotada como medição atual.

## Baseline estática e build medidos

| Medida | Resultado atual | Limite |
| --- | ---: | --- |
| Arquivos JSX de páginas | 22 | Não equivale a rotas |
| JSX diretamente em components | 72 | Antes 71; não equivale a exports |
| Folhas src/styles | 27 | Confirmado diagnóstico anterior |
| CSS fonte | 156.847 bytes | Soma dos arquivos em disco |
| `!important` | 206 | Contagem lexical |
| JS emitido | 2.751.524 bytes | Todos os chunks, worker e manifesto shell; não carga inicial |
| CSS emitido | 139.340 bytes | Todos os 13 arquivos CSS |
| Arquivos JS/CSS emitidos | 63 | Inventário completo no JSON |
| Chunk PDF | 418.292 bytes / gzip 136.499 | Gzip local por arquivo |
| Chunk Firebase | 356.081 bytes / gzip 109.721 | Não mede tráfego nem execução |

Build aprovado: 758 módulos transformados; 8,82s observados nesta execução, sem repetição/controle térmico, portanto não é benchmark de tempo de build. Aviso existente: `pushNativo.js` tem imports estáticos e dinâmicos, impedindo separação desse módulo por import dinâmico. Não foi alterado.

Configuração: Windows, Node22.22.0 existente em `node_modules/node/bin/node.exe`, Vite7.3.7 instalado, React conforme lock existente; zero instalações. SHA256 de package-lock.json: `C4685F58237A9E94E672550CA22B8F899AE2556E721C90D603A8D644901D6250`.

Reprodução, a partir da worktree (PowerShell):

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/ds2-build --manifest
& ../../node_modules/node/bin/node.exe docs/design-system/medir-baseline.mjs
```

O modo compras-test compila destino demo/emuladores; não iniciou aplicação, emuladores ou clientes Firebase. Para comparar, usar mesmo commit/lock/runtime/modo, sem copiar configurações QA. Mudança de edição, ambiente ou dependências invalida comparação direta dos hashes/tamanhos. Hashes individuais, gzip, media queries e seletores estão no JSON; grafo de chunks/CSS em `build-manifest.json`.

## Cascata e componentes

`inventario-css.md` lista as 27 folhas, bytes, !important, imports em ordem textual por arquivo, seletores globais, media queries e seletores repetidos entre folhas. É análise lexical, não parser/cascata computada; duplicação indica ponto de investigação, não bug comprovado.

Bootstrap: main.jsx importa index → redesign → forms → refino → acabamento e depois importa App dinamicamente. App importa App.css; módulos transitivos e páginas lazy também carregam CSS. Não existe uma ordem global fixa independente da navegação. `:root`, body, controles, `.btn`, `.card` e cabeçalhos podem sofrer sobreposição; tokens de redesign e acabamento e CSS de módulos merecem comparação computada antes de consolidação. Nenhuma refatoração realizada.

Primitives atuais em `components/ui/index.jsx`: Icon, BrandMark, AccountButton, SessionIdentity, PageHeader, Badge, Segmented, Steps, EmptyState, FinancialSummary e ConnectionStatus. Compartilhados adicionais: BottomNav, AvatarPerfil, FeedbackAcao, SenhaInput, PdfAcoes e RotaCarregamento. Button/Field/Card ainda dependem também de classes globais e marcação dos consumidores; não foram criados novos componentes.

## Catálogo de telas/estados e cobertura

| Família | Fonte/captura reaproveitada | Estados documentados historicamente | Situação atual |
| --- | --- | --- | --- |
| Abertura/login/recuperação/conta/cadastro | capturas/16/pwa-login*, pwa-recuperar*, pwa-conta*, pwa-cadastro* | Inicial, inválido, foco, formulário | Sem novo login/envio |
| Ponto e navegação | PNGs01–03; capturas/16/pwa-ponto*, apk-ponto* | Terminal, revisão, carregando/offline | Aceites Free9 preservados; sem ensaio físico |
| Gestão/funcionários/cadastros | PNGs04–06; capturas/16/pwa-gestao*, pwa-usuarios*, pwa-local* | Lista, recolhido, formulário/modal | Referência histórica |
| Relatórios/financeiro/planos/PDF | PNGs07–08; output/qa16-historico*, qa16-planos-desktop.png, qa16-pdf* | Histórico, expandido, prévia | Sem fechamento/pagamento |
| Compras/QR | PNG09; capturas/16/pwa-compras*, pwa-produto*, pwa-categoria* | Lista, modal, validação | Sem importação real |
| Tarefas | PNG10; capturas/16/pwa-tarefas* | Lista/estado capturado | Vazio/erro/sucesso atuais não medidos |
| Alimentação/lembretes/avisos | PNG11; capturas/alimentacao-linhas, capturas/16/pwa-lembretes*, pwa-lembrete*, pwa-receita* | Formulário, aviso, lista | Edição PWA difere da loja |

Não há cobertura atual completa de vazio, loading, sucesso, erro, offline, desabilitado e acesso restrito para cada família/perfil. Uma imagem não comprova todos os estados. Não houve criação de dados, contas, preenchimento de formulários ou login nesta rodada.

## Responsividade e métricas não realizadas

| Item pedido | Evidência disponível | Resultado desta rodada |
| --- | --- | --- |
| 320px | Capturas históricas qa16 e associações | Nova medição pendente |
| 390px | Históricas qa16 e módulos | Nova medição pendente |
| 768px | Breakpoints inventariados | Runtime pendente |
| 1024px | Mudança da navegação prevista no CSS | Runtime pendente |
| 1440px | Histórico desktop próximo (1366), não equivalente | Runtime pendente |
| Zoom200% | Histórico de foco/zoom; bloqueio instalado no código | Medição atual pendente |
| LCP/CLS | Sem coleta atual | Não medidos |
| INP | Exige interações representativas; sem amostra | Não medido; não substituir por TBT |
| React Profiler | Sem gravação de commits/renderização | Não realizado |
| Android WebView | Dispositivo/versionamento atual não consultados | Não realizado; titular executa físico |

Os breakpoints são observações do código. Não comprovam ausência de overflow, contraste adequado, foco visível ou bom desempenho. Não foram produzidas pontuações Lighthouse ou estimativas de Core Web Vitals.

Para comparação runtime futura, registrar navegador/WebView/versão, SO/dispositivo, DPR, viewport, zoom real200%, perfil e fixture sintética fixa, edição, cache/SW, throttling e commit. Medir largura do documento e containers com rolagem própria, capturar cada viewport e guardar traces. Usar serviços locais fictícios, mesma sequência, três execuções comparáveis para LCP/CLS e interações para INP; não generalizar medições de fixture para produção. Nenhuma instrução aqui autoriza automatizar login/formulários/teste físico reservados ao titular.

## Aceite e limites

- Atendido: baseline estática CSS/componentes/imports e build/chunks reproduzível; distinção entre observação e medição; referências existentes catalogadas; nenhuma mudança funcional/publicação.
- Parcial: catálogo mobile/desktop e relatório comparável — falta cobertura atual reproduzível de telas/estados e runtime.
- Pendente: matriz320/390/768/1024/1440 e zoom200%; React Profiler; LCP/CLS/INP quando aplicáveis; WebView atual. Não marcar checklist completo nem encerrar #19 por esta entrega documental.
- Bloqueios reais: acesso Git às refs e Node inicialmente impedidos pelo sandbox, resolvidos por execução autorizada; Node20 padrão substituído pelo Node22 já instalado. Nenhum bloqueio técnico restante comprovado. Falta de medição não foi classificada como impossibilidade de ferramenta. Capturas originais são privadas; não foram publicadas.
- Preservação conferida por `git status`/`git diff --check`; somente docs/design-system foi produzido na worktree. A raiz passa a listar `.worktrees/` como não rastreada, sem alterar seu .gitignore. Os builds ficam em output ignorado. Sem commit/push, merge, deploy, AAB ou acesso Firestore/Functions.

## Condições para #20

Titular revisar este baseline e aceitar explicitamente seus limites ou concluir as medições pendentes da #19, confirmar a direção visual e autorizar a #20. Não iniciar automaticamente. Homologação de assinaturas continua independente. O escopo autorizado desta rodada termina no registro destas evidências na #19.
