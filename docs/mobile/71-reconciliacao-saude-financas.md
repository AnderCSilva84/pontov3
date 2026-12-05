# Reconciliação de saúde e finanças — 21/11/2026

**Atualização72:** titular aprovou as duas propostas; respostas salvas e reabertas na Play. Saúde resumida ao limite de250caracteres. Resultado e textos efetivos em [72-declaracoes-aprovadas-salvas.md](72-declaracoes-aprovadas-salvas.md). A espera por aprovação descrita abaixo é histórica.

## Resultado técnico

Revisão delimitada da pendência70, sem alteração do aplicativo, build, deploy ou resposta salva na Play. `git diff 1624c01 -- src public` não mostrou mudanças: os caminhos examinados correspondem ao cliente preservado da candidata9.

| Evidência no código | Consequência para a declaração |
| --- | --- |
| `vite.config.js`: modo mobile-release substitui Lembretes por LembretesGerais, restringe serviços a receitas culinárias e rejeita módulos clínicos no bundle | Não declarar que o Android oferece controle de medicamentos, posologia ou acompanhamento de tratamentos |
| `src/pages/LembretesGerais.jsx`: reutiliza Tarefas; `src/services/receitasLoja.js`: apenas operações culinárias; push da loja descarta cuidados | O módulo completo de cuidados do PWA não deve ser anunciado como função Android |
| `src/components/ComprasModulo.jsx`: cadastro de farmácia permite princípio ativo e dosagem/concentração; textos/documentos podem conter dados sensíveis | A retirada do módulo clínico não comprova ausência de tratamento de informações de saúde |
| `src/App.jsx`: histórico contábil e comprovantes continuam acessíveis pelos papéis autorizados; `src/pages/HistoricoContabil.jsx` consulta financeiro, folhas e documentos e permite exportar | Bloquear novas operações do Escritório no Free não elimina todo o escopo financeiro |
| `src/components/AcessoRecurso.jsx`: o bloqueio do Escritório oferece consulta/exportação de histórico | Não usar o bloqueio do plano como prova de ausência de recursos financeiros |

## Referências atuais e interpretação

A [orientação oficial de saúde](https://support.google.com/googleplay/android-developer/answer/14738291?hl=en) abrange recursos de saúde e acesso a dados de saúde para funções não clínicas. Nossa interpretação é que declarar ausência absoluta não representa adequadamente o conteúdo residual identificado. A opção Outro foi observada no formulário atual da Play; nenhuma seleção foi alterada.

A [orientação oficial financeira](https://support.google.com/googleplay/android-developer/answer/13849271?hl=en) inclui a opção Outro. Nossa proposta usa essa opção para descrever o escopo administrativo remanescente, sem classificar o aplicativo como banco, credor ou carteira. Isso é uma interpretação fundamentada, não confirmação de enquadramento ou aprovação pelo Google.

## Proposta concreta para aprovação do titular

**Saúde — Outro:**

> Aplicativo administrativo. A edição Android não oferece controle de medicamentos, posologia, tratamentos ou confirmação de cuidados. Permite listas de compras de farmácia e dados de identificação dos produtos, além de textos e documentos inseridos pelos usuários, que podem conter informações de saúde. O PWA separado mantém recursos de cuidados com acesso autorizado na mesma base. Não realiza diagnóstico nem prescrição.

**Recursos financeiros — Outro:**

> Gestão administrativa de registros de compras, folha de pagamento, pagamentos e comprovantes. O Free bloqueia novas operações do Escritório contábil, preservando consultas e exportação de históricos autorizados. O aplicativo não movimenta dinheiro, concede crédito, oferece carteira digital, transferência bancária ou investimentos. Planos pagos permanecem indisponíveis para contratação nesta etapa.

Os textos descrevem o produto disponível, incluindo dados preservados. Registrar adiantamentos salariais não transforma o aplicativo em fornecedor de crédito nem autoriza selecionar categorias de empréstimo por esse nome.

## Estado e próxima ação única

- Revisão técnica concluída; identificada a razão para ajustar as duas respostas atualmente salvas como ausência de recursos.
- Propostas prontas; aguardam aprovação explícita do titular antes de salvar na Play. Nenhuma resposta dessas declarações foi alterada nesta rodada.
- Após aprovação, salvar as duas declarações e conferir o resultado e eventuais exigências apresentadas pela Console. Não afirmar que Outro garante dispensa de requisitos de conta ou aprovação.
- Navegação das contas demo no Android permanece como próxima validação específica. Não repetir ponto67, credenciais68/70 ou capturas69.
- Modernização visual adicional fica para a primeira atualização após o lançamento, por decisão do titular. Refino existente da9 preservado; nenhum novoAAB para estética.

## Aprendizado no código

Um bloqueio de interface não retira automaticamente um recurso do produto: a rota de histórico pode continuar consultando a mesma informação. Já os aliases de build da edição Android realmente substituem módulos antes de gerar o aplicativo. Por isso, a declaração foi confrontada tanto com as rotas acessíveis quanto com a configuração do build, em vez de inferida só pelo nome do plano.
