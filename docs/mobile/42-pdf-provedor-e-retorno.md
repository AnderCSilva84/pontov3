# PDF: provedor Android e retorno — 17/11/2026

## Resultado

- [x] Abrir PDF no Android debug → Visualizador de PDF do Drive → recibo inteiro legível → Voltar → modal → Fechar → mesmos comprovantes de Ana fictícia, novembro/2026 e R$ 120,00. Sessão preservada.
- [x] Chrome desktop local: prévia real → Fechar → mesma funcionária, mês expandido e recibo, sem confirmação indevida de gravação observada.
- [x] Compilar APK debug e APK de teste; instalar com `adb install -r`; executar manualmente a instrumentação: `OK (1 test)`.

Ambiente exclusivo de teste: demo-ap1303, Firebase local, pacote br.dev.acstech.ap1303.dev. Pacote Play preservado. O titular autorizou especificamente o recibo fictício no leitor Drive após bloqueio da revisão automática por possível processamento Google. Não foram usadas ações de compartilhar, enviar ou adicionar ao Drive.

## Problema e correção no código

O manifesto declarava dois provedores com a mesma classe AndroidX FileProvider, mas autoridades diferentes: `.fileprovider` e `.pdfprovider`. Logs reais mostraram SecurityException por autoridade diferente e falha do leitor ao abrir o descritor. Um PDF com bytes corretos não garante que outro aplicativo possa recebê-lo.

Foi criada `PdfFileProvider`, subclasse dedicada, e somente o provedor PDF passou a usá-la no manifesto. O provedor geral do Capacitor permanece separado. Mantidos `exported=false`, permissão temporária de URI e caminho restrito de cache; a correção não torna arquivos públicos.

`PdfProviderTest` usa o ContentResolver real: confere autoridade, MIME, nome/tamanho e leitura dos bytes, além de rejeitar caminho fora do cache PDF. É um teste de transporte; a inspeção física posterior comprova a apresentação no leitor externo. Gradle assembleDebug/assembleDebugAndroidTest passou. Configuração google-services temporariamente afastada da compilação demo foi restaurada.

## Evidências e limites

Captura `output/qa-pdf-provider-corrigido-leitor.png`: logo, Empresa QA, Rua QA 123, Ana fictícia, R$ 120,00 e assinatura sem cortes. Captura final `output/issue16-android-tela-atual.png`: lista após retorno/fechamento. Log de compilação em `output/pdf-provider-build.log`. Evidências locais não são artefatos publicados.

O leitor inicialmente ficou branco e houve tentativas anteriores com anúncios/ANR em outro leitor. Após corrigir, atualizar e reiniciar apenas o leitor, o Drive exibiu o documento completo; não há novo erro de autoridade no processo conferido. Nenhum dado de aplicativo foi limpo. A conclusão supera a pendência de abertura direta dos roteiros anteriores, sem declarar todos os leitores homologados.

Durante o ensaio expirou a assinatura simulada Prata. Renovado somente validoAte por 24h no documento de assinatura da fixture qa_android_prata, com guarda de titular/plano/estado. Nenhuma assinatura comercial ou dado remoto alterado.

Salvar/cancelar e downloads já aprovados no roteiro41 permanecem válidos. PWA instalada/mobile, alerta de extração de texto do leitor Chrome e regressão da candidata seguem nos aceites de cliente/acessibilidade/entrega. Próxima frente funcional: V3, notificação real FCM, depois V4/V5. #16 permanece Em andamento.

Sem push, deploy, AAB, publicação Play/PWA ou cobrança nesta rodada.
