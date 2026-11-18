# Ponto Free físico — pré-checagem, 18/11/2026

## Conferência concluída

Android conectado por USB. Leitura remota exclusiva da fixture fictícia previamente autorizada confirmou titular/vínculo/perfil corretos, grupo ativo e comercialmente habilitado, sem documento de direito pago. Seleção confirmada: Teste func1 e Teste func2.

Existe agora um local ativo; ambos os funcionários têm uma referência de local autorizado. Isso supera a ausência de locais do último inventário27. Não comprova que o GPS atual do aparelho esteja dentro do raio: essa validação depende da execução física.

Três funcionários ativos preservados: func3 permanece fora da seleção e sem local autorizado. Zero jornadas abertas e zero registros antes do ensaio. Nenhuma escrita remota, alteração de seleção/local, ativação de gate ou marcação nesta pré-checagem. Coordenadas e identificadores privados não publicados. Evidência local ignorada: `output/qa60-preflight.json`.

## Execução aguardando o aparelho

Solicitado ao titular abrir a edição atualizada pela Play, entrar na conta fictícia já combinada e confirmar se aparece o terminal Free para func1/func2. Não solicitar senha no chat. Até o retorno, não marcar como homologados disponibilidade/GPS/entrada/intervalo/retorno/saída, limites, repetição ou ausência de conexão.

Ordem: confirmar terminal e bloqueio sem confirmação individual; validar GPS/local; executar sequência de func1 e func2; conferir autoria/horários/registros no backend; validar seleção máxima de dois, recusa de novo cadastro e bloqueios em ensaios controlados. Preservar terceiro/histórico; não fabricar GPS nem simular marcações com Admin SDK. Teste de repetição precisa provar mesmo operacaoId, não apenas cliques sucessivos.

Sem mudança funcional ou suíte repetida. Backend valida titular e funcionário separadamente, utiliza relógio do servidor e recibo transacional para impedir duplicação. A existência do local no banco não substitui esse percurso físico. #9/#16 seguem Em andamento; banco da Play não é dependência deste ensaio Free.
