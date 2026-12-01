# AppShell, cabeçalhos e navegação — #22

Correção posterior à inspeção do titular: captura mostrou tela branca com erro de export createRoot. Causa: noDiscovery sem inclusão explícita dos módulos CommonJS React/ReactDOM na prévia dev. Configuração corrigida com optimizeDeps.include para react, react-dom/client e runtimes JSX. Vite reiniciou automaticamente; entrada agora usa interop para /node_modules/.vite/deps/react-dom_client.js, servido com HTTP200 e createRoot presente. Dois testes SSR do shell aprovados novamente. Isso corrige a entrega dos módulos; renderização visual ainda depende de recarregar e inspecionar no navegador. A checagem HTTP inicial não detectava esse erro de execução.

01/12/2026. Branch `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`; base `eb250eb`. Issue22 consultada. Tokens #20 e componentes #21 reaproveitados. #23 não iniciada; sem tela-piloto Gestão.

## Alterações

- PageHeader conserva props title/subtitle/children/back, marca, conta e SessionIdentity; título/subtítulo agrupados em contexto. Botão Voltar explicitamente type=button, sem trocar handler. Logo comum48px, avatar do cabeçalho32px, gaps menores e ações com quebra de linha. Contexto usa título fluido em rem; identidade permanece visível no mobile e na sidebar desktop conforme regra existente.
- Compactado o cabeçalho específico de Ponto via CSS (padding/gaps), preservando nome, avatar, data e ações. Sem mudar JSX/fluxos do Ponto.
- Sidebar>=1024px preservada, marca reduzida132→56px e espaçamento da identidade reduzido. Rotas, histórico, seleção ativa, permissões e filtros de edição preservados.
- BottomNav conserva seis destinos principais da edição loja para administrador. PWA pode acrescentar Cuidados e funcionário pode ter Comprovantes; não foram removidos/forçados seis destinos para todos os perfis. Módulos negados continuam filtrados pela função existente.
- Base móvel dos atalhos64px→3,25rem; rótulos agora permitem quebra e acompanham escala de texto. Overflow horizontal local mantido quando destinos/texto excedem a largura; scroll-padding/margin ajudam a revelar o item focado. Não se comprova ausência de overflow por simples cálculo CSS.
- Safe areas superior/laterais do conteúdo e inferior/laterais da navegação explicitadas; conteúdo mantém reserva inferior100px+safe-area. Alvos de conta/ícones móveis40→44px. Sidebar também respeita insets superior/inferior.
- Estilos modificados nas regras existentes de redesign.css/nav.css. Sem folha global concorrente, dependência nova ou alteração das primitives #21.

## Preservação e revisão dirigida

Arquivos `App.jsx`, `BottomNav.jsx`, `rotas.js`, `cicloMobile.js`, `interacaoInstalada.js` e `functions/permissoes-modulos.cjs` permanecem idênticos a eb250eb, conferidos por git diff. App mantém pushState/popstate, chaves por usuário/grupo e renderização de rotas; não adicionado listener ou remontagem de páginas.

Retorno Android existente mantém precedência: evento cancelável ap1303-voltar → dialog nativo aberto → modal ARIA com fechamento explícito → history.back ou minimizeApp na raiz. Revisado por leitura dirigida e testes locais já existentes, não por Android físico. Teclado/visualViewport e scroll de diálogos não foram alterados; não se introduziu heurística de esconder a navegação quando um campo recebe foco. Conferência visual/física continua necessária para garantir que teclado não encubra campos ou atalhos.

Instalação standalone ainda aplica maximum-scale=1/user-scalable=no, bloqueia gesturestart/gesturechange e touchmove multitoque, mantendo toque simples/rolagem. Isso limita ampliação por pinça e é uma pendência de acessibilidade; **nenhum bloqueio foi removido sem validação**. Não aplicar esse comportamento à prévia web para simular um aceite instalado. Testes preservam contrato/restauração do viewport, não certificam acessibilidade do bloqueio.

## Prévia manual local

URL preparada: **http://127.0.0.1:5199/docs/design-system/shell-preview.html**. Servidor deixado ativo em loopback para inspeção; se encerrar, reiniciar da raiz da worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/shell-preview.config.mjs
```

Configuração padrão simula edição Android sem Cuidados. Para verificar PWA completa, parar esse servidor com Ctrl+C e iniciar:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/shell-preview.config.mjs --mode pwa-preview
```

A prévia reutiliza PageHeader, SessionIdentity, BottomNav, Card/Button/Input atuais, perfil sintético e três avisos fictícios. Avatar substituído por stub **só na configuração documental** para evitar import transitivo de serviços; módulo puro de permissões é adaptado de CommonJS para ESM no runner/preview sem alterar suas funções. Nenhuma configuração/credencial Firebase carregada. Não abrir raiz do aplicativo como parte desta prévia.

As rotas são **simuladas por hash** para permitir troca de destinos e histórico sem carregar telas de negócio. Conta é redirecionada na fixture para o mesmo documento, e perfil/negação de Compras são controles fictícios. Não equivalem à autenticação, roteamento real ou homologação de permissões em dispositivo.

Roteiro objetivo para o titular:

1. Abrir URL; inspecionar320/390/768/1024/1440px e zoom real200%. Conferir logo, perfil/nome/contexto e ações sem corte. Em>=1024px verificar sidebar e ausência de sobreposição do conteúdo.
2. Percorrer os seis destinos como administrador na edição padrão. Como funcionário, conferir ausência de Gestão e presença de Comprovantes; marcar ocultar Compras e confirmar filtro. Como consulta, conferir ausência de Ponto. Administrador não perde módulos pelo controle de fixture, conforme regra preservada.
3. Tab/Shift+Tab pelos atalhos, perfil e botões; confirmar foco visível, scroll horizontal do item fora da área e ausência de texto cortado. Com zoom ampliado, rolar a barra para alcançar todos os destinos.
4. Alternar dois destinos e usar Voltar/Avançar do navegador; depois conferir conta e Voltar. Evitar usar Voltar na primeira entrada como teste de app: ele pode sair da própria prévia. O histórico desta fixture não comprova conservação de estado das páginas reais.
5. Rolar até último cartão. Em celular, abrir teclado no campo fictício, conferir rolagem, acesso ao campo e navegação ao fechar teclado. Em aparelho com recorte/barras, verificar safe areas; emulação de viewport sem insets não comprova comportamento físico.
6. Para Android real, aguardar rodada autorizada com build existente apropriado: conferir Voltar em página/modal/raiz, rascunho e fila offline preservados e barras de sistema. Não gerar AAB ou usar esta página como homologação nativa.

Sem ferramenta visual: CUA listBrowsers retornou `The browser access host is unavailable`. Não houve screenshots, Tab real, estilos computados, medição de viewport/overflow/zoom ou teste físico. HTTP200 da página e módulos locais só comprova disponibilidade; build só comprova compilação.

## Testes e aceite

-20 testes direcionados aprovados, zero falhas/ignorados: duas fixtures SSR (Android/PWA), testes existentes interacao-instalada/mobile-base/roles. Verificam destinos, permissão negada, papéis admin/funcionário/consulta/visitante, seleção em rota aninhada, marca/contexto/identidade/back do cabeçalho, contratos de retorno e zoom preservados.
- Primeiro runner SSR falhou por carregar CommonJS como ESM; corrigida adaptação exclusiva de fixture, sem modificar arquivo de regras. Não é falha de navegação do produto.
- ESLint aprovado; build web compras-test e build da prévia aprovados. Aviso anterior pushNativo estático/dinâmico preservado. Nenhuma suíte extensa repetida e nenhuma dependência instalada.
- Logs locais: output/issue22-tests.log, issue22-lint.log, issue22-build.log, issue22-preview-build.log e issue22-preview-http.json. Saídas de build ignoradas, não publicadas.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/app-shell.test.mjs tests/interacao-instalada.test.js tests/mobile-base.test.js tests/roles.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue22-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/shell-preview.config.mjs
```

Atendidos: refinamentos locais de cabeçalho/navegação, regras de acesso e rotas preservadas, revisão dirigida de safe areas/teclado/Voltar/zoom, testes dirigidos e prévia reproduzível. **Pendentes:** aceite funcional e visual, matriz de tamanhos/zoom200%, contraste computado/foco, scroll/teclado e barras Android reais. Não declarar ausência de regressão física/runtime por testes SSR.

Manter #22 aberta. Free9/QA10 e suas configurações preservadas; sem push/merge/deploy/publicação/AAB, alteração de cobrança/cotas/permissões/Firebase ou regras de negócio. Aguardar autorização antes da próxima Issue.
