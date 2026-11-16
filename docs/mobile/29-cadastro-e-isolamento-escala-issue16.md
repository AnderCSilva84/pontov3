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
