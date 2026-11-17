# Falha real de gravação da ficha — 16/11/2026

## Cenário e resultado

Android debug separado, Firebase local demo-ap1303, conta Prata e funcionários fictícios. Agente operou o aparelho por USB conforme autorização existente. Aplicativo Play e dados remotos preservados.

Na ficha de Ana, selecionado Cuidadora QA, percorridas as etapas até Revisão. Consulta somente leitura confirmou que o cargo anterior continuava salvo. Removido temporariamente apenas o encaminhamento USB da porta5007 (Functions); Auth9098 e Firestore8877 permaneceram conectados. Ao tocar Salvar, a chamada real falhou: nenhum sucesso/encaminhamento foi mostrado, o rascunho Cuidadora QA permaneceu na revisão e o banco manteve o cargo anterior. O encaminhamento5007 foi restaurado em finally.

Após restabelecer a conexão, nova tentativa pela interface mostrou Alteração confirmada com sucesso e a consulta confirmou Cuidadora QA no documento. Após atualização do APK, reabertura da etapa Contrato mostrou Cuidadora QA: atribuição e persistência homologadas no debug com backend local. No APK anterior à correção desta rodada, o cargo legado com espaço final também apareceu selecionado corretamente; compatibilidade da opção explícita reinspecionada.

## Achado e correção

O erro existente em Financeiro ficava antes da ficha inteira. Na tela longa de Revisão, quem tocava Salvar não via o erro sem voltar várias telas para cima. FichaFuncionario agora mantém falhaAoSalvar e apresenta um aviso role=alert imediatamente antes dos botões. Não altera o rascunho nem considera a operação concluída. O estado é limpo ao editar e ao começar outra tentativa; a confirmação continua condicionada ao retorno verdadeiro de onSalvar, que aguarda o backend.

Lint e diff-check passaram. Vite mobile USB concluiu o build; Capacitor sincronizado e Gradle assembleDebug BUILD SUCCESSFUL. Stamp demo-ap1303/emuladores/loopback conferido. Configuração FCM restaurada após compilação; install -r retornou Success para o pacote debug.

No APK final, repetida a interrupção real de Functions, com a ficha já salva: o novo aviso apareceu junto a Salvar, sem confirmação indevida. Banco permaneceu com Cuidadora QA e porta5007 foi novamente restaurada. A nova tentativa final não foi certificada: o aplicativo deixou o primeiro plano e a guarda de captura recusou a imagem; ao acordar o aparelho, o Escritório estava na aba Folha. Não atribuir causa nem afirmar homologação de suspensão/retomada. Recuperação com nova tentativa está comprovada no APK imediatamente anterior ao ajuste visual, conforme percurso acima.

## Evidências e limites

Capturas locais em output/issue16-falha-gravacao-inicial.png e issue16-falha-gravacao-final.png; logs issue16-falha-build.log, issue16-falha-sync.log e issue16-falha-apk.log. Não publicar capturas das fichas ou identificadores pessoais. A pasta capturas-ui traz relatório sem PNG aprovado, e não foi usada como evidência de aceite.

Sem deploy, push, AAB, publicação, ativação comercial ou cobrança. Não houve teste de negativa do servidor por permissão nesta rodada; o cenário é indisponibilidade real da chamada de gravação, não mock. Suspensão/retomada, PDF, notificação, ponto físico com local autorizado e edição PWA/Play permanecem pendentes. Catálogo de cargos ainda exige publicação coordenada futura de cliente/Function/Rules, conforme roteiro35.

## Ordem de execução

Atualização posterior: roteiro37 confirmou retomada curta com processo mantido e nova tentativa bem-sucedida no APK final. Supera essas duas pendências específicas deste relato, sem certificar morte do processo/suspensão prolongada ou explicar a ocorrência anterior.

Manter #16 Em andamento até os testes essenciais restantes. Depois #12 → #9 → #7. Não repetir os aceites já obtidos de datas, rascunho/cancelamento/descarte e encaminhamento. Atualizar resumo e checkboxes no Projects a cada rodada.
