# #24 — Compras Corporate Premium

01/12/2026. Base `742c891`, branch/worktree `ds2/issue-19-baseline` / `.worktrees/ds2-issue19`. Issue24 consultada. Alimentação aprovada visualmente pelo titular nesta autorização. Execução exclusiva de **Compras**, sem Lembretes/#25.

## Alterações no produto app/PWA

- Listas abertas: resumo de listas carregadas/em preparação/em compra, CTA primária e cartões com ícone, título, autoria, tipo e status. Grade de duas colunas no desktop e uma no mobile, sem alterar ordenação/callback de abertura.
- Dentro da lista: total de itens carregados, pendentes e comprados, cores semânticas e progresso personalizado acessível (role progressbar/valores/texto). Comprados inclui comprado_sem_preco, separado em aviso de preço/nota pendente. nao_comprado não foi somado aos pendentes; a legenda o identifica separadamente. **Progresso não equivale a item validado ou compra finalizada.**
- Não inventado progresso nas listas abertas do overview: quantidadeComprados só é registrada no fechamento no backend existente. Nenhuma assinatura por lista foi acrescentada para obter tal número. Contagens do detalhe usam apenas itens já carregados; overview usa somente listas já carregadas.
- Produtos do catálogo e itens de lista com mais hierarquia, ícones, etiquetas, preço destacado, estados semânticos e área própria de ações. Categorias em grade com cards individuais; comprado sem preço recebe atenção e não comprado recebe tratamento neutro. Regras de finalização/conclusão não alteradas.
- Tabs internas com rolagem local, ações de atualização, formulários, busca e expansores mais organizados. Campo reutiliza Input quando não recebe children, mantendo selects customizados e nomes/valores/handlers. Alertas/loading usam primitives existentes.
- CSS novo em compras-corporate.css, restrito ao módulo e seus diálogos. Sem novo !important, dependência ou mudança de marca/centralização/sidebar/BottomNav. Alterações pertencem ao código compartilhado app/PWA, não só à fixture.

AST compara funções nomeadas (exceto a apresentação ComprasModulo/Campo), todos os handlers JSX e chamadas onSnapshot/operarCompras/consultarPrecos/consultarEstimativa/calcularEstimativa/hooks de catálogo/categorias com742c891. Não houve nova consulta, alteração de estado/payload, regra de permissão, cálculo, quantidade/unidade ou preço. ImportarCupom, PDF, offline e auxiliares de domínio não modificados nem declarados re-homologados.

## Prévias reais com serviços fictícios

**Atual:** http://127.0.0.1:5230/docs/design-system/compras-preview.html

**Anterior:** http://127.0.0.1:5231/docs/design-system/compras-preview.html

Servidores ativos em loopback. Antes lê ComprasModulo de742c891, com mesmos dados e estilos originais. ReactDOM otimizado e caches/HMR separados. Fonte corporate apenas na atual; HTTP200 não comprova renderização visual.

Abra a lista **Compras da semana** para ver indicadores/progresso. Atalho direto atual: http://127.0.0.1:5230/docs/design-system/compras-preview.html#/lista-compras/listas/l1

Listas, detalhe, catálogo, filtros e formulários principais usam ComprasModulo real. Fixture: duas listas, cinco produtos/itens na primeira, dois na segunda; primeira tem2 pendentes,2 marcados comprados (um sem preço) e1 não comprado, progresso40%. Preços/mercado/autorias são fictícios; nenhuma referência histórica de estimativa é inventada (sem base de preços).

Serviços, Firestore, hooks de catálogo/categorias e PDFs interceptados só na configuração documental. Inicializar retorna sucesso local para a tela abrir; escritas e compartilhamentos são bloqueados. Atualização do catálogo/categorias é local. QR/importação, associações, revisões, gráficos/relatórios auxiliares, Central e entrega PDF são placeholders nessa prévia, com aviso de fluxo não executado. Gate de recurso também é stub exclusivo da fixture; a prévia não homologa assinatura/cota/permissão remota.

Perfis administrador/funcionário/consulta e Conteúdo/Vazio/Carregando/Erro disponíveis no banner. Navegação dentro de Compras usa hash e renderiza a rota real do módulo; destinos de outros módulos apenas aparecem no banner. Não há conta real, leitura Firebase ou chamada Functions.

Reiniciar em dois terminais da worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/compras-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/compras-preview.config.mjs --mode before-preview
```

## Roteiro para o titular

1. Comparar390/1440px em zoom100%, mesmo estado/rota/perfil. Conferir cards de listas e CTA; abrir Compras da semana nas duas versões.
2. Conferir5 itens,2 pendentes,2 comprados,1 aguardando preço e1 não comprado, progresso40%. A finalização deve continuar bloqueada enquanto houver comprado sem preço. A estimativa sem histórico deve continuar dizendo que não tem base, não apresentar zero como orçamento.
3. Conferir categorias, produtos com nome longo, autoria, preços e ações. Abrir Registrar/Editar preço e Adicionar produtos sem gravar; conferir quantidades/unidades/campos e cancelamento.
4. Abrir Catálogo, buscar e filtrar, conferir produto/novo item, perfil funcionário/consulta e tabs por teclado. Fluxos auxiliares mostram placeholder, não certificação funcional.
5. Completar320/768/1024px/zoom200%, foco, scroll e teclado/modal antes do aceite. QR, offline e PDF reais exigem homologação própria em rodada apropriada, sem novo AAB nesta entrega.

## Verificação

- **11 testes direcionados aprovados,0 falhas/ignorados:** resumo/progresso e fronteiras de estado/vazio, gates por perfil/visitante, AST de operações/listeners/handlers, conclusão, estimativa e colaboração existentes.
- ESLint aprovado após separar função pura de indicadores do módulo JSX para cumprir Fast Refresh. Build web compras-test e build isolado da prévia aprovados; sem suíte extensa/dependências novas. Aviso anterior pushNativo estático/dinâmico preservado; mock compartilhado estático/dinâmico também gera aviso só na prévia.
- git diff --check aprovado; serviços/Functions/Rules, conclusão/estimativa/colaboração, QR/ImportarCupom, navegação e tokens sem diff em relação à base.
- Logs locais ignorados output/issue24-compras-tests.log, -lint.log, -build.log, -preview-build.log e -http.json. Builds não publicados.
- Sem screenshot/inspeção visual automatizada bem-sucedida nesta rodada. Limitação anterior do controle do navegador mantida; SSR/HTTP/build não equivalem a medição de contraste/overflow/foco, aceite visual ou regressão física.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/compras-corporate.test.mjs tests/conclusao-compra.test.js tests/compras-estimativa.test.js tests/compras-colaboracao.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-compras-build
```

Atendidos: implementação/reuso, indicadores sem leituras adicionais, cards/formulários/tabs e prévias comparáveis, testes/lint/build. Pendentes: aprovação visual, capturas comparativas e validação funcional/runtime adequada, incluindo QR/offline/PDF e gates reais. #24 continua aberta/Em andamento; pendências anteriores preservadas.

Free9 e QA10 intactas. Sem push, merge, deploy, publicação, AAB ou alterações Firebase/Functions/Rules/cobrança/cotas. **Aguardar aprovação de Compras antes de Lembretes. #25 não iniciada.**
