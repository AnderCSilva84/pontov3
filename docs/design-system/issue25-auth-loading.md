# #25 — Autenticação, splash e carregamentos Corporate Premium

02-12-2026. Branch `ds2/issue-19-baseline`, base `fc7994b`. Escopo visual local; sem novo APK, sincronização mobile, instalação ou publicação.

## Alterações

- A entrada real do APK é o ramo sem usuário de Ponto; Gestão tem outro formulário e Login.jsx é uma entrada legada. As três usam agora AuthBrand compartilhado, marca oficial, composição de duas colunas no desktop/uma no mobile e tokens DS2. SenhaInput, campos, handlers, validações e disabled existentes preservados. Estado de envio apresenta spinner local; aviso técnico de reconciliação offline fica em details, sem remover o texto ou alterar a regra.
- LoadingState existente oferece skeleton opcional estático, decorativo e oculto da árvore acessível; texto permanece anunciado por status/polite/atomic. Sem shimmer, animação desnecessária ou dados fictícios apresentados como carregados. Skeleton aplicado às listas de tarefas, lembretes e folha; carregamentos locais de Ponto/Gestão/Compras/Avisos e fallbacks auxiliares reutilizam o mesmo componente.
- CarregandoGatinho mantém nome/contrato e observação online/offline, botão de recarga e preservação de pendências; aparência passa a painel claro DS2. Removido overlay fixed de tela inteira. O bloqueio de abertura/autenticação continua no mesmo gate; Suspense de módulos usa indicador local não fixo. Não foram alteradas condições de acesso nem o ciclo da sessão.
- Splash web antes do React contém marca e status legível, com reduced motion. bootstrap.css incluído no manifesto/cache do shell para abertura offline. As cores críticas espelham os tokens, pois precedem o carregamento do CSS React.
- Splash nativa: fundo e cores espelham os tokens, drawable central usa cópia byte a byte da imagem oficial pública. PNGs antigos não foram redesenhados nem removidos. Android 12+ preserva o ícone launcher oficial e comportamento do sistema; versões anteriores usam o drawable novo. Aparência real, máscara e transição dependem do dispositivo e continuam pendentes.

## Arquivos de produto

- `src/components/AuthBrand.jsx`, `src/styles/auth-corporate.css`, `src/styles/login.css`; `src/pages/Login.jsx`, `Admin.jsx`, `Ponto.jsx`.
- `src/components/ui/primitives.jsx` e `.css`; `src/components/CarregandoGatinho.jsx`, `src/styles/carregando.css`, `src/App.jsx`.
- Consumidores locais: `src/components/AgendaTarefas.jsx`, `CentralPrecosGestao.jsx`, `ComprasModulo.jsx`, `ImportarCupom.jsx`, `ProgramacaoAlimentar.jsx`; `src/pages/Avisos.jsx`, `Financeiro.jsx`, `Lembretes.jsx`.
- `index.html`, `public/bootstrap.css`, `vite.config.js` (somente inclusão do CSS crítico no cache).
- `android/app/src/main/res/values/styles.xml`, `values/ds2_colors.xml`, `drawable/ds2_splash.xml`, `drawable-nodpi/ds2_brand.png`.
- Evidências: `tests/auth-loading-corporate.test.mjs`, `docs/design-system/auth-loading-preview.{html,jsx,config.mjs}` e este relatório.

O diff local pré-existente de `android/capacitor.settings.gradle` não integra esta alteração. Nenhuma dependência, Firebase/Functions/Rules, autenticação, permissão, cobrança, quota ou regra de negócio alterada. Free9 e QA10 preservados.

## Validações executadas

- 16 testes direcionados aprovados: novos testes de apresentação/contratos, UI primitives, entrada, Ponto e perfil de autenticação em carregamento. Após refinamento final, somente 6 testes afetados de entrada/contratos repetidos, todos aprovados. Não somar execuções repetidas como cobertura adicional.
- Guards AST preservam hooks/handlers dos consumidores alterados e, nos testes de entrada/Ponto existentes, controles, efeitos e regras. SSR confere status/skeleton decorativo, disabled e aria-busy do Button. Hash da marca nativa igual ao original; zoom não bloqueado pelo bootstrap e reduced motion presente.
- Lint global aprovado, inclusive execução final. Build web de produção e bundle isolado das prévias aprovados. Sem suíte completa ou auditoria geral.
- `:app:processDebugResources` offline aprovado: BUILD SUCCESSFUL in 1m 1s, 56 tarefas (8 executadas/48 atualizadas). Somente recursos; nenhum assemble/bundle/install executado.
- Prévia HTML, JSX transformado e splash sem JS responderam HTTP 200. Esse resultado não comprova renderização visual. O manifesto do build final inclui bootstrap.css e os 15 arquivos declarados existem; conferência registrada em output/issue25-auth-loading-shell-check.json.

Logs locais: `output/issue25-auth-loading-{lint,tests,build,preview-build,native-resources,final-lint,final-tests,final-build}.log`. Aviso de porta HMR 24678 ocupada em testes legados, sem falha; servidor da nova prévia usa porta HMR 5302.

## Prévias e aceite do titular

Servidor: http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html

| Estado | Link local |
| --- | --- |
| Login real do APK/Ponto | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=ponto |
| Erro fictício | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=ponto&estado=erro |
| Login em andamento | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=ponto&estado=carregando |
| Gestão | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=admin |
| Login legado | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=login |
| Carregamento global | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=global |
| Offline simulado | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=offline |
| Indicadores locais/skeleton/botão | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=locais |
| Splash web real sem JavaScript | http://127.0.0.1:5300/docs/design-system/auth-loading-preview.html?tela=bootstrap |

Autenticação e integrações reais substituídas pelas fixtures já existentes. Estados de erro/carregando são injetados somente pelo plugin da prévia, sem mudança na lógica produtiva. Não é necessário preencher credenciais. Navegação externa da prévia não executa fluxos reais. Reinício: `../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/auth-loading-preview.config.mjs`.

Conferir a 360px e desktop, zoom 100%/200%, Tab/Shift+Tab, foco, legibilidade de erros e botão disabled/loading. Inspecionar senha visível/oculta manualmente com dados fictícios; observar que skeleton não simula valores. Em leitor de tela, conferir anúncio único e adequado do estado, sem leitura das barras decorativas. Reduced motion deve interromper spinner/barra animada. Conferir ausência de corte e rolagem utilizável; pinça/teclado/Voltar e splash nativa exigem teste físico posterior autorizado.

## Limites e condição para próximo APK

Tentativa de abrir prévia por Computer Use retornou **“The browser access host is unavailable”**. Nenhuma captura de navegador desta alteração foi obtida pelo agente; sem declaração de aceite visual, leitor de tela ou homologação física. Templates responsivos/semântica testados não substituem observação em navegador/dispositivo.

APK anterior permanece com SHA-256 `42AD42041701F253CEDC86344F773A44F0D2E68E302664ED1946FCD8E53A3B02`; não contém este refinamento. Nenhum novo APK DEV gerado. Após aprovação visual explícita do titular, solicitar/aguardar autorização para reconstrução e testes Android. Issue #25 aberta, sem push, merge, deploy, integração ou publicação.
