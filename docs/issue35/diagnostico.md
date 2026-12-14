# Issue #35 — diagnóstico e proposta, sem implementação

08/12/2026, Fortaleza. Branch `diagnostico/issue35-google`, worktree `.worktrees/issue35-google`, criada da master local/remota `0795b8bc747598b3cdb5fe51b17cb08316dab229`, sem divergência. Issue e critérios originais consultados. Relatórios da Missão 01 reaproveitados; produção, worktrees e deltas originais preservados.

## Conclusão técnica

A maior parte do fluxo pode reutilizar Firebase Authentication JS, observador de perfil/vínculo, cadastro idempotente e proteções locais. Não se recomenda substituir a arquitetura de sessão, criar outro projeto Firebase, migrar grupos ou alterar cobrança. O diagnóstico identificou três deltas essenciais: autenticação Google por plataforma; resolução explícita de sessão autenticada sem perfil; reautenticação de contas Google nas operações existentes que hoje exigem senha.

A implementação ainda não começou. Há pré-requisitos externos não comprovados: habilitação do provedor e política de contas no Firebase, cliente OAuth web, consentimento e certificados Play. A consulta somente de leitura aos fingerprints do app final encontrou **um SHA-256, correspondente ao upload documentado, e nenhum SHA-1**. Os JSONs locais não possuem `oauth_client`; não representam prova de que o provedor esteja desabilitado remotamente, mas não fornecem a configuração OAuth necessária.

## Arquivos e recursos reutilizáveis

| Arquivo | Reaproveitamento e delta proposto |
| --- | --- |
| `src/services/firebase.js` | Única instância de `auth`, `db`, `functions`; Firebase JS **12.10.0** no lock. Manter sessão JS e emuladores existentes. |
| `src/services/auth.js` | `login`, `observeAuth`, `logout`, `cadastrarTitular`, `observarCadastroTitular`. Acrescentar adaptador Google sem duplicar observador nem sincronizador. |
| `src/services/cadastroTitular.js` | Já aceita sessão autenticada; usa rascunho por projeto/UID sem senha/token, trava de execução e replay de criação do grupo. |
| `functions/grupos.cjs::criarGrupo` | `g_UID`, transação e retorno idempotente; bloqueia vínculo prévio, legado, exclusão e grupo ocupado. Reutilizar sem escrever perfil diretamente pelo navegador. |
| `src/pages/Ponto.jsx` | **Entrada pública efetiva** de `/inicio` e `/ponto` sem sessão; precisa receber a opção Google. Alterar só `Login.jsx` não atende a jornada real. |
| `src/pages/Admin.jsx`, `Login.jsx`, `ListaCompras.jsx`, `Tarefas.jsx` | Há entradas de autenticação por módulo. Futuro botão compartilhado nas entradas pertinentes, mantendo contexto/retorno autorizado. Não redesenhar todos os formulários. |
| `src/pages/CadastroGrupo.jsx` | Já oculta senha quando Auth está conectado e permite concluir grupo sem criar nova conta. Exigir estado confiável de ausência de vínculo, não apenas `user === null`. |
| `src/App.jsx`, `src/utils/rotas.js`, `roles.js` | Navegação Home, perfis e permissões existentes. Restaurar somente destino interno permitido; rejeitar retorno externo. |
| `src/services/conta.js`, `src/pages/Conta.jsx` | `confirmarIdentidade` só aceita provedor password. Generalizar confirmação recente para Google em exclusão/transferência, preservando as verificações de UID e backend. |
| `src/services/pontoFila.js`, `cicloConta`, `dadosGrupo` | Fila/offline por dono e grupo, confirmação de saída e cancelamento de callbacks antigos. Nunca limpar IndexedDB para trocar provedor ou conta. |
| `src/components/AuthBrand.jsx`, `SenhaInput`, `ui/`, `src/styles/entrada-corporate.css`, `tokens.css` | Marca, formulário e DS2 reaproveitados. Proposta visual em arquivo separado. |
| `src/services/plataforma.js`, `android/.../MainActivity.java` | Detecção Capacitor e padrão já existente de plugins nativos, sem ponte Google atual. Capacitor **8.5.3**, minSdk24/target36. |
| `firestore.rules`, `functions/grupos-contexto.cjs` | Autorização por UID/vínculo/perfil. Não conceder permissões por e-mail, domínio Google, foto ou `displayName`. |

## Fluxos e invariantes

### Login e cadastro

1. Em sessão desconectada, selecionar Google por gesto explícito, uma operação por vez. Obter credencial pela plataforma e concluir no **mesmo Firebase JS Auth**.
2. Perfil/vínculo ativo existente: manter UID, grupo, papel e permissões; seguir Home/retorno interno autorizado. Não chamar `criarGrupo` para toda autenticação Google, nem sobrescrever cadastro com atributos Google.
3. Auth conectado sem perfil: distinguir carregando/offline/sem acesso de ausência confirmada pelo servidor. `observeAuth` hoje retorna `null` tanto para ausência de perfil quanto para inativo; esse valor isolado não autoriza onboarding. Introduzir um estado explícito mantendo a compatibilidade dos consumidores atuais.
4. Conta sem vínculo e sem legado, após confirmação do servidor: pedir apenas nome e nome do grupo e confirmação da pessoa. Reutilizar `cadastrarTitular`/`criarGrupo`. A criação explícita do grupo concede sua titularidade pelo servidor; o simples login Google não concede papel admin.
5. Já participa de grupo: orientar entrada com a conta existente/vinculação segura ou contato com administrador. Não inventar busca por e-mail, ingresso por nome ou associação automática a grupo. Convites novos não fazem parte desta Issue.
6. Erro de rede ou resposta perdida ao criar grupo: retomar com o mesmo UID e `g_UID`; não criar outra conta, apagar perfil ou repetir operação com nova identidade.

O grupo novo tem `assinaturasAtivas:true` no sentido de aderir ao regime comercial, **não de possuir assinatura paga**. Sem direito pago, o resolvedor retorna Free; comercialização automática exige os mesmos campos/corte/validações já implantados. Manter todos os arquivos/gates comerciais. Token Google autentica a pessoa; não substitui token/recibo Play ou validação financeira. A conta selecionada no login pode ser diferente da conta pagadora da Play.

### Vinculação e colisões

Para adicionar Google a conta password já existente: entrar nessa conta, confirmar novamente a identidade e escolher explicitamente vincular Google. Usar `linkWithPopup`/`linkWithRedirect` na web ou `linkWithCredential` na ponte nativa contra o **usuário atual**; conferir UID e geração da sessão antes/depois. `credential-already-in-use` deve recusar a fusão; não mover grupos, excluir Auth duplicado ou transferir assinaturas automaticamente.

O Firebase documenta colisões entre provedores, mas Google pode não produzir `account-exists-with-different-credential` para e-mails que ele hospeda. Portanto, não depender desse erro como única proteção. Conferir a política “uma conta por e-mail”, testar contas password verificadas/não verificadas e o comportamento de provedores confiáveis antes de disponibilizar a jornada. Vinculação por iniciativa do aplicativo continua explícita e autenticada; nenhuma consulta pública de existência de e-mail. ([Firebase Google web](https://firebase.google.com/docs/auth/web/google-signin), [vinculação](https://firebase.google.com/docs/auth/web/account-linking).)

Há aviso oficial de problema de `linkWithCredential` em alguns projetos, ligado a cenários específicos de vinculação; não foi reproduzido aqui. Exigir teste direcionado com a versão/projeto adotados, sem instalar atualização indiscriminada. Credenciais transitórias não vão para logs, URLs, localStorage ou rascunhos. Se uma operação de vínculo perder o contexto por recarga, preferir reconfirmar identidade a persistir token Google para retomada silenciosa.

### Cancelamento, troca e operações sensíveis

- Cancelamento/fechamento de janela: liberar estado ocupado, preservar formulário e sessão anterior; mensagem discreta, sem benefício concedido.
- Erro/rede/timeout: tentativa nova somente após encerrar a anterior; descartar resposta se UID/contexto mudar.
- Troca de conta: reutilizar a confirmação da fila do logout. Hoje `logout()` retorna sem valor tanto em cancelamento como em saída; conferir que a sessão realmente terminou antes de iniciar outra autenticação. Não revogar acesso Google nem desvincular provedor ao sair.
- Sessão JS é a autoridade. No Android, limpar seleção de credenciais somente após a saída autorizada; nunca antecipar essa limpeza se a pessoa cancelar por pendências offline.
- Reautenticação para exclusão/transferência: `conta.js` recusa atualmente usuários sem password. Adaptar ao provedor Google e manter confirmação recente, UID fixo e contratos existentes. Isso é compatibilidade desta Issue, não uma nova funcionalidade de exclusão.

## Web e Android: decisão proposta

**Web/PWA:** Firebase JS `GoogleAuthProvider`, popup no desktop iniciado diretamente pelo clique; redirect no mobile/PWA somente após configurar e validar o helper de autenticação compatível com o domínio. Não executar OAuth dentro do WebView Android. Safari/iPhone e PWA standalone entram na matriz real; suporte não é inferido de um teste desktop.

O PWA é hospedado no Netlify. A documentação alerta sobre armazenamento de terceiros em redirect e oferece alternativas para hospedagem externa. A proposta é avaliar proxy transparente first-party dos helpers `/__/auth/` para o projeto Firebase; não basta mudar `authDomain`, nem responder com o `index.html` da SPA ou redirect HTTP. Ajustes de hospedagem e OAuth terão autorização própria. Excluir helpers do cache/interceptação do worker, preservar shell/IndexedDB e tratar `getRedirectResult` uma única vez antes do roteamento. Popup pode ser alternativa explicitamente testada; não é garantia de funcionamento no iPhone instalado. ([Firebase redirect](https://firebase.google.com/docs/auth/web/redirect-best-practices).)

**Android:** recomendar ponte pequena Capacitor para **Credential Manager + Google ID**, seguindo o padrão de plugin já usado no projeto. A ponte retorna credencial transitória; Firebase JS conclui `signInWithCredential` ou `linkWithCredential`. Não é necessário introduzir uma sessão Firebase Auth nativa paralela. Cliente web/server OAuth correto como audience; package e certificado Android corretos; cancelamento, fallback de contas não autorizadas, cleanup e erros sanitizados. Validar nonce/estado conforme SDK escolhido e nunca registrar token. A referência oficial orienta Credential Manager e uso do client ID web/server, não do client ID Android. ([Firebase Android](https://firebase.google.com/docs/auth/android/google-signin).)

Alternativa avaliada: `@capacitor-firebase/authentication`, com opção `skipNativeAuth` para manter JS Auth. A documentação consultada lista a linha 8 como deprecated e a 9 para Capacitor9. Por isso **não instalar “latest”, não migrar Capacitor e não fixar plugin sem comprovar manutenção/compatibilidade**. A ponte pequena é recomendação desta etapa, ainda sem implementação; seu custo é manter o contrato nativo. Caso se escolha plugin, fazer prova de compatibilidade específica antes da adoção. ([Documentação do fornecedor](https://capawesome.io/docs/sdks/capacitor/firebase/authentication/).)

iPhone está no escopo **PWA**, não aplicativo iOS nativo. Não adicionar cliente OAuth iOS, URL scheme ou plugin iOS apenas para essa entrega.

## Configurações: evidência, lacuna e responsável

| Configuração | Evidência atual | Próxima ação / responsável |
| --- | --- | --- |
| Projeto final | `ponto-app-1c55a`; app Android final `br.dev.acstech.ap1303` | Reutilizar; desenvolvedor confere identidade antes de cada etapa |
| Dev | `br.dev.acstech.ap1303.dev`, projeto local dedicado `ap1303-android-push-teste` | Não confundir com final; preferir emuladores para lógica, conta/projeto isolados para prova OAuth posterior |
| Google Provider | Estado remoto **não consultado**; JSON local final sem clientes OAuth | Titular confere/habilita em Firebase somente na etapa autorizada |
| Política de e-mail/colisões | Estado remoto não comprovado | Titular confere uma conta por e-mail/proteções; desenvolvedor testa vinculação sem enumeração |
| OAuth web/server client | Ausente dos JSONs locais inspecionados | Titular confere cliente do mesmo projeto e configuração atualizada; client ID é público, client secret fica fora do frontend/Git |
| Consentimento Google | Nome, suporte, audiência, modo teste/produção e domínios não comprovados | Titular confere manualmente ACS Tecnologia/Tá no Ponto e restrições de testadores; não solicitar escopos de Drive, pagamentos ou offline access desnecessários |
| Domínios autorizados | PWA `ponto.acstech.dev.br`; lista remota e authDomain efetivo não confirmados | Conferir Firebase/OAuth origins e redirect URI exatos; localhost somente no ambiente de desenvolvimento necessário |
| Helper redirect | `netlify.toml` atual tem fallback SPA, sem proxy de auth | Preparar ajuste isolado e revisar antes de qualquer publicação; titular autoriza infraestrutura |
| Upload SHA-256 | **Confirmado por GET Firebase:** `D000F2D0DF9AC8DF6D0F1B1BCF2EA8F01C09F53E9C3DCFC837C9437691156734` | Preservar; não é prova do certificado efetivo da Play |
| Upload SHA-1 | Nenhum SHA-1 registrado no app final consultado | Obter do certificado público/keystore existente por leitura segura, sem senha no chat; cadastrar somente autorizado |
| Play App Signing SHA-1/SHA-256 | **Não comprovados**; a chave que assina a distribuição pode diferir do upload | Titular confere ambos em Integridade do app na Play e confronta com Firebase/OAuth; não extrair do AAB upload supondo equivalência |
| Debug SHA-1/SHA-256 | Não inventariados nesta etapa; não extrair chave privada | Conferir apenas se necessário à prova nativa dev, sem registrar debug como distribuição final |
| google-services final | Três cópias existentes consultadas: app final correto, `oauth_client:[]` | Após provedor/SHA/OAuth autorizados, obter config atualizada pelos procedimentos existentes; não sobrescrever variante dev |
| App Check | Busca no código não encontrou `initializeAppCheck`/`enforceAppCheck`; dependência transitiva não comprova ativação | Estado remoto **desconhecido**. Conferência manual de registros/enforcement para Auth/Firestore/Functions antes da prova real; não ativar/desativar nem criar bypass/debugtoken produtivo |
| Security Rules | Autorizam por UID e vínculo/perfil; não identificada dependência do provedor de login | Sem proposta de relaxamento; reutilizar testes de isolamento. Nenhuma regra alterada |

Consulta SHA feita por `apps:android:sha:list` com credencial CLI existente, sem login novo, exportação de usuários, leitura de tokens ou alteração administrativa. Metadados privados foram reduzidos a projeto/package/ausência de OAuth; arquivos completos de configuração não foram copiados para o relatório.

## Proposta visual para aprovação

Abrir [proposta-login.html](proposta-login.html). Capturas em `output/issue35-diagnostico/proposta-{320,390,1440}.png` na raiz original. Prévia HTML isolada, sem SDK Firebase, OAuth ou chamadas financeiras. Não modifica `src/`, Android ou configuração do app.

- Marca e azul DS2 existentes; botão branco com ícone oficial Google, acima de “ou entre com e-mail”; senha/recuperação/criação de grupo permanecem.
- Seis estados de proposta: entrada, carregando, cancelado, falha, novo grupo e vincular. Os seletores superiores são controles de revisão, fora da interface proposta do aplicativo.
- No novo grupo, nome e grupo explícitos, sem nova senha e com informação Free. Vinculação fica contextualizada na conta existente, com confirmação de identidade.
- Ícone oficial obtido da documentação Google; não recolorido. A versão implementada deve seguir medidas/tipografia e comportamento oficial, com acessibilidade, sem confundir a marca do provedor com a marca do app. ([Branding Google](https://developers.google.com/identity/branding-guidelines).)

Verificações da **prévia**: 320/390/1440 px, sem overflow horizontal, imagens carregadas e botões principais com pelo menos44px; captura390 inspecionada visualmente. Isso não é homologação funcional/mobile nem aceite do titular. Proposta visual ainda **aguarda aprovação**.

## Plano mínimo de implementação posterior

1. Aprovar visual, confirmar configurações externas e escolher ponte nativa. Registrar mudanças administrativas necessárias, sem executá-las por consequência deste relatório.
2. Implementar estado de autenticação/resolução de perfil e adaptador Google web com dependências injetáveis; preservar login atual, logout/fila e consumidores existentes. Botão compartilhado nas entradas efetivas.
3. Reutilizar onboarding idempotente e tratar colisões/vinculação explícita; adaptar reautenticação de `Conta` para o provedor Google. Não tocar concessão comercial.
4. Implementar ponte Android estreita ou plugin compatível comprovado, mantendo Firebase JS como sessão única. Prova em ambiente isolado antes de empacotamento autorizado.
5. Configurar/homologar redirect web com autorização própria e matriz desktop/Android PWA/iPhone Safari+iPhone instalado. Homologar identidade Play com certificado App Signing correto.
6. Testes dirigidos, lint e builds frontend do delta. Pacote, homologação física e publicações só em etapas explicitamente autorizadas; não consumir versionCode agora.

### Matriz de testes necessária

- Adaptador: sucesso/cancelamento/popup bloqueado/redirect sem resultado/rede/timeout, exclusão de resposta tardia, UID trocado, reentrada simultânea; nenhum token em logs/armazenamento.
- Vínculo: password existente verificado/não verificado, Google existente, credencial já em outro UID, escolha de outra conta e reauth cancelada. Conferir UID, provedores e senha tradicional preservados; não testar com clientes reais.
- Cadastro: novo Google sem perfil, sessão sem vínculo com legado, inativo/exclusão, vínculo carregando/offline, resposta perdida e concorrência `g_UID`; nenhum grupo duplicado.
- Integração local Auth/Firestore/Functions: papéis admin/funcionário/consulta, Rules, grupoFree, elegibilidade e falta de direito pago; fixtures próprias e API financeira simulada, nenhuma compra.
- Conta/offline: reauth Google para operações já existentes, logout cancelado por fila, troca de conta isolada, retorno sem limpar Auth/worker/IndexedDB. OAuth novo exige conexão; sessão previamente válida não ganha permissão offline adicional.
- Dispositivos reais posteriormente: desktop popup, Android/iPhone PWA normal/instalado e retomada redirect; Android Play com certificado correto, chooser/cancelamento/Voltar/logout. AppCheck ativo deve continuar validando sem bypass.

Reaproveitar inicialmente `cadastro-titular.test.js`, `auth-perfil-carregando.test.js`, `ciclo-conta.test.js`, `conta-client/conta-exclusao-local`, `roles`, `free-login`, `grupos-emulador` e `play-elegibilidade-automatica`, dentro do delta. Os 541 aprovados/30MercadoPago da Missão01 não precisam ser repetidos por criação de documentação. Nenhum teste funcional de Google foi executado ou declarado aprovado.

## Bloqueios e encerramento desta etapa

Diagnóstico concluído. Para homologar Google real, faltam confirmação/habilitação do provedor e OAuth, certificados SHA necessários, política de contas/App Check e solução de redirect first-party testada no PWA. São pré-requisitos reais, não falhas do AAB15. Aprovação visual ainda pendente. A compatibilidade de plugin não está comprovada; nenhuma dependência foi instalada. A ponte Credential Manager é proposta técnica, não funcionalidade entregue.

Issue #35 deve permanecer aberta e Em andamento pelo diagnóstico, com critérios funcionais/publicação ainda desmarcados. Não iniciar outras Issues. Nenhum deploy, publicação, merge, compra, gate, usuário/grupo/assinatura ou implementação de autenticação foi executado nesta etapa.
