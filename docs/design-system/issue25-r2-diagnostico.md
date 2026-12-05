# #25 — Rodada 2: diagnóstico dirigido e decisões

02-12-2026. Referência `87fcb6a`, código de produto `eea54ac`, branch `ds2/issue-19-baseline`. Investigação exclusivamente documental. Nenhum CSS, componente, regra de negócio, Firebase/Functions/Rules/cobrança ou teste foi alterado. Não houve nova suíte, build ou benchmark SSR. Reutilizados os artefatos da rodada1 e fontes locais.

## 1. Origem dos 75.108 B adicionais de CSS

Mesmos artefatos compilados da #19 e rodada1, agrupados pelo nome lógico dos arquivos emitidos. A soma dos deltas abaixo é **75.108 B**, explicando todo o crescimento de **53,90%** (139.340 → 214.448 B).

| Arquivo emitido / bloco | Antes | Atual | Aumento bruto | Aumento gzip |
| --- | ---: | ---: | ---: | ---: |
| App.css compartilhado | 30.007 | 48.067 | 18.060 B | 2.703 B |
| Financeiro.css | 3.150 | 12.603 | 9.453 B | 1.435 B |
| Alimentacao.css | 5.736 | 14.770 | 9.034 B | 1.237 B |
| relatorios-corporate.css compartilhado | 0 | 8.305 | 8.305 B | 1.556 B |
| ListaCompras.css | 20.543 | 28.108 | 7.565 B | 1.042 B |
| Tarefas.css novo chunk | 0 | 7.377 | 7.377 B | 1.518 B |
| Lembretes.css novo chunk | 0 | 7.094 | 7.094 B | 1.522 B |
| index.css | 42.401 | 46.053 | 3.652 B | 652 B |
| Planos.css | 3.619 | 6.511 | 2.892 B | 534 B |
| admin.css compartilhado | 11.742 | 13.418 | 1.676 B | 318 B |

Os outros seis arquivos emitidos não cresceram. `admin.css` compartilhado e `Admin.css` da rota são artefatos diferentes. Tarefas/Lembretes novos chunks não significam que seus estilos legados desapareceram; a tabela mede diferença de artefatos, não atribuição exclusiva de cada linha a um módulo.

Fonte normalizada LF, incluindo CSS em components/ui: aumento **78.111 B**. Principais adições: financeiro-corporate9.847, alimentacao-corporate9.164, ponto-corporate8.885, relatorios-corporate8.614, compras-corporate7.827, tarefas-corporate7.520, lembretes-corporate7.430, primitives4.066, tokens3.907, planos-corporate2.976 e entrada-corporate2.897 B. Incrementos em tarefas.css2.505, admin.css1.756, nav.css424, acabamento.css231 e redesign.css62 B completam a conta. Não somar esses números aos emitidos: minificação, compartilhamento e divisão por chunks são diferentes.

O App direto mantém Ponto, primitives e estilos compartilhados no caminho inicial. Estilos de entrada e parte das regras de Tarefas também são importados por caminhos compartilhados. Isso explica concentração de crescimento em App/index; não prova que todo esse CSS seja necessário em toda rota. Relatórios já tem chunk próprio compartilhado entre suas duas telas, sem ganho automático em torná-lo “mais lazy”.

## 2. Necessidade, legado e oportunidades

Os novos estilos implementam as interfaces aprovadas: indicadores, timelines, cartões, estados, formulários, breakpoints e foco. Sua finalidade é conhecida; **uso em cada estado/rota não foi medido por Coverage**. Folhas legadas continuam fornecendo base a componentes não migrados; regras Corporate complementam/sobrescrevem partes. “Legado” não significa “removível”.

Prova textual encontrada via PostCSS já instalado: somente **duas repetições exatas** com mesmo seletor, contexto e declarações:

- reset `*`: 24 B, repetido entre App e index;
- `.prato-receita p`: 38 B, repetido entre App e lembretes legado.

Remoção simulada **somente em memória**: 62 B brutos / 33 B gzip somado por arquivo. São cerca de 0,08% do crescimento bruto, não sua causa principal. Duplicação é comprovada; redundância segura da carga/cascata ainda não. Não houve escrita dos arquivos simulados.

| Oportunidade proposta, não executada | Economia estimada | Risco / condição |
| --- | --- | --- |
| Consolidar os dois blocos exatos | teto textual 62 B bruto / 33 B gzip na simulação | Baixo ganho. Confirmar que arquivo comum sempre carrega e que posição na cascata não importa. |
| Reunir sete blocos idênticos de declarações de foco DS | modelo textual 576 B bruto | Médio: cinco chunks, especificidade e ordem. Não transformar em foco global concorrente nem reduzir cobertura de controles. |
| Reunir oito blocos de cor verde semântica | modelo textual 483 B bruto | Médio: seis chunks, seletores diferentes; algumas regras pertencem a componentes distintos. |
| Reunir cinco blocos âmbar semânticos | modelo textual 280 B bruto | Médio: quatro chunks; preservar estados comprado sem preço/pendente/aviso. |
| Migrar cartões/campos realmente equivalentes para primitives | Não quantificável com segurança sem protótipo e Coverage | Alto: diferenças de layout, contratos visuais e especificidade. Definir amostra de dois módulos e medir antes/depois após autorização. |
| Reduzir CSS legado não utilizado | Economia recuperável ainda desconhecida | Alto: Coverage precisa de todas as rotas/perfis/estados e modais. Ausência em uma captura não autoriza remoção. |
| Revisar CSS compartilhado do bootstrap | App/index concentram 21.712 B do aumento; **isso não é economia recuperável** | Alterar ownership/import pode melhorar uma rota e piorar outra/flash sem estilo/offline. Requer carga inicial fria e navegação de ida/volta. |

Os três modelos de agrupamento são contas de texto combinado, sem gzip previsto, protótipo ou validação de cascata. Não são metas/garantias e não devem ser somados indiscriminadamente entre si ou à deduplicação. Desperdício por **estilo nunca usado**: nenhum comprovado nesta rodada. Não há base para remover os 53,90% como excesso.

Próximo ensaio autorizado sugerido: Coverage em cópia de teste integrada, por rota/perfil e estados normal/vazio/erro/loading/disabled/modal, 390/1440px e zoom200%; salvar cobertura por sessão e calcular união, sem remover nada durante a medição. Seletores usados em código dinâmico/PDF/print e media queries precisam de ensaio próprio. Somente então prototipar uma consolidação pequena com comparação visual e repetição dos testes afetados.

## 3. Acessibilidade e zoom: diagnóstico estático, sem correção

Observado em fonte:

1. `src/utils/interacaoInstalada.js` muda viewport instalado para maximum-scale=1/user-scalable=no e chama preventDefault em gesturestart/gesturechange e touchmove com mais de um toque.
2. `src/styles/redesign.css:2` define `.ap1303-instalado { touch-action:pan-x pan-y; }`, sem pinch-zoom.
3. `src/styles/App.css:345` usa manipulation no html e controla text-size-adjust; mapa usa touch-action:none apenas na superfície; prévia PDF tem pinch-zoom explícito.
4. Teste existente `interacao-instalada.test.js` exige os bloqueios atuais. Ele prova preservação da implementação, não acessibilidade adequada.
5. **Android nativo:** `android/app/src/main/java/br/dev/acstech/ap1303/dev/MainActivity.java:18–20` configura setSupportZoom(false), setBuiltInZoomControls(false) e setDisplayZoomControls(false). É um bloqueio independente na WebView, mesmo que meta/CSS web sejam corrigidos. O enableAutoZoom da CameraQrPlugin pertence ao enquadramento da câmera e não deve ser alterado como correção de zoom de página.

**Proposta futura segura:** manter viewport width/device-width, initial-scale=1 e viewport-fit=cover sem impor teto de zoom; retirar bloqueadores globais de gestos e permitir pinch-zoom no ancestral instalado. Preservar controles locais de mapa/PDF e tratar só gestos indispensáveis na superfície do widget. Não desativar scroll, foco ou alterações não salvas. Atualizar o teste para exigir ampliação permitida, listeners limpos/restaurados e rolagem de um dedo preservada. Verificar Android Chrome/PWA/WebView e Safari/iOS disponível; não assumir que mudar só a meta resolve o CSS e os handlers.

Validar 200% desktop por zoom real do navegador; 200% por escala de screenshot não é equivalente. Pinça instalada exige dispositivo e build DS2 autorizado, não fixture comum de navegador. Não alterar flags atuais nesta rodada. Referências: [viewport](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) e [touch-action](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/touch-action), MDN, consultadas em 02-12-2026.

**Subetapa Android, também não executada:** propor suporte a zoom e mecanismos nativos habilitados (setSupportZoom(true), setBuiltInZoomControls(true)), mantendo controles sobrepostos ocultos (setDisplayZoomControls(false)). Não mexer em textZoom/fontScale, permissões, plugins de câmera/PDF ou rede. Essa configuração permite avaliar pinça sem botões flutuantes adicionais, conforme [Android WebSettings](https://developer.android.com/reference/android/webkit/WebSettings#setBuiltInZoomControls(boolean)). Depende de autorização de código e de pacote de teste posterior; nenhuma alteração Java/APK/AAB foi feita. Validar gesto de pinça, texto ampliado, teclado, scroll, mapa/PDF e retorno sem registrar dois cliques/operacões.

Roteiro prático de foco/teclado/contraste/zoom/reduced motion em `issue25-r2-testes-manuais.md`. Os 23 pares de tokens e resultados da rodada1 foram reaproveitados; sem novo resultado de foco, leitor de tela, contraste computado, responsividade ou movimento. Nesta rodada apenas respostas HTTP, análise de fonte/artefatos e chamadas puras dos formatadores foram observadas.

## 4. ProdutoAutocomplete: medição de navegador proposta

Não refatorado. SSR de115,59ms/5.000 itens da rodada1 não representa digitação/rerender. A fixture atual Compras substitui ConsultaPreco e fluxos auxiliares: **não mede este componente real**.

Após autorização, preparar fixture dedicada com ProdutoAutocomplete real e dados embutidos idênticos aos do ensaio SSR, sem SDK/Firestore. Instrumentação ficará só na fixture (React Profiler ou React DevTools já disponível), sem instalar dependências nem alterar o produto. Alternativa: titular em ambiente emulado autenticado e componente real, com dados previamente carregados; evitar gerar milhares de documentos remotos para benchmarking.

Procedimento reproduzível:

1. Registrar commit, navegador/versão, hardware, energia, viewport, zoom, dev/prod, StrictMode, extensões e throttling. Não misturar medições entre configurações.
2. Montar 100/1.000/5.000 produtos/registros sintéticos, props e callbacks estáveis. Duas tentativas de aquecimento e cinco gravações por cenário, sem novas leituras ao digitar.
3. Em Chrome Performance gravar foco, digitação da mesma sequência, apagar, filtro de categoria, setas/Enter/Escape. Usar intervalo consistente entre teclas; executar também uma sequência rápida e registrar a diferença, sem confundir velocidade do operador com custo da aplicação.
4. Medir por interação: tempo de processamento/até próximo paint, long tasks, scripting/style/layout e frames. Isso é latência de laboratório, não INP de campo. Exportar trace e anotar ações.
5. No Profiler registrar commits por tecla, actualDuration/baseDuration quando disponíveis, componentes rerenderizados e motivo (estado/props/contexto). Examinar geração das opções, filtro/ordenação, estabilidade de arrays e aliases; não chamar renderToStaticMarkup de “rerender”.
6. Conferir equivalência funcional: mesmo conjunto/ordem de sugestões, seleção, categoria, aliases e acessibilidade; nenhuma consulta por tecla. Comparar tentativas repetidas, não somente o pior trace.
7. Definir com o titular o orçamento por dispositivo e só propor índice/memo/limite/virtualização caso o perfil demonstre custo relevante. Depois de uma correção autorizada, repetir esse ensaio e somente testes afetados. Nenhuma otimização foi implementada aqui.

## 5. Evidências e decisões pendentes

`issue25-r2-css.json`: atribuição completa, fontes LF, duplicações e modelos. `issue25-r2-ignorados.json/.md`: todos os70 SKIP associados a arquivo/linha/guard. `issue25-r2-datas.json` e `issue25-r2-proposta-datas.md`: mapa lexical de49 arquivos/138 candidatos e proposta curada; candidato não é alteração obrigatória. `issue25-r2-previas.json`: nove HTML HTTP200 depois de reativar seis servidores fictícios; não valida DOM/fluxo.

Decisões requeridas antes de correções: quais consolidações CSS merecem protótipo frente ao ganho pequeno; autorizar correção conjunta meta/gestos/touch-action e configuração nativa de zoom, com testes instalados; autorizar fixture de profiling real; aprovar política de datas completas/competências/nativos e documentos antigos. Nenhuma dessas autorizações está presumida. #25 permanece aberta/Em andamento; Free9/QA10 preservados, sem push/merge/deploy/publicação/AAB.
