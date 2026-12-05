# Candidata Play QA 8 assinada — 18/11/2026

## Resultado

Conferida ao vivo a lista completa de pacotes do AP1303 na Play Console: códigos 7, 6, 5, 4, 3, 2 e 1. Maior código 7; candidata local gerada com código 8, nome 1.0.0 e pacote `br.dev.acstech.ap1303`. Nenhum upload, lançamento, instalação, ativação de produto/gate ou compra nesta rodada. Código 8 ainda não consumido na Play; reconferir antes do envio se houver outro upload.

Artefato: `output/Ta-no-Ponto-8-1.0.0-Play-QA.aab`, 10.520.831 bytes. SHA-256: `ad646d3a602eabab6ac1d8b564ac6d8008019284a1bb700af9a6b13041f52d1a`. Evidência sanitizada: [58-verificacao-candidata-qa.json](58-verificacao-candidata-qa.json).

## Código e motivo

`scripts/android-assinatura-local.ps1` ganhou `qaValidar` e `qaBundle`. A primeira opção executa o validador específico QA; a segunda chama somente `:app:bundlePlayQa`, com opt-in QA e assinatura explícitos. A senha DPAPI existente entra apenas nas variáveis do processo e é removida no `finally`; nenhuma chave nova foi criada. As opções release/debug anteriores e seus bloqueios foram preservados. QA não usa a dispensa `ap1303ArtefatoLocal`.

Configurações locais ignoradas registram código 8 e prontidão QA baseada nos roteiros47/57 e na autorização de preparar esta candidata. `comprasTesteAprovadas` é requisito local da variante de testes: não ativa gates remotos, produtos ou uma sessão de compra. Backend/grupo foram validados para consulta e reserva no roteiro57; isso não aprova compra, entrega de direitos ou ciclo completo. Não versionar configuração privada, credenciais, assets gerados ou AAB.

O preparador existente reconstruiu assets separados em `src/playQa/assets`, com fingerprint da fonte atual e Firebase final, sem emuladores nem navegação remota. A flag nativa de compra está `true` exclusivamente nesta candidata QA explícita; o padrão debug/release continua `false`. Uma flag local não concede direito: backend continua exigindo grupo e gates autorizados. Esta candidata não deve ser promovida à produção.

## Verificações realizadas

- Cinco testes do validador QA aprovados: exigências explícitas, fingerprint, isolamento público/QA e rejeição de código consumido/emuladores/assinatura debug.
- Sintaxe PowerShell e `git diff --check` aprovados.
- Validador QA com assinatura e `bundlePlayQa` aprovados, incluindo lint vital. Build Gradle: 198 tarefas, 88 executadas e 110 atualizadas.
- Bundletool 1.18.1 validou a estrutura e extraiu manifesto com pacote/versão corretos, Billing 9.1.0, `usesCleartextTraffic=false` e sem `debuggable=true`.
- Jarsigner retornou `jar verified`; certificado SHA-256 corresponde à chave de upload aprovada. Avisos de certificado autoassinado, ausência de timestamp e ordem de entradas no JarInputStream foram preservados no log. Uma segunda conferência com `JarFile` leu e verificou criptograficamente todos os 609 payloads com o certificado esperado, sem payload não assinado.
- Configuração e stamp foram extraídos do próprio AAB e conferidos; não só dos arquivos-fonte.
- Leitura remota independente: cinco gates `false`, zero grupos permitidos, nenhum direito na fixture; reserva anterior existe, mas expirou. Nenhuma escrita remota nesta rodada.

O primeiro build Vite foi impedido pelo sandbox ao ler diretório ancestral; repetição autorizada fora dessa restrição passou. Não houve alteração de guardas para contornar a falha. Gradle mantém aviso de deprecações para futura versão 9; não foi atualizado nesta rodada. Não foi repetida a suíte geral anterior para atribuir cobertura que esta mudança não exige.

## Próxima ação

Revisar e enviar este AAB somente ao teste interno, com reconferência do código disponível e da situação externa da Play. Depois, preparar sessão controlada com conta licenciada/produtos e gates restritos para homologar compra fictícia → API → direito/cota → ACK/RTDN, além dos demais estados. Compra real, Mercado Pago, migração e regressão integrada continuam pendentes. Sem novo deploy das Functions56 ou publicação de Rules/frontend nesta rodada. #7/#9/#12 seguem Em andamento; #14 cancelada.

Logs privados/gerados ficam em `output/qa58-*`; nenhum identificador de conta ou grupo foi publicado.
