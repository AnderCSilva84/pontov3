# Ponto Free físico — pré-checagem, 18/11/2026

## Conferência concluída

Android conectado por USB. Leitura remota exclusiva da fixture fictícia previamente autorizada confirmou titular/vínculo/perfil corretos, grupo ativo e comercialmente habilitado, sem documento de direito pago. Seleção confirmada: Teste func1 e Teste func2.

Existe agora um local ativo; ambos os funcionários têm uma referência de local autorizado. Isso supera a ausência de locais do último inventário27. Não comprova que o GPS atual do aparelho esteja dentro do raio: essa validação depende da execução física.

Três funcionários ativos preservados: func3 permanece fora da seleção e sem local autorizado. Zero jornadas abertas e zero registros antes do ensaio. Nenhuma escrita remota, alteração de seleção/local, ativação de gate ou marcação nesta pré-checagem. Coordenadas e identificadores privados não publicados. Evidência local ignorada: `output/qa60-preflight.json`.

## Execução aguardando o aparelho

Solicitado ao titular abrir a edição atualizada pela Play, entrar na conta fictícia já combinada e confirmar se aparece o terminal Free para func1/func2. Não solicitar senha no chat. Até o retorno, não marcar como homologados disponibilidade/GPS/entrada/intervalo/retorno/saída, limites, repetição ou ausência de conexão.

Ordem: confirmar terminal e bloqueio sem confirmação individual; validar GPS/local; executar sequência de func1 e func2; conferir autoria/horários/registros no backend; validar seleção máxima de dois, recusa de novo cadastro e bloqueios em ensaios controlados. Preservar terceiro/histórico; não fabricar GPS nem simular marcações com Admin SDK. Teste de repetição precisa provar mesmo operacaoId, não apenas cliques sucessivos.

Sem mudança funcional ou suíte repetida. Backend valida titular e funcionário separadamente, utiliza relógio do servidor e recibo transacional para impedir duplicação. A existência do local no banco não substitui esse percurso físico. #9/#16 seguem Em andamento; banco da Play não é dependência deste ensaio Free.

## Primeira marcação física — 18/11/2026

Titular localizou o terminal na seção **Ponto**, corrigindo a orientação anterior de Gestão, e informou entrada confirmada. Leitura independente do backend confirmou Teste func1, ENTRADA em18/11/2026 às18:30 (Fortaleza), status confirmado, origem terminal_titular, autor titular e autoria coerentes, local/GPS presentes. Coordenadas/IDs omitidos. Um registro e uma jornada aberta, sem outras marcações. Evidência local qa60-marcacoes.json.

Disponibilidade e entrada com GPS/local aprovadas neste cenário. Bloqueio antes da confirmação individual não observado; não aprovado. Próximo: intervalo, retorno e saída de func1, depois func2; limites/rejeições/repetição ainda pendentes. Nenhuma marcação pelo agente ou mudança de código/deploy/cobrança. #9/#16 atualizadas; V6 parcial.

**Intervalo confirmado:** titular informou confirmação; leitura backend18/11 encontrou SAIDA_INTERVALO de func1 às18:32, entrada18:30 preservada. Dois registros com autoria do titular/local/GPS coerentes; retorno e saída ainda nulos. Jornada aberta em intervalo; próximo Retornar do intervalo. Projects #9/#16 atualizado, sem escrita pelo agente ou nova suíte.

**Retorno confirmado:** leitura backend18/11 confirmou ENTRADA_INTERVALO de func1 às18:34, entrada18:30 e intervalo18:32 preservados. Três registros com autoria do titular/local/GPS coerentes; saída nula. Próximo Registrar saída, depois func2. Projects #9/#16 atualizado; V6 parcial, sem escrita pelo agente ou nova suíte.

**Jornada func1 encerrada:** backend18/11 confirmou saída18:35, com entrada18:30/intervalo18:32/retorno18:34 preservados. Quatro registros confirmados, origem terminal_titular/autoria/local/GPS coerentes. Sequência física de func1 aprovada; func2, limites e rejeições/repetição continuam pendentes. Projects #9/#16 atualizado. Próximo selecionar func2 e conferir horários independentes antes da entrada.

**Func2: isolamento/checkbox e entrada:** titular confirmou horários vazios ao trocar para func2 e botão desabilitado até marcar a confirmação do nome. Proteção antes da confirmação individual agora aprovada por relato físico. Backend18/11 confirmou entrada de func2 às18:37, com origem/autoria/local/GPS coerentes; func1 permaneceu encerrado18:35 com quatro horários preservados. Cinco registros/duas jornadas independentes, só func2 aberto. Próximo iniciar intervalo de func2. Projects #9/#16 atualizado, V6 parcial.

**Intervalo func2:** backend18/11 confirmou SAIDA_INTERVALO às18:40, entrada18:37 preservada e retorno/saída nulos. Origem terminal_titular/autoria/local/GPS coerentes; func1 intacto, seis registros/duas jornadas independentes. Próximo Retornar do intervalo de func2. Projects #9/#16 atualizado; V6 parcial, sem escrita pelo agente.

**Retorno func2:** backend18/11 confirmou ENTRADA_INTERVALO às18:41, com entrada18:37/intervalo18:40 preservados e saída nula. Origem/autoria/local/GPS coerentes; func1 encerrado intacto. Sete registros/duas jornadas independentes, só func2 aberto após retorno. Próximo Registrar saída de func2. Projects #9/#16 atualizado, V6 parcial, sem escrita pelo agente.

## Resultado consolidado das duas sequências

Backend18/11 confirmou saída de func2 às18:42. Func1:18:30→18:32→18:34→18:35; func2:18:37→18:40→18:41→18:42. Oito registros confirmados, dois dias independentes, nenhuma jornada aberta; origem terminal_titular/autoria/local/GPS coerentes em todos. Isolamento visual e checkbox aprovados por relato físico do titular. Não comprova idempotência por mesmo operacaoId nem rejeições de GPS/conexão/raio/cota. Ponto pago continua pendente. Próximo: confirmar botão Jornada encerrada desabilitado, depois terceiro fora da seleção e limite de dois, sem arquivar/excluir funcionários. #9/#16 atualizadas; V6 parcial, sem alteração funcional/deploy/cobrança.

**Bloqueio após encerramento aprovado:** titular confirmou func2 exibindo Jornada encerrada e botão desabilitado após saída, sem tentativa adicional. Checkbox vigente nas #9/#16 atualizado em18/11. Próximo selecionar func3 fora da seleção e conferir bloqueio mesmo após confirmação individual; não trocar seleção nem arquivar/excluir. Nenhuma nova leitura/escrita remota nesta confirmação visual.

**Terceiro fora da seleção:** titular confirmou botão de entrada desabilitado ao selecionar func3 no ensaio solicitado, sem alterar seleção salva. Bloqueio visual aprovado por relato; texto fora da seleção não confirmado explicitamente. Checkboxes vigentes #9/#16 atualizados. Próximo conferir expansão Funcionários autorizados para novas entradas (2/2), com func1/func2 marcados e checkbox de func3 bloqueado. Sem nova marcação ou leitura remota nesta confirmação.

**Seleção2/2 aprovada:** titular confirmou comportamento solicitado: func1/func2 marcados, func3 desmarcado/bloqueado enquanto dois selecionados; nenhuma alteração da seleção salva. Checkboxes #9/#16 atualizados. Recusa de cadastro é teste distinto: uso remoto inicial3ativos acima da cota2 intencionalmente preservado; próximo tentar nome fictício QA Limite Free pelo formulário do terminal e verificar resource-exhausted/nenhuma criação. Sem mudar código para validar esse comportamento.

**Cota de cadastro aprovada no cenário com excedente preservado:** titular informou mensagem de limite2 ao tentar QA Limite Free. Leitura independente posterior confirmou exatamente os três funcionários originais ativos, nenhuma criação, seleção func1/func2 preservada,1local ativo,8registros e0jornadas abertas. Não concluir que havia somente2cadastros: fixture inicial tinha3ativos, excesso legado intencional. Checkboxes #9/#16 atualizados.

**Limite da rodada:** sequências completas/isolamento/autoria/local aceito/checkbox/encerramento/terceiro e cota aprovados. Rejeições GPS/fora do raio/conexão, repetição pelo mesmo operacaoId e ponto pago continuam pendentes. As duas jornadas do dia estão encerradas; não apagar marcações, reabrir manualmente ou falsificar relógio/GPS para produzir nova entrada. Ensaios físicos negativos exigem nova jornada elegível/cenário dedicado preparado. Sem alteração funcional, deploy ou cobrança.
