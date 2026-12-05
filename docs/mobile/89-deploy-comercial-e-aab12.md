# Implantação seletiva comercial e candidata AAB12

04-12-2026. Autorização explícita do titular: somente as nove Functions do lote86, projeto `ponto-app-1c55a`, gates fechados e preparação do AAB12. Sem upload, publicação, push ou merge. Código12 livre/maior11 confirmado pelo titular nesta rodada; versionName1.1.0 preservado.

## Implantação concluída

Fonte do lote86 conferida antes do envio:11hashes, sem divergência. `firebase deploy --project ponto-app-1c55a --only` executado com exatamente as nove entradas do manifesto. Criadas duas entradas comerciais; atualizadas sete existentes. Conclusão por volta das08:54 de04-12 (Fortaleza).

| Function | Revisão após implantação |
|---|---|
| consultarAssinatura | consultarassinatura-00005-roy |
| autorizarInicioCompraPlayTeste | autorizariniciocompraplayteste-00002-kaz |
| verificarCompraPlayTeste | verificarcompraplayteste-00003-rax |
| processarCompraPlayTeste | processarcompraplayteste-00003-buj |
| autorizarInicioCompraPlayComercial | autorizariniciocompraplaycomercial-00001-cef |
| processarCompraPlayComercial | processarcompraplaycomercial-00001-fep |
| receberRtdnPlay | receberrtdnplay-00003-qac |
| retomarRtdnPlay | retomarrtdnplay-00003-riz |
| reconhecerEntregaPlay | reconhecerentregaplay-00003-bet |

Resultado operacional:63→65 Functions, todas as nove selecionadas ACTIVE/Node24. Identidades, timeouts, limites e gatilhos existentes preservados nos campos comparados. Nova processadora usa a identidade dedicada Play já existente. As56 Functions fora do lote conservaram integralmente os metadados capturados, inclusive updateTime. Comparação normalizou somente a ordem semântica dos filtros Eventarc, sem ignorar valores/campos.

Seis callables testadas anonimamente com payload de formato válido:401/UNAUTHENTICATED esperado. Não foram enviados tokens reais nem feitas compras. Esse smoke comprova disponibilidade e barreira de autenticação, não homologa venda comercial real.

Documento privado de gates integralmente igual ao snapshot anterior: QA e comercial fechados, sem habilitação de grupo/lista. Sem Rules, índices, funções fora do lote ou PWA no comando. Aviso conhecido de gatilho/região fora do lote permaneceu sem alteração. Predeploy lint do pacote é placeholder já documentado; não o contar como nova suíte. Testes de código proporcionais já aprovados foram reaproveitados, pois a fonte não mudou.

Evidências privadas ignoradas: `output/comercial-deploy/functions-antes.json`, `functions-depois.json`, `gates-antes-privado.json`, `deploy.log`, `verificacao.json` (aprovado=true).

## AAB12 gerado e assinado

| Campo | Resultado |
|---|---|
| Arquivo | output/Ta-no-Ponto-12-1.1.0-Comercial.aab |
| Pacote | br.dev.acstech.ap1303 |
| Versão | 1.1.0 /12 |
| Fonte | 8376eb2 (código comercial d13433f/f90f35d, CTAs aa658bc) |
| Variante | release comercial, não depurável |
| Tamanho | 10.740.437 bytes |
| SHA256 | C60568AE4DF75648DC6BB4F9F872BC8ABC1BCF8F22D44B2DE5AF8ECBE9482B8C |
| Certificado upload SHA256 | d000f2d0df9ac8df6d0f1b1bcf2ea8f01c09f53e9c3dcfc837c9437691156734 |
| Publicado/enviado/instalado | Não |

Procedimento existente reaproveitado: SDK instalado vinculado somente à worktree, preparação release, validação comercial, helper DPAPI `comercialBundle`, Gradle offline. Build web10,78s; bundleRelease1min32s,197tarefas (52executadas/145cache), lint vital aprovado. Nenhuma dependência atualizada, credencial exportada ou proteção dispensada. Configuração local anterior11 preservada em arquivo ignorado; configuração comercial12 registra o escopo das evidências, sem afirmar compra real homologada. Guards exigidos passaram; não houve artefato-local ou uso de assets QA em release.

Bundletool1.18.1 existente aprovou estrutura e manifesto real: pacote/versão corretos, cleartext=false e sem recurso Network Security debug. Jarsigner confirmou `jar verified`; certificado público extraído corresponde ao aprovado.81assets comparados por SHA256 entre preparação e AAB. Stamp: produção, `ponto-app-1c55a`, host vazio, emuladores=false. BuildConfig release:DEBUG=false, Billing=true, cuidados=false. Billing nativo habilitado não abre gates do servidor.

Conteúdo empacotado conferido: botões comerciais nas três cores aprovadas, texto “Assinar plano”, ação de reemissão de identificação do contracheque e discriminação dos adiantamentos da #30. Hotfixes737fe6d/05dcf6c e DS2 preservados. AAB11 conferido intacto:SHA25684B459E4F149B9042055C749323593779328784A9D2F2F374D28AB3A983875E5. Free9/QA10 na checkout raiz não foram alterados. `android/capacitor.settings.gradle` gerado preexistente permanece fora do commit.

Evidências em `output/comercial-deploy/aab12-*`: validação, build web/bundle, manifesto XML, certificado público, jarsigner, bundletool, arquivo/metadata. Sem novas suítes extensas ou repetição de homologação já comprovada.

## Próxima autorização

Envio do AAB12 ao teste interno e homologação dessa variante continuam pendentes; não promover AAB11 QA diretamente à produção. Cobrança comercial real não foi executada. Gates permanecem fechados até autorização específica. A abertura controlada, publicação pública, push/merge e tratamento de cenários não observados não estão incluídos nesta entrega. Issues9/12/15 permanecem abertas.
