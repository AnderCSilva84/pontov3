# Componentes Corporate Premium — #21

01/12/2026. Branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`, base `da89d0f`. Issue21 consultada diretamente. Commits22f1a62/da89d0f e evidências #19/#20 preservados. Nenhuma execução da #22.

## Implementação e contratos

Barrel `src/components/ui/index.jsx` reutilizado. Primitives sem dependência de serviços em `ui/primitives.jsx`; estilos em `ui/primitives.css`, apenas classes ds- e keyframe próprio, sem !important, seletores globais ou novas definições de tokens. Consomem tokens #20. Não foram criadas cópias dos componentes de identidade, ícones, cabeçalho ou feedback de eventos.

| Componente | Contrato/estados |
| --- | --- |
| Button | variant primary/secondary/outline/ghost/danger; type button por padrão, submit explícito; loading, loadingLabel, disabled; handlers/atributos nativos repassados uma vez |
| Card | section por padrão; as permite article/div; children e atributos preservados |
| InteractiveCard | botão nativo de ação única; suporta teclado nativo; não colocar inputs/links/botões dentro |
| Input/Select | label associado por htmlFor/id ou useId; hint/error por aria-describedby preservando descrição externa; aria-invalid; value/defaultValue/onChange/name/required/disabled/ref nativos repassados; className estiliza wrapper |
| SegmentedTabs | options tuplas [id,nome,disabledOpcional], value/onChange controlados; grupo de botões com aria-pressed e .active; sem simular tablist sem painéis |
| Segmented existente | delega ao novo componente, mantendo props, .ui-segmented, .active e callback onChange(id); opções antigas de duas posições continuam válidas |
| Accordion | details/summary nativos, title/children, open/onToggle repassados; sem estado duplicado nem listener de teclado adicional |
| Badge existente | preserva children/tone/default success/classes; acrescenta props/className e perigo com token de erro separado da marca |
| EmptyState existente | preserva title/children e marcação original; acrescenta action opcional e props/className |
| LoadingState | status polite, texto visível e spinner decorativo; respeita prefers-reduced-motion |
| Feedback | mensagem inline info/success/warning/danger; status/alert por semântica; não dispara eventos/operações |

Button loading usa disabled nativo e aria-busy, mantendo handler original sem segundo invólucro. Texto loadingLabel deve identificar a espera; nome da ação normal permanece nos children. Não há spinner remoto. Não se atribui erro/disabled/carregando artificialmente a Card estático ou Badge; esses estados são demonstrados por composição com Feedback/LoadingState/controles, conforme aplicável.

Estilos legados de alta especificidade/important continuam existentes: a folha nova não tenta vencê-los com novas regras globais. Campos com erro recebem texto associado e outline de erro; foco recebe anel próprio. Cascata computada em todas as páginas e fundos adjacentes ainda precisa de conferência. Apenas Segmented/Badge/EmptyState existentes recebem integração direta nesta rodada; não migrados formulários/telas de negócio em massa.

## Diálogos, erros e feedback existente

Revisão dirigida de `useDialogFocus.js`, `dialogViewport.js`, `FeedbackAcao.jsx` e componentes de carregamento existentes; nenhuma nova auditoria geral. O hook de diálogo existente contém foco inicial, Escape, loop de Tab e restauração do foco. Sua seleção de focáveis é limitada a button/input/select/textarea/a e não filtra visibilidade explicitamente; não equivale a validar summary/tabindex, leitor de tela ou diálogos aninhados. Validar com os formulários/modais da #16 antes de declarar aceite funcional. Nenhum listener de diálogo foi duplicado ou substituído.

`FeedbackAcao` conserva evento ap1303-acao-confirmada, duração6000ms, limpeza em ap1303-ponto-sair e fechamento manual. Não foi trocado por um novo provedor nem alterado payload. CarregandoGatinho/RotaCarregamento mantêm recarga e preservação de dados locais. O novo LoadingState é feedback inline reutilizável, não substitui esses fluxos.

## Demonstração local

`components-preview.html/.jsx`: exemplos reais dos exports, variantes, normal/ativo, loading/disabled, erro de Input/Select, status/alert, cards, EmptyState com ação, accordion aberto/fechado. Tab/Shift+Tab devem conferir foco real, não uma classe que apenas finge foco. Não há contas, formulários de negócio, persistência ou operações remotas.

Usar **a configuração própria da demonstração** para isolar o import transitivo de AvatarPerfil no barrel legado. A substituição por stub é exclusiva da prévia e dos testes; nenhuma alteração no Avatar de produção. Sem isso, o barrel também importa serviços Firebase mesmo que os componentes de identidade não sejam renderizados.

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/components-preview.config.mjs
# Abrir somente http://127.0.0.1:5198/docs/design-system/components-preview.html
```

Não foi iniciado servidor para interação nesta rodada. O inventário CUA retornou navegadores vazios e `Browsers: Error: The browser access host is unavailable`. Sem screenshots, leitura de estilos computados, Tab real, zoom ou medições de responsividade. Não usar a compilação da prévia como homologação visual.

## Testes e evidências

- Oito testes direcionados aprovados, zero falhas/ignorados: três contratos de tokens #20, cinco de primitives/legado. Renderização SSR real com ReactDOMServer; verifica variants/disabled/aria-busy, identidade do handler/type, associações label/erro/descrição, callbacks/opções disabled, details/summary e roles, Badge/EmptyState/Segmented legados.
- O teste de callback invoca a prop diretamente; não representa click/Tab no navegador. Disabled real e comportamento de teclado continuam a exigir runtime.
- Primeiro teste SSR do barrel encontrou auth/invalid-api-key na inicialização transitiva local (sem credenciais locais); corrigido isolamento de Avatar no teste. Scanner inicial de dependências encerrando gerou ruído, eliminado por noDiscovery. Nenhuma chamada Firestore/Functions foi necessária.
- ESLint existente aprovado. Pequenos erros iniciais de lint corrigidos (tipo dinâmico JSX e export da prévia).
- Build web compras-test aprovado com alteração final; aviso anterior pushNativo estático/dinâmico mantido. Build separado da prévia aprovado, sem módulos de serviços na configuração documental.
- Não repetida suíte extensa da #20; mudanças restritas a UI e contratos cobertas por testes dirigidos. Nenhuma dependência instalada.
- Logs locais ignorados: output/issue21-tests.log, issue21-lint.log, issue21-build.log, issue21-preview-build.log. Builds em output/issue21-build e output/issue21-preview, sem publicação.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/ui-primitives.test.mjs tests/design-tokens.test.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue21-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/components-preview.config.mjs
```

## Aceite e pendências

Atendidos: primitives pedidas, reaproveitamento do barrel/componentes, tokens existentes, exemplos de estados aplicáveis, estilos restritos, testes direcionados/lint/build. Nenhum contrato de negócio/serviço, permissão, cobrança ou regra alterado.

Pendentes: responsividade320/390/768/1024/1440 e zoom200%, foco real/clipping, contraste computado sob cascata legada, teclado/leitor de tela/WebView, estados por perfil e revisão funcional dos consumidores de Segmented e modais #16. As lacunas de #19/#20 não foram encerradas. Acessibilidade declarativa/SSR não constitui aceite visual e funcional integral.

**Manter #21 aberta até aceite adequado. Aguardar autorização para #22.** Free9 e QA10 preservadas, sem push, merge, deploy, publicação, AAB ou mudança em Firebase/Functions/Rules.
