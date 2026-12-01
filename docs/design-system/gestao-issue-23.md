# Piloto Gestão — #23 — 01/12/2026

Branch/worktree: `ds2/issue-19-baseline` / `.worktrees/ds2-issue19`. Referência funcional/comparativa `d764983`; preservado também `c53464c`, correção posterior exclusiva da prévia #22 (interop ReactDOM). Nenhum reset da branch. Issue23 consultada. Liberação desktop/mobile #22 com ressalvas registrada conforme relato do titular; não equivale a fechar pendências de runtime anteriores.

## Alterações de produto

- Admin.jsx usa Accordion para Novo usuário, Card/article para usuário, Badge para status e Button para expansão. Busca/perfil usam Input/Select em GestaoFiltrosUsuarios. Preservados valores controlados, setters, filtro somente da página atual, paginação, edição e operações originais.
- Categorias/agrupamentos existentes (usuários, criação de acesso e ponto/configurações) recebem densidade menor. Não inventada nova categorização de domínio. Cards/ações/usuários com gaps menores, identidade compacta, menus de ação expansíveis e campos de busca/perfil organizados; grade colapsa em coluna até640px. Gestão autenticada pode usar largura disponível; login/restrição não recebem a classe do piloto.
- CSS de densidade restrito a `.gestao-piloto`, dentro de admin.css. Sem nova regra de negócio, nova folha global concorrente ou !important adicional.
- Refinamentos explícitos de AppShell: cabeçalho desktop oculta logo duplicada apenas quando existe BottomNav/sidebar; página sem nav mantém sua marca. Gaps de conteúdo20→16px, piloto12px; cabeçalho com altura mínima menor. Destaque de lembretes passa de amarelo pulsante para azul suave estático, mantendo contador, rótulo acessível e seleção. Ícone/contador permanecem legíveis sobre fundo suave por tokens, sem alegar medição computada.
- Avisos no cabeçalho Gestão usa Button secondary com ícone e handler de navegação existente. Atalho novo restrito a administrador, que já dispõe do destino; não muda gate de rota ou concede permissão a outros papéis.

Serviços, Functions/Rules, rotas/permissões, retorno Android, zoom/pinça e cálculos não alterados. Teste AST compara funções nomeadas e handlers existentes de Admin com d764983, incluindo handlers extraídos dos filtros. As expressões originais de permissão, listagens/efeitos, operações de conta, locais, escritório e histórico permanecem na página. SSR/AST não substituem regressão funcional em dispositivo.

## Prévia da página real com fixtures

**Depois:** http://127.0.0.1:5200/docs/design-system/gestao-preview.html

**Antes (fonte d764983):** http://127.0.0.1:5201/docs/design-system/gestao-preview.html

Servidores em loopback deixados ativos para inspeção. A prévia monta **Admin real**, não uma reprodução desenhada separadamente. Busca, filtros, expandir/recolher e menus são os da tela atual. Os atalhos apenas informam o destino solicitado no banner; não carregam escritório/histórico/outros módulos. Não é uma sessão autenticada do aplicativo.

Configuração documental intercepta todos os imports de serviços e Firestore, usando gestao-fixture.mjs. Três usuários sintéticos example.invalid, incluindo nome longo e inativo; locais/funcionários/dias vazios. Escritas, auth, geolocalização e PDF lançam erro explícito de operação indisponível. Avatar, revisão/ajuste de ponto e mapa são stubs, exclusivamente na prévia. Não usar essa configuração no produto.

O modo before-preview lê Admin e CSS admin/redesign/nav do commitd764983 em memória e aplica as mesmas fixtures. Tokens/componentes #20/#21 são comuns às duas versões. Isso permite comparar o mesmo estado/largura sem copiar dados reais ou reexecutar auditoria. Não é captura Android homologada. Antes/depois não usam o backend nem reproduzem todos os dados/estados de produção.

React/ReactDOM/runtimes explicitamente otimizados, preservando a correção da tela branca anterior. Caches e portas HMR separados entre antes/depois para evitar interferência. HTTP200 e import ReactDOM com interop conferidos nas duas entradas; não comprovam renderização final.

Reiniciar se necessário, em dois terminais na worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/gestao-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/gestao-preview.config.mjs --mode before-preview
```

## Roteiro de aprovação visual

1. Abrir antes/depois na mesma largura e zoom100%; comparar390px e1440px inicialmente. Conferir marca única no desktop, contexto/perfil, espaço útil e botão Avisos.
2. Expandir Usuários cadastrados nos dois. Mesmos três usuários fictícios: buscar `beatriz`, filtrar Funcionário, limpar, filtrar Consulta; conferir status/nome longo e menus. Comparar densidade mantendo o mesmo estado de expansão/scroll.
3. Expandir Novo usuário e menus, sem enviar. Tab/Shift+Tab, foco, labels, contorno e ações alcançáveis; não esconder ações destrutivas sob outro significado.
4. Conferir coluna móvel, última ação/cartão, rolamento e texto200%, além de320/768/1024px quando disponível. Contador de3 lembretes deve permanecer sem amarelo pulsante.
5. Capturar antes/depois no Android no mesmo estado, largura, fonte/zoom e posição de scroll, com dados fictícios. Teste físico e aceite do titular pendentes; nenhum AAB novo foi gerado.

## Verificações e limitações

-17 testes direcionados aprovados, zero falhas/ignorados: piloto real SSR/gates, filtros e callbacks, comparação AST, navegação por perfis/edições, primitives e roles. Serviços mockados; não prova de operações reais ou de ausência de regressão visual.
- ESLint existente aprovado; build web compras-test aprovado; build isolado da prévia aprovado. Aviso anterior pushNativo estático/dinâmico preservado. Sem repetir suíte extensa #20, pois o delta é de apresentação e handlers cobertos diretamente.
- Build inicial da prévia encontrou import transitivo PDF sem stub; resolvido bloqueando também exportarPdfPonto no modo documental, sem mexer no exportador de produto. Primeiro script de edição não encontrou trecho por encoding e abortou antes de escrever Admin; edição aplicada por patch e compilada. Avisos de porta WebSocket concorrente no runner não foram falhas dos testes; fixture própria passa a usar HMR desativado no SSR e portas separadas na prévia.
- Logs locais ignorados: output/issue23-tests.log, issue23-lint.log, issue23-build.log, issue23-preview-build.log e issue23-preview-http.json. Builds em output/issue23-build/issue23-preview, sem publicação.
- CUA retornou navegadores vazios e `The browser access host is unavailable`. Não houve screenshots automáticas, medição de DOM/foco/contraste/cascata, zoom ou teste físico nesta rodada. Nenhuma homologação visual declarada.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/gestao-piloto.test.mjs tests/app-shell.test.mjs tests/ui-primitives.test.mjs tests/roles.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue23-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/gestao-preview.config.mjs
```

Atendidos: implementação limitada ao piloto e refinamentos solicitados, tokens/componentes reaproveitados, prévia real isolada/antes-depois, testes/lint/build. **Pendentes:** prints comparativos Android, aprovação visual do titular, foco/teclado/scroll/contraste computados e regressão funcional adequada de operações reais. Manter #23 aberta e preservar pendências #19–#22. Não expandir para #24 sem aprovação/autorização.

Free9 e QA10 preservadas; sem push, merge, deploy, publicação, AAB, instalação de dependências, leitura Firestore/Functions ou alteração de cobrança/cotas/permissões/Firebase.
