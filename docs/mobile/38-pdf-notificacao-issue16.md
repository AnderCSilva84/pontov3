# PDF e notificação — 16/11/2026

## Correções

Inspeção de exportarReciboFinanceiro revelou nomes e endereço fixos usados por todos os grupos. Removidos dos três modelos (comum, contracheque e especial): empregador usa empregadorNome do registro ou Não informado; funcionário usa funcionarioNome ou Não informado; endereço do recibo comum usa endereco do registro ou Não informado. Não presumir que administrador/grupo representa o nome legal do empregador. Cadastro e persistência completos dessa identificação ainda precisam de definição; registros sem esses campos ficam explicitamente incompletos, sem dados de outra pessoa.

Ao abrir recibo, executar emitia Alteração confirmada com sucesso embora não houvesse gravação. Adicionada opção avisar, padrão true para operações existentes; abrirRecibo passa false. Erros e estado ocupado continuam tratados. Ajuste final revisado por lint/build; o modal físico observado antes dele ainda mostrou o aviso antigo. Não afirmar reinspeção física específica da ausência do toast na compilação final.

## Testes

25 testes JS aprovados, zero falhas/ignorados: identidade dos três PDFs com jsPDF/autoTable reais, isolamento/entrega PDF e ciclo push. Teste de identidade não carrega a imagem de marca no Node; verifica bytes PDF e nomes fornecidos/ausentes. Lint inicialmente acusou import de Buffer ausente no teste; corrigido, repetição passou. Build mobile e assembleDebug aprovados; APK corrigido instalado na variante separada. Nenhuma mudança Functions/Rules.

Na interface real Android debug com Firebase local demo-ap1303: criado registro fictício qa_pdf16 de R$120, aberto Escritório → Comprovantes → Novembro → Abrir. Modal mostrou Abrir/Salvar/Compartilhar e Android abriu seletor de leitores. Não houve envio, pagamento real, salvamento externo ou aceite visual no leitor de terceiros: as tentativas de seleção não produziram evidência suficiente.

Teste instrumentado PdfVisualizacaoTest renderizou no Android uma fixture do gerador real: uma página, imagem legível e sem cortes neste caso curto. Fixture versionada androidTest/assets/recibo-qa.pdf, reproduzível com node scripts/gerar-recibo-qa.cjs, exclusivamente fictícia e sem logo (Image indisponível no Node). Imagem inspecionada output/issue16-pdf-render-android.png. Isso não equivale ao percurso completo no leitor externo, PWA, contracheque extenso ou todos os modelos renderizados.

Execuções anteriores instrumentadas falharam: comando amplo incluiu dependência duplicada de plugins; comando restrito não encontrou cache da fixture após preparação Gradle. Teste corrigido para asset independente de cache. Execução final manual am instrument: OK (1 test). Não tratar as primeiras falhas como aprovação. Gradle connected removeu o pacote debug e sua sessão; reinstalado debug e APK androidTest manualmente. Login Prata local refeito e tela autenticada reinspecionada. Pacote Play e dados Firebase locais preservados. Nas próximas rodadas preferir assembleDebugAndroidTest + instalação manual + am instrument, evitando connected para não remover a variante usada na homologação.

## Notificação

APK demo tem stamp emuladores/demo-ap1303 e não inicializa FCM; PushEstado.configurado recusa essa combinação. Não alterar guardas nem forjar recebimento para obter aprovação visual. Os testes de contrato/ciclo passaram, mas entrega remota, visual da bandeja, toque e retorno ao contexto ainda não foram homologados. Usar candidata do ambiente dedicado com FCM correspondente e conta/grupo de teste na próxima rodada de push; sem ativar assinaturas ou publicar em produção. Nenhuma notificação foi enviada nesta rodada.

## Pendências e entrega

#16 Em andamento. Marcar apenas identidade removida, testes JS, modal/seletor e renderização instrumentada da fixture como concluídos. Manter PDF integral/PWA e notificação física abertos. Revisar cadastro da identidade do empregador antes de emitir documentos completos; ausência atual é explícita. Depois completar ponto com local autorizado e demais critérios; ordem #12 → #9 → #7 preservada.

Sem push, deploy, AAB, publicação ou cobrança. Configuração FCM restaurada após builds demo. Logs locais issue16-pdf-notificacao-testes.log, issue16-pdf-build.log, issue16-pdf-apk.log e issue16-pdf-instrumentado*.log registram as tentativas; capturas de fichas não são publicadas. Alterações do usuário em .gitignore e scripts/capturar-ui-android.ps1 preservadas.
