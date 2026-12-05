# #24 — primeiro módulo: Tarefas

01/12/2026. Branch/worktree `ds2/issue-19-baseline` / `.worktrees/ds2-issue19`, base `e35171c`. Issue24 consultada. Titular aprovou visualmente Gestão nesta autorização; pendências funcionais/runtime #19–#23 permanecem registradas. Escopo desta rodada: **somente Tarefas**. Alimentação e demais módulos aguardam aprovação; #25 não iniciada.

## Alterações

- Reutilizados Accordion, Button, Card, Input, LoadingState, EmptyState e Feedback das #20/#21. Agenda mantém Segmented existente (já delega à primitive padronizada).
- Criação semanal/avulsa, gerenciamento por dia e rotina usam expansores com mesma marcação nativa details/summary. Formulários permanecem montados sob details, sem novo estado de abertura/listener. Botões de criação explicitamente type=submit, mesmo onSubmit original e disabled durante salvamento.
- Horários programados usam Card. Agenda passa a usar Input associado ao label da data, LoadingState e EmptyState; erros usam Feedback danger sem mudar mensagem/condição. Conclusão, progresso, filtros Hoje/Semana/Mês, calendário e edição mantêm handlers e condições.
- Densidade restrita a `.tarefas-corporate`: cards, agenda, listas, contadores, ações e formulários compactos; grade de criação com duas colunas onde cabe e uma no mobile; rolagem local na faixa da semana. Tokens semânticos substituem a apresentação dos contadores nesse escopo. Não adicionados seletores globais/important ou dependências.
- Modal de edição e hook de foco preservados. PratosDia de produção não modificado: sua evolução pertence à etapa posterior de Alimentação. Nenhuma mudança em cadastro, exclusão, conclusão, idempotência, recorrência, calendário de domínio, permissões ou contratos de serviços.

Teste AST compara funções nomeadas de operação e todos os handlers JSX com e35171c. Tarefas/AgendaTarefas e renderGrupoDia são excluídos da comparação integral de corpo porque contêm a apresentação migrada; seus handlers continuam comparados. SSR e análise de código não equivalem a validar persistência real/teclado/Android.

## Prévia real, sem serviços

**Depois:** http://127.0.0.1:5210/docs/design-system/tarefas-preview.html

**Antes:** http://127.0.0.1:5211/docs/design-system/tarefas-preview.html

Servidores deixados ativos em loopback. Entradas retornaram HTTP200 com interop ReactDOM otimizado (a correção anterior de createRoot foi reaproveitada); não se declarou renderização visual.

Prévia monta Tarefas e AgendaTarefas reais. Imports de serviços/Firestore são interceptados exclusivamente na configuração documental; snapshots são locais, com duas tarefas semanais e duas avulsas fictícias, uma já concluída, data da fixture em America/Fortaleza. PratosDia substituído por stub apenas na prévia para não carregar outro módulo/serviços. Não há conta real, foto, geolocalização, leitura Firestore ou chamada Functions. Todas as escritas/cadastro/conclusão/exclusão lançam erro de operação bloqueada; não simular salvamento real bem-sucedido.

Controles da fixture: perfil admin/funcionário/consulta; links para `?estado=conteudo`, `?estado=vazio`, `?estado=carregando`, `?estado=erro`. O estado concluído vem do registro fictício sem executar operação. Calendário/seleção de data/expansores e edição de texto usam a tela real; destinos da BottomNav apenas aparecem no banner, sem carregar outros módulos.

Antes lê somente Tarefas.jsx, AgendaTarefas.jsx e tarefas.css de e35171c em memória, usando as mesmas fixtures/demais tokens. Caches e HMR separados. Comparação pressupõe mesma data, perfil, estado, largura/zoom e scroll; não é screenshot Android homologada.

Reiniciar em dois terminais, raiz da worktree:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/tarefas-preview.config.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/tarefas-preview.config.mjs --mode before-preview
```

## Inspeção solicitada ao titular

1. Comparar antes/depois em390px e1440px, depois320/768/1024 e zoom200%. Conferir agenda, nome longo, estados, último cartão e ações sem corte.
2. Alternar Hoje/Semana/Mês, selecionar datas, abrir rotina/gerenciamento por dia e os dois formulários. Conferir totais/legibilidade e que expansores não escondem ações necessárias.
3. Como administrador, abrir Editar e fechar por botão/Escape; Tab/Shift+Tab e foco/restauração devem ser conferidos. Como funcionário/consulta, verificar ausência da criação/edição não autorizada e controles de conclusão desabilitados quando cabível.
4. Conferir Vazio/Carregando/Erro pelos links. Escritas estão bloqueadas: não tratar erro de fixture como defeito do backend; aprovação de persistência real depende de homologação própria.
5. Capturar antes/depois no mesmo estado/largura e registrar aceite ou ressalvas antes de Alimentação. Não produzir novo AAB para isso.

## Verificações

- **15 testes direcionados aprovados, zero falhas/ignorados:** três do módulo (SSR/gates, agenda carregando/vazio, AST de handlers/funções), cinco de primitives e sete de roles. Não repetida suíte extensa.
- ESLint existente aprovado. Build web compras-test e build isolado da prévia aprovados; aviso anterior pushNativo estático/dinâmico preservado. Nenhuma dependência instalada.
- Serviços, Functions, roles/rotas, hook de diálogo e PratosDia idênticos à base, conferidos por git diff. QR/offline/PDF/cálculos/cobrança não alterados nem re-homologados por esta mudança visual.
- Logs locais ignorados: output/issue24-tarefas-tests.log, issue24-tarefas-lint.log, issue24-tarefas-build.log, issue24-tarefas-preview-build.log e issue24-tarefas-http.json. Saídas em output/issue24-tarefas-build/preview, sem publicação.
- Sem nova medição visual automatizada: ausência de screenshot, geometria/overflow/contraste computado, foco real, zoom ou teste físico nesta rodada. Disponibilidade HTTP/SSR não substitui aceite visual. Limitações anteriores da ferramenta/pendências de homologação mantidas.

```powershell
& ../../node_modules/node/bin/node.exe --test tests/tarefas-corporate.test.mjs tests/ui-primitives.test.mjs tests/roles.test.js
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue24-tarefas-build
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --config docs/design-system/tarefas-preview.config.mjs
```

Atendidos para o primeiro módulo: implementação/reuso, apresentação compacta, estados e fixtures comparáveis, testes dirigidos/lint/build. Pendentes: aprovação visual, screenshots comparativas e regressão funcional/runtime apropriada. Cartão #24 em **Em andamento**, pois os demais módulos não foram executados. Não marcar aceite integral nem encerrar #24.

Free9/QA10 preservadas. Sem push, merge, deploy, publicação, AAB, alteração de Firebase/Functions/Rules, cobrança ou cotas. **Aguardar aprovação de Tarefas antes de Alimentação; não iniciar #25.**
