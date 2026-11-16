# Cadastro guiado e escala por funcionário — 16/11/2026

Relato confirmado pelo titular: no Acompanhamento de ponto, os horários permanecem repetidos ao trocar de funcionário.

## O que mudou e por quê

- Ponto.jsx passa a carregar a ficha com onSnapshot e cancelar a escuta anterior. A consulta é identificada por conta, grupo e funcionário; uma resposta de outro contexto não fornece horários, cargas ou identidade à seleção atual.
- cadastroPonto.js monta os dados da seleção em conjunto. Campos ausentes recebem padrões independentes, preservando valores zero. Antes, estados separados eram atualizados condicionalmente, permitindo manter cargas do funcionário anterior. Metadados da foto foram preservados.
- FichaFuncionario.jsx organiza os campos existentes em dados pessoais, contrato, endereço/contato e revisão. Continuar não grava; Salvar aguarda a Function existente confirmar antes de oferecer jornada e locais. A navegação para etapas futuras ocorre pelo formulário para respeitar sua validação.
- Financeiro.jsx protege o rascunho contra atualizações da ficha e avisa antes de trocar funcionário, sair ou mudar de área. O encaminhamento à jornada mantém o funcionário selecionado.

## Evidências e limites

Suite geral: 384 aprovados, 67 ignorados, nenhuma falha. Build aprovado. Lint corrigido após remover importação que deixou de ser usada. Os dois testes novos cobrem troca de contexto, ficha parcial/removida, zero e erro de outra seleção. Revisão final de lint e testes direcionados registrada na rodada.

A ficha guiada permanece no Escritório contábil, com as permissões existentes. Free continua no aparelho do titular; uso do celular do funcionário permanece para planos pagos. Não foram alteradas Functions, Rules, cobrança ou dados remotos.

Pendente: confirmar na interface e no Android a troca entre dois funcionários com escalas diferentes, salvamento com sucesso/falha, preservação de rascunho e encaminhamento. Não considerar o relato fisicamente homologado só pelos testes unitários. Cadastro e jornada ainda usam telas conectadas, não uma única transação de criação integral. Exclusão de programação futura já existia; escalas vigentes/histórico continuam preservados. Regra aprovada de disponibilidade da jornada 42h não foi flexibilizada.

Sem deploy, novo AAB ou cobrança nesta rodada. #16 permanece Em andamento; caixas de implementação e validação são separadas.

## Validação de interface — rodada seguinte, 16/11/2026

Prévia local isolada: output/qa-cadastro-escala.html, com FichaFuncionario, EscalaAcompanhamento e cadastroPontoSelecionado reais; fichas, marcações, gravação e encaminhamento são simulados. Não é a página Ponto/Financeiro completa nem uma conexão com Firebase.

Observado no Chrome:

- Bruno com segunda 10:00–19:00; troca para Ana com 07:00–16:00. Consulta de segunda de Ana mostrou marcações fictícias 07:02/16:01. Carla sem escala mostrou todos os dias sem horário e não manteve o log de Ana.
- Viewport de 320px em iframe: etapas em duas colunas, campos em uma coluna; revisão e ações legíveis. A montagem inicial apenas estreitava o cartão sem alterar viewport e foi corrigida antes desta avaliação responsiva.
- Percorridas as quatro etapas com dados fictícios preservados na revisão. Sucesso simulado mostrou Cadastro salvo; continuar acionou o callback fictício de jornada/locais. Uma nova tentativa com falha simulada exibiu erro e removeu a confirmação e o botão de encaminhamento.
- Encontrado e corrigido no componente: mudança de etapa mantinha a rolagem no meio do conteúdo. Agora o título recebe foco programático e scrollIntoView somente quando a etapa muda. Reinspeção confirmou contrato, contato e revisão pelo título. Não altera validação, salvamento ou permissões.
- Prévia de 1280px aberta, mas excedeu a janela Chrome de 1058px: inspeção parcial, sem aprovação visual integral de desktop. Não foi feita homologação Android.

Pendências preservadas: página completa com callbacks reais, proteção de rascunho na integração, alternância de funcionários com Firestore/onSnapshot e retorno real de erro; viewport 390/desktop integral e aparelho Android. O estado transitório durante carregamento e respostas fora de ordem tem cobertura unitária da rodada anterior; não foi certificado visualmente nesta rodada. Sem dados remotos alterados, publicação, novo AAB ou cobrança.
