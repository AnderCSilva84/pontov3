# #25 — Classificação dos 70 testes ignorados, Rodada 2

02-12-2026. Fonte: TAP da suíte única da Rodada1 (521 casos,451 aprovados,70 ignorados,0 falhas). Nenhum teste foi reexecutado nesta rodada. Todos os70 nomes foram associados a arquivo/linha e expressão skip via AST; não é inferência apenas por sufixo de arquivo. JSON com guards e variáveis: issue25-r2-ignorados.json.

## Dependências e validação futura

| Grupo | Quantidade | Por que não executou | Como validar depois de autorizado |
| --- | ---: | --- | --- |
| FS | 39 | Gate Firestore emulado ausente; alguns casos ainda têm requisitos próprios no corpo | Preparar emuladores/projeto de teste exigidos no arquivo; Rules/fixtures existentes; executar apenas arquivo afetado. Não significa que todo caso usa somente Firestore. |
| FS+Auth | 21 | Guard e/ou uso do cliente requer Auth além de Firestore | Auth e Firestore no mesmo projeto local, identidades fictícias e testes de isolamento/regras. Validar portas/configuração antes do SDK Admin. |
| HTTP+flag | 9 | Flag AP1303 explícita não habilitada | Functions+Auth+Firestore locais, projeto/portas específicos e autorização para a operação de teste; executar um arquivo/grupo coerente, não todas as flags. |
| Build | 1 | Teste procura artefato em output/pwa-free-9, ausente | Autorizar parametrização somente do harness para apontar ao build DS2 existente; não sobrescrever artefato Free9 nem gerar release só para tirar o SKIP. |

As categorias classificam dependência observável e gate, não substituem preflight do corpo. Nenhum dos70 exige, por seu guard, uma compra Play real ou uma câmera física; estes continuam testes manuais separados. Testes .browser.mjs que nem foram chamados pelo runner não pertencem aos70. Ignorado não significa defeito e tampouco resultado aprovado.

### HTTP com habilitação explícita

| Arquivo / casos | Flag | Ambiente a preparar |
| --- | --- | --- |
| cadastro-callable-emulador.test.js (2), conta-callable.test.js, no-bolso-consulta-callable.test.js, push-android-callable.test.js (5 casos) | AP1303_TEST_CALLABLE=1 | Portas locais usuais Auth9098/Firestore8877/Functions5007; conferir projeto/variáveis e asserts próprios de cada arquivo. |
| conta-exclusao-http.test.js | AP1303_TEST_EXCLUSAO_HTTP=1 | Portas9098/8877/5007; cliente usa projectId ap1303-android-push-teste conectado aos emuladores. Exclui conta fictícia local. |
| ponto-revisao-http.test.js | AP1303_TEST_REVISAO_HTTP=1 | Portas9098/8877/5007, mesmo projectId fixo acima; transações e revisão local. |
| demonstracao-emulador.test.js | AP1303_TEST_DEMO=1 | Exige GCLOUD_PROJECT=demo-ap1303-review e portas Auth9104/Firestore8894/Functions5014. Provisiona fixtures locais. |
| ponto-publicacao-http.test.js | AP1303_PUBLICACAO_HTTP=1 | Exige projeto demo-* e portas Auth9102/Firestore8892/Functions5012. |

Não fornecer uma única linha de comando para todos: misturar projetos/portas/flags pode invalidar o ensaio. O nome de um projectId semelhante a projeto real não autoriza conexão remota; SDK cliente e Admin precisam ficar explicitamente nos emuladores. Esses testes podem criar/entrar/excluir contas fictícias automaticamente: não foram executados na Rodada2 e dependem de autorização separada; nunca usar credenciais do titular.

Preparação futura: (1) ler guard e precondições do arquivo da tabela; (2) conferir Java/CLI/dependências já instalados, config e portas livres; (3) iniciar só o ambiente emulado aprovado; (4) conferir projeto e variáveis sem imprimir segredos; (5) habilitar somente a flag do caso, no processo local; (6) executar `node --test tests/<arquivo>` com Node22 e guardar TAP; (7) desligar ambiente/flags ao terminar. Não repetir suíte completa sem delta. Nenhum ambiente foi iniciado por esta classificação.

Para build-local: tests/pwa-shell-build.test.cjs:2 fixa output/pwa-free-9 e seu guard verifica app-shell-manifest.js. A análise de manifestos da Rodada1 validou referências de DS2, mas não executou este teste nem validou primeira abertura offline real. Proposta de harness parametrizável exige autorização; copiar DS2 sobre Free9 é rejeitado como estratégia.

## Inventário completo, números da suíte da Rodada1

| TAP | Grupo | Arquivo:linha | Caso | Guard existente |
| ---: | --- | --- | --- | --- |
| 1 | FS+Auth | tests/adiantamentos-emulador.test.cjs:2 | vales parcelados: autorização, idempotência, fechamento, cancelamento e concorrência | !process.env.FIRESTORE_EMULATOR_HOST |
| 13 | FS | tests/alimentacao-emulador.test.cjs:2 | alimentação: destinos do grupo, edição atômica, notificações por refeição, replay e arquivo | !process.env.FIRESTORE_EMULATOR_HOST |
| 30 | FS | tests/android-sem-cuidados.test.cjs:27 | envio emulado filtra cuidados sem regravar tokens ou afetar o grupo vizinho | !process.env.FIRESTORE_EMULATOR_HOST |
| 37 | FS+Auth | tests/assinaturas-compartilhamento-emulador.test.cjs:2 | compartilhamento: acesso transacional, expiração, regras, ponto e preservação de identidade | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 38 | FS | tests/assinaturas-consultas-precos-emulador.test.cjs:2 | consultas de preços respeitam compartilhamento e preservam transição | !process.env.FIRESTORE_EMULATOR_HOST |
| 39 | FS+Auth | tests/assinaturas-emulador.test.cjs:4 | assinaturas: recibos protegidos, grupo resolvido pelo vínculo e transição sem writes | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 40 | FS | tests/assinaturas-entrega-migracao-emulador.test.cjs:2 | entrega Play de teste e inventário de migração | !process.env.FIRESTORE_EMULATOR_HOST |
| 41 | FS+Auth | tests/assinaturas-escritorio-emulador.test.cjs:2 | Escritório: plano, perfil, regras e preservação do histórico | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 42 | FS | tests/assinaturas-listas-emulador.test.cjs:4 | cotas de listas: todas as modalidades, concorrência, histórico e migração | !process.env.FIRESTORE_EMULATOR_HOST |
| 43 | FS+Auth | tests/assinaturas-membros-emulador.test.cjs:4 | assinaturas: cadastro de membros aplica direitos e cota na transação | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 63 | FS | tests/assinaturas-qr-emulador.test.cjs:4 | permissão fiscal: Ouro/Diamante, expiração, revalidação e histórico | !process.env.FIRESTORE_EMULATOR_HOST |
| 64 | FS+Auth | tests/assinaturas-tarefas-lembretes-emulador.test.cjs:4 | cotas de tarefas e lembretes: fronteiras compartilhadas e bloqueio de escrita direta | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 74 | HTTP+flag | tests/cadastro-callable-emulador.test.js:8 | cadastro demo pela rede: Auth → callable real; retoma resposta perdida sem novo login/grupo | process.env.AP1303_TEST_CALLABLE!=='1' |
| 75 | HTTP+flag | tests/cadastro-callable-emulador.test.js:37 | Auth inacessível retorna auth/network-request-failed antes de chamar criarGrupo | process.env.AP1303_TEST_CALLABLE!=='1' |
| 87 | FS | tests/catalogo-contexto-emulador.test.cjs:2 | catálogo contextual: cinco tipos, múltiplos vínculos, legado, importação, alias e mesclagem | !process.env.FIRESTORE_EMULATOR_HOST |
| 88 | FS | tests/catalogo-exclusao-emulador.test.cjs:2 | catálogo: exclusão autorizada preserva preços, listas e associações | !process.env.FIRESTORE_EMULATOR_HOST |
| 89 | FS | tests/catalogo-legado-emulador.test.cjs:2 | catálogo legado: prova histórica, paginação, categorias, mescla e somente leitura | !process.env.FIRESTORE_EMULATOR_HOST |
| 90 | FS | tests/catalogo-parecidos-emulador.test.cjs:2 | pente fino: leitura paginada admin, mescla sem compras, prova e desfazer | !process.env.FIRESTORE_EMULATOR_HOST |
| 98 | FS+Auth | tests/central-precos-emulador.test.cjs:2 | central: contribuição privada opcional, publicação mínima, deduplicação, retirada e lotes | !process.env.FIRESTORE_EMULATOR_HOST |
| 105 | FS | tests/comparacao-compras-emulador.test.cjs:2 | comparação consulta listas completas somente no grupo e mantém relatório antigo | !process.env.FIRESTORE_EMULATOR_HOST |
| 120 | FS | tests/compras-associacoes-emulador.test.cjs:2 | associações: quatro preços, reversão, correção isolada, concorrência e grupos | !process.env.FIRESTORE_EMULATOR_HOST |
| 135 | FS+Auth | tests/compras-emulador.test.cjs:6 | montagem colaborativa: todos adicionam na preparação com autoria protegida | !process.env.FIRESTORE_EMULATOR_HOST |
| 136 | FS+Auth | tests/compras-emulador.test.cjs:33 | compras: integração real com Firestore, autenticação e regras no emulador | !process.env.FIRESTORE_EMULATOR_HOST |
| 137 | FS | tests/compras-estimativa-emulador.test.cjs:2 | estimativa autenticada consulta preços reais do emulador sem escrever em listas, histórico ou despesas | !process.env.FIRESTORE_EMULATOR_HOST |
| 140 | FS | tests/compras-farmacia-emulador.test.cjs:2 | Script11: classificação, fechamento, autorização e contratos supermercado | !process.env.FIRESTORE_EMULATOR_HOST |
| 148 | FS | tests/compras-tipos-config-emulador.test.cjs:2 | categorias por grupo: padrão, permissão, concorrência, legado e fechamento desabilitado | !process.env.FIRESTORE_EMULATOR_HOST |
| 166 | HTTP+flag | tests/conta-callable.test.js:8 | conta pela rede demo: link de recuperação, reauth e solicitação recuperável | process.env.AP1303_TEST_CALLABLE!=='1' |
| 173 | FS | tests/conta-emulador.test.cjs:2 | conta: solicitações duráveis, próprias, idempotentes e sem cascata | !process.env.FIRESTORE_EMULATOR_HOST |
| 174 | FS+Auth | tests/conta-exclusao-emulador.test.cjs:2 | Script09: exclusão efetiva, recuperação e isolamento nos emuladores | !process.env.FIRESTORE_EMULATOR_HOST |
| 175 | HTTP+flag | tests/conta-exclusao-http.test.js:8 | Script09 HTTP: caminho web sem APK, Auth removido e regra nega acesso | process.env.AP1303_TEST_EXCLUSAO_HTTP!=='1' |
| 177 | FS | tests/correspondencias-emulador.test.cjs:2 | correspondência revisada: dados faltantes, prova, grupo, idempotência, aprendizado fiscal e desfazer | !process.env.FIRESTORE_EMULATOR_HOST |
| 182 | FS | tests/cupom-associacao-fluida-emulador.test.cjs:2 | 20 associações incompatíveis são informadas juntas sem gravação parcial; correção aprende aliases | !process.env.FIRESTORE_EMULATOR_HOST |
| 189 | FS | tests/cupom-monetario-emulador.test.cjs:2 | importação monetária: zeros extras não mudam compra; valor significativo inválido não cria rascunho | !process.env.FIRESTORE_EMULATOR_HOST |
| 190 | FS | tests/cupom-monetario-emulador.test.cjs:11 | 139 linhas com precisão fiscal: confirmação atômica com 139 produtos novos e retry sem duplicidade | !process.env.FIRESTORE_EMULATOR_HOST |
| 196 | FS | tests/cupom-unidades-pendentes-emulador.test.cjs:4 | unidade pendente não bloqueia leitura; servidor impede conversão e importa demais com total fiscal | !process.env.FIRESTORE_EMULATOR_HOST |
| 219 | HTTP+flag | tests/demonstracao-emulador.test.js:16 | demo HTTP: isolamento, replay, perfis e ausência de registros reais | process.env.AP1303_TEST_DEMO!=='1' |
| 252 | FS+Auth | tests/folha-emulador.test.cjs:3 | folha: rascunho persistente, fechamento protegido e pagamento único | !process.env.FIRESTORE_EMULATOR_HOST |
| 253 | FS+Auth | tests/folha-emulador.test.cjs:63 | folha automática: transporte pago, cálculo no servidor, fechamento e pagamentos especiais | !process.env.FIRESTORE_EMULATOR_HOST |
| 254 | FS+Auth | tests/folha-emulador.test.cjs:93 | callables financeiros: transporte real, gravação de folha e recibo especial | !process.env.FIRESTORE_EMULATOR_HOST |
| 261 | FS | tests/foto-perfil-emulador.test.cjs:10 | foto privada: própria edição, leitura autorizada, troca, remoção e isolamento | !process.env.FIRESTORE_EMULATOR_HOST |
| 262 | FS | tests/fotos-interacoes-emulador.test.cjs:2 | avatares: fotos somente de participantes de registros autorizados | !process.env.FIRESTORE_EMULATOR_HOST |
| 264 | FS+Auth | tests/free-login-emulador.test.cjs:2 | Free: login vinculado, cota, módulos e isolamento no servidor e nas Rules | !process.env.FIRESTORE_EMULATOR_HOST\|\|!process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 270 | FS+Auth | tests/grupos-emulador.test.cjs:2 | grupos: identidades independentes, dados isolados e permissões no cliente e servidor | !process.env.FIRESTORE_EMULATOR_HOST |
| 271 | FS | tests/grupos-migracao-emulador.test.cjs:2 | migração de grupo: inventário, manutenção, cópia e troca atômica preservam os dados e a ponte | !process.env.FIRESTORE_EMULATOR_HOST |
| 286 | FS | tests/lembretes-anexos-emulador.test.cjs:11 | anexos privados: transações e acesso real no Firestore, storage em memória | !process.env.FIRESTORE_EMULATOR_HOST |
| 287 | FS | tests/lembretes-compromisso-emulador.test.cjs:2 | consulta: salvar, listar e editar por cliente antigo preserva compromisso sem alterar aviso | !process.env.FIRESTORE_EMULATOR_HOST |
| 291 | FS | tests/lembretes-cuidados-emulador.test.cjs:3 | pessoas e pets: atribuição, compartilhamento, supervisão e confirmação única | !process.env.FIRESTORE_EMULATOR_HOST |
| 292 | FS | tests/lembretes-cuidados-emulador.test.cjs:57 | lembretes explícitos: global, dedicado, autoria e edição sem depender do filtro | !process.env.FIRESTORE_EMULATOR_HOST |
| 293 | FS+Auth | tests/lembretes-emulador.test.cjs:3 | lembretes: permissões, dose, agendamento e envio por destinatária | !process.env.FIRESTORE_EMULATOR_HOST |
| 297 | FS | tests/lembretes-feedback-emulador.test.cjs:2 | feedback de conclusão: opcional, privado e idempotente | !process.env.FIRESTORE_EMULATOR_HOST |
| 298 | FS+Auth | tests/lembretes-gerais-emulador.test.cjs:2 | lembretes gerais: qualquer perfil ativo, autoria, isolamento, envio e conclusão idempotentes | !process.env.FIRESTORE_EMULATOR_HOST |
| 334 | FS | tests/no-bolso-bridge.test.cjs:13 | ponte real no emulador: vínculo, isolamento por finalizador, expiração e revogação | !process.env.FIRESTORE_EMULATOR_HOST |
| 335 | HTTP+flag | tests/no-bolso-consulta-callable.test.js:9 | consulta No Bolso por HTTP callable autentica e recusa comandos de escrita | process.env.AP1303_TEST_CALLABLE !== '1' |
| 337 | FS | tests/no-bolso-consulta.test.cjs:9 | consulta autenticada resolve grupo no servidor, não expõe finanças e não escreve | !process.env.FIRESTORE_EMULATOR_HOST |
| 369 | FS | tests/play-inicio-emulador.test.cjs:2 | início QA Play: autorização e reserva transacional | !process.env.FIRESTORE_EMULATOR_HOST |
| 370 | FS | tests/ponto-ajuste-emulador.test.cjs:2 | correção administrativa: transação, auditoria, replay, concorrência e isolamento | !process.env.FIRESTORE_EMULATOR_HOST |
| 391 | FS+Auth | tests/ponto-operacoes-emulador.test.cjs:2 | ponto v1: atomicidade, idempotência, pendências e contexto | !process.env.FIRESTORE_EMULATOR_HOST |
| 392 | HTTP+flag | tests/ponto-publicacao-http.test.js:4 | publicação ponto: callable HTTP real, folha, replay, mapa e isolamento | process.env.AP1303_PUBLICACAO_HTTP!=='1' |
| 395 | FS | tests/ponto-revisao-emulador.test.cjs:2 | Script10: revisão transacional e autorizações | !process.env.FIRESTORE_EMULATOR_HOST |
| 396 | HTTP+flag | tests/ponto-revisao-http.test.js:8 | Script10 HTTP: callable autenticado, aprovação e regras protegidas | process.env.AP1303_TEST_REVISAO_HTTP!=='1' |
| 401 | FS+Auth | tests/ponto-titular-emulador.test.cjs:2 | terminal Free: seleção, autoria, concorrência, continuidade e titularidade | !process.env.FIRESTORE_EMULATOR_HOST \|\| !process.env.FIREBASE_AUTH_EMULATOR_HOST |
| 411 | FS | tests/pratos-emulador.test.cjs:2 | pratos: autoria, programação, fotos, permissões e isolamento entre grupos | !process.env.FIRESTORE_EMULATOR_HOST |
| 414 | FS+Auth | tests/privacidade-administrativa-emulador.test.cjs:5 | suporte: dry-run, exclusão após Auth e preservação de terceiros | !process.env.FIRESTORE_EMULATOR_HOST |
| 419 | FS | tests/publicacao-associacoes-emulador.test.cjs:2 | publicação: contrato de supermercado exclui farmácia sem alterar originais | !process.env.FIRESTORE_EMULATOR_HOST |
| 420 | HTTP+flag | tests/push-android-callable.test.js:6 | callables Android acessíveis por HTTP demo validam autenticação e grupo, sem transporte FCM | process.env.AP1303_TEST_CALLABLE!=='1' |
| 421 | FS | tests/push-android-emulador.test.cjs:2 | push Android: cadastro, propriedade, teste, ação idempotente e isolamento em Firestore demo | !process.env.FIRESTORE_EMULATOR_HOST |
| 440 | Build | tests/pwa-shell-build.test.cjs:3 | build PWA: primeira abertura offline inclui App, Firebase e estilo do aplicativo | !fs.existsSync(pasta+'/app-shell-manifest.js') |
| 467 | FS | tests/retencao-coordenadas.test.cjs:10 | lote emulado: dry run, aprovacao, excecao, replay e idempotencia | !process.env.FIRESTORE_EMULATOR_HOST |
| 515 | FS+Auth | tests/tres-frentes-emulador.test.cjs:4 | ponto somente pela funcionária e importação GF com compra sem preço | !process.env.FIRESTORE_EMULATOR_HOST |
| 521 | FS | tests/visual-compras-emulador.test.cjs:2 | conclusão visual acompanha entradas manuais e notas nas cinco categorias sem status extra | !process.env.FIRESTORE_EMULATOR_HOST |

Fechamento:39+21+9+1=70. Nenhuma aprovação retroativa, alteração de teste, Firebase, Functions ou Rules. Os grupos de operações sensíveis continuam pendentes do titular/ambiente autorizado.
