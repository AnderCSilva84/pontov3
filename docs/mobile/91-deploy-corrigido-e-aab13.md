# Deploy corrigido e AAB13 — 04-12-2026

Autorização explícita do titular: nove Functions do lote90, projeto `ponto-app-1c55a`, gates fechados e geração13/1.1.0. Maior código12 e disponibilidade13 confirmados pelo titular na Play. Fonte `e8a472b`, branch `ds2/issue-19-baseline`.

## Implantação verificada

Hashes do lote conferidos antes do envio. Executado deploy com somente as nove entradas autorizadas, todas atualizadas e ACTIVE/Node24. Total65→65. As56 Functions fora do lote conservaram os metadados capturados, inclusive updateTime. Comparação normalizou somente a ordem dos filtros Eventarc. Identidades, limites e gatilhos das selecionadas preservados. Seis callables retornaram401/UNAUTHENTICATED com formato válido e sem login; não equivale a homologação autenticada da candidata13.

Gates privados/comerciais integralmente iguais ao snapshot anterior e fechados. Nenhuma alteração de Rules, índices, PWA ou dados financeiros. Evidências ignoradas em `output/comercial13/`: `functions-antes.json`, `functions-depois.json`, `gates-antes-privado.json`, `deploy.log`, `verificacao.json` (aprovado=true).

## Artefato entregue

- Arquivo: `output/Ta-no-Ponto-13-1.1.0-Comercial.aab`.
- Pacote: `br.dev.acstech.ap1303`; versão1.1.0/código13; release não depurável.
- Tamanho:10.740.616bytes.
- SHA256:`9BBBB199514DB36D7E9D5A6698C46AB8FA8D9B81B66D3861BD3FD6C25CA343E6`.
- Certificado upload SHA256:`d000f2d0df9ac8df6d0f1b1bcf2ea8f01c09f53e9c3dcfc837c9437691156734`.

Rotina existente reaproveitada: preparação release, validação comercial e helper DPAPI, sem exportar credenciais ou dispensar guardas. Build web8,32s; bundleRelease51s,197tarefas (21executadas/176cache); lint vital aprovado. Bundletool validou estrutura/manifesto; jarsigner confirmou assinatura; certificado corresponde ao aprovado.81assets conferidos por hash no AAB. Stamp oficial sem emuladores/host; cleartext=false e sem recurso Network Security debug. Billing nativo habilitado, ainda condicionado aos gates fechados do servidor.

Conteúdo empacotado conferido: protocolo de homologação privada comercial, CTAs aprovados nas três cores, DS2, reemissão de identificação e discriminação de adiantamentos da #30. Não se repetiu suíte já aprovada sem delta:29testes direcionados, três cenários Firestore local (runner4 incluindo contêiner), lint e build da correção foram reaproveitados do relatório90.

AAB11 e AAB12 preservados por hashes anteriores; Free9/QA10 não alterados. Alteração gerada preexistente `android/capacitor.settings.gradle` permanece fora do commit. Nenhum upload, instalação, publicação, push ou merge. Evidências do artefato em `output/comercial13/aab13-*`.

## Próxima rodada

Titular envia13 à faixa interna e atualiza pela Play preservando dados. Após confirmação de instalação/disponibilidade e autorização da janela privada, validar os mesmos CTAs/endpoints comerciais com cartão de teste, benefícios, ACK e restauração. A fixture anterior possui histórico: não apagar compra/direito para permitir outra aquisição; decidir restauração ou fixture independente autorizada conforme estado da Play. Homologação física13 pendente. Não habilitar cobrança pública nem encerrar #9/#12/#15 com base somente neste build.
