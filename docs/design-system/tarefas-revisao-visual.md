# #24 — revisão visual de Tarefas

01/12/2026. Base `1fda21a`, branch `ds2/issue-19-baseline`. Implementação técnica anterior aceita, visual **não aprovado**, conforme retorno do titular. Esta rodada substitui a proposta discreta por composição com hierarquia mais visível, sem avançar a Alimentação ou #25.

## Mudanças perceptíveis propostas

- Indicadores de total, pendentes e concluídas com ícones e superfícies azul/atenção/sucesso. **Escopo: data selecionada**, não totais globais do grupo. Total=itens.length; concluídas=itens.filter(feita).length; pendentes=total−concluídas. Mesmas listas/flags já usadas pela agenda, sem hooks ou consultas adicionais.
- Progresso personalizado com trilho/preenchimento e percentual, role=progressbar, nome acessível, aria-valuemin/max/now e texto exato de concluídas/total. Sem tarefa=0%, sem divisão por zero;100% usa sucesso. Contagem textual mantém precisão quando percentual é arredondado.
- Cartão individual por tarefa: horário em destaque com ícone, tipo separado, título/descrição legível, badge de situação e filete semântico azul/verde. Conclusão/edição continuam com os botões, condições disabled e handlers originais. Não introduzido novo campo de descrição ou novo status persistido.
- Horários programados em lista ordenada de timeline, com horário, título e data/dia. **Mantém todas as programações cadastradas**, o filtro por horário e sort originais; não finge ser agenda exclusiva da data ou calcula conclusões semanais sem dados.
- Ações de cadastro semanal/avulso destacadas por ícone, título e texto auxiliar, mantendo os formulários dentro dos expansores e seus contratos de submit.
- Distribuição agenda/planejamento em duas colunas a partir de1200px e coluna única abaixo disso; mais densidade no painel e metadados. Nenhuma alteração de largura/margem/centralização da page-shell, sidebar ou BottomNav. A observação de concentração à direita por zoom reduzido não foi tratada como defeito.
- Nova folha tarefas-corporate.css restrita a classes dentro de .tarefas-corporate. Tokens e primitives #20/#21 intactos, sem !important adicional ou dependência nova. Alterações pertencem ao código de produto compartilhado pelo app/PWA, não apenas à fixture; publicação permanece proibida nesta rodada.

## Prévias para aprovação

**Nova:** http://127.0.0.1:5210/docs/design-system/tarefas-preview.html

**Proposta anterior rejeitada visualmente (1fda21a):** http://127.0.0.1:5211/docs/design-system/tarefas-preview.html

Mesmos dados fictícios/perfis/estados. Antes agora lê a proposta anterior de1fda21a, em vez do baseline original e35171c. Servidores/caches/portas preservados. HTTP200 e presença do novo workspace/timeline apenas no servidor atual conferidos. Isso verifica a fonte servida, não a renderização.

Atualizar com Ctrl+Shift+R caso haja aba antiga aberta. Comparar em zoom100%, mesma largura e data; depois testar zoom200%. Conferir indicadores3/2/1 no estado fictício atual (uma fixa e duas avulsas na data), Hoje/Semana/Mês, nomes longos, cards concluídos/pendentes, timeline e os dois cadastros. Alterar data pode mudar os totais; eles devem sempre refletir aquela seleção. Conferir390px e1440px inicialmente, depois320/768/1024. Nenhuma escrita real permitida nas fixtures.

Para reiniciar: mesmos comandos de tarefas-preview.config.mjs do relatório anterior, segundo servidor com --mode before-preview.

## Verificações e limites

-16 testes direcionados aprovados, zero falhas/ignorados: testes anteriores mais indicadores/progresso0/parcial/100%, aria-valuetext e ausência de progress nativo. AST continua comparando funções de operação e handlers com e35171c; fontes/consultas existentes de Tarefas e Agenda não foram alteradas.
- ESLint aprovado; build web compras-test e build isolado da nova prévia aprovados. Sem suíte extensa repetida; nenhum pacote instalado. Aviso preexistente pushNativo estático/dinâmico mantido.
- Sem diff em serviços/Functions/Rules, BottomNav/nav.css, tokens/primitives #20/#21, roles/rotas ou hook do modal. Firestore continua com os mesmos listeners e cálculos já existentes; indicadores só recebem total/concluídas por props.
- Logs locais: output/issue24-tarefas-visual-tests.log, -lint.log, -build.log, -preview-build.log e -http.json.
- Tentada inspeção via habilidade Computer Use. O inventário de navegadores continuou indisponível; tentativa de controlar a janela Chrome foi interrompida pela ferramenta por não conseguir determinar a URL atual com confiança suficiente. Nenhuma interação visual ou screenshot bem-sucedida foi obtida. Não confundir testes SSR/build com homologação visual, medição de contraste/overflow ou aprovação do titular.

Pendências: aprovação visual desta revisão, capturas comparativas, responsividade/zoom/foco computados e regressão física/funcional adequada. O aceite técnico da rodada anterior permanece registrado, mas **não autoriza a expansão enquanto o visual não for aprovado**.

Free9/QA10 preservadas; sem push, merge, deploy, publicação, AAB, mudanças Firebase/cobrança ou consultas adicionais. #24 segue Em andamento e aberta. Alimentação não iniciada.
