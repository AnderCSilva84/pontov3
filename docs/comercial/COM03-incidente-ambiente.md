# Ocorrência de ambiente herdado — verificação restrita

Escopo: registro COM03 em `output/com03-previa.log` exibido pela ferramenta ao ler o final do arquivo. Sem auditoria geral ou leitura de arquivos de credenciais. Nenhum valor secreto é reproduzido neste relatório.

## Variáveis sensíveis identificadas no registro observado

| Nome | Categoria | Ação recomendada |
| --- | --- | --- |
| API_FOOTBALL_KEY | Chave de API de serviço de futebol | Revogar/rotacionar pessoalmente no emissor; atualizar consumidores privados |
| FOOTBALL_DATA_KEY | Chave de API de serviço de dados de futebol | Revogar/rotacionar pessoalmente no emissor; atualizar consumidores privados |
| NODE_REPL_TRUSTED_BROWSER_CLIENT_SHA256S | Hash/identificador interno do runtime de navegador | Não é demonstrado como token de acesso; não há rotação manual indicada pelo registro. Se necessário, reiniciar a sessão do runtime |

As duas chaves de API foram expostas no retorno da ferramenta nesta conversa. Sanitizar arquivos locais não retira o conteúdo já apresentado na conversa. Não foram testadas validade, permissões ou uso dessas chaves, pois isso exigiria ação externa fora do escopo.

## Outras categorias observadas

- Contexto do agente: CODEX_SESSION_ID, CODEX_THREAD_ID, CODEX_TOOL_CALL_ID, CODEX_VERSION e opções CODEX_* de execução. Identificadores/contexto, não credenciais de autenticação demonstradas.
- Contexto VS Code: VSCODE_IPC_HOOK, VSCODE_PID, VSCODE_CWD, VSCODE_NLS_CONFIG, VSCODE_ESM_ENTRYPOINT, VSCODE_HANDLES_UNCAUGHT_ERRORS e variáveis de cache/crash report. Metadados e caminhos locais; não tokens cloud demonstrados.
- Host/usuário: COMPUTERNAME, USERNAME, USERPROFILE, USERDOMAIN, USERDOMAIN_ROAMINGPROFILE, LOGONSERVER, HOME, HOMEDRIVE, HOMEPATH, APPDATA, LOCALAPPDATA, OneDrive, OneDriveConsumer, PATH, TEMP, TMP, JAVA_HOME e demais diretórios/opções do Windows. Metadados locais; não senhas.
- Outros identificadores locais: CHROME_CRASHPAD_PIPE_NAME e opções de processo/console. Não credenciais remotas demonstradas.
- Firebase local: GCLOUD_PROJECT, FIREBASE_CONFIG, FIREBASE_EMULATOR_HUB, FIRESTORE_EMULATOR_HOST, FIREBASE_FIRESTORE_EMULATOR_ADDRESS, IS_FIREBASE_CLI. Configuração de projeto demo e endereços do emulador, não conta de serviço/chave privada/token Firebase.

No registro observado não havia nomes/valores reconhecíveis de senha, chave privada, credencial de conta de serviço, token Firebase, GitHub, Netlify ou Mercado Pago. Isso descreve exclusivamente o registro exposto, não afirma ausência de credenciais em todo o computador. Não foram inspecionados arquivos de login, cofres ou credenciais desses serviços.

## Causa e correção

Causa confirmada no arquivo instalado `firebase-tools/lib/emulator/commandUtils.js`: a rotina executa `logger.debug` incluindo a serialização do ambiente completo do filho. A chamada COM03 a `emulators:exec` herdou variáveis do host; posteriormente a leitura de log trouxe esse conteúdo para a conversa. O código da aplicação não imprimiu as chaves.

O registro já havia sido sanitizado após o incidente. Conferência atual dos logs COM03 conhecidos retornou somente resultados booleanos e confirmou ausência das linhas/nome das variáveis do incidente; nenhum conteúdo completo de ambiente foi impresso nesta revisão.

Correção persistente no repositório:

- `scripts/ambiente-comercial-seguro.mjs`: allowlist somente de caminhos e variáveis indispensáveis do sistema; fixa projeto demo e loopback. Não transmite APIs, tokens, credenciais, NODE_OPTIONS, DEBUG ou metadados internos do agente.
- `scripts/comercial-local-seguro.mjs`: inicia emulador, prévia ou testes com esse ambiente reduzido, sem shell e sem `emulators:exec`. Não instala dependências nem faz consulta Mercado Pago. Não lê `.secret.local` ou `.env.mp.local`.
- Roteiros COM02/COM03 atualizados para usar o iniciador seguro. O procedimento privado de identidade Mercado Pago permanece separado; não executá-lo até resolver a rotação e obter autorização específica.
- Teste de regressão injeta apenas sentinelas fictícias de serviços e verifica em processo filho que nenhuma variável sensível atravessa a allowlist. Não usa segredos reais.

Essa proteção vale para as invocações pelo iniciador seguro. Invocar diretamente uma CLI de terceiros com ambiente herdado continua podendo reproduzir o problema; não modificar a instalação global do Firebase CLI nesta tarefa.

Estado no registro de aceite COM03: iniciador seguro e teste já preparados e verificados na investigação anterior, mas ainda não versionados. O commit de aceite é exclusivamente documental e não inclui esses scripts/testes. Nenhuma nova implementação ou repetição de testes foi realizada na rodada de aceite.

Nenhuma rotação, revogação, login ou alteração externa foi realizada. Nenhuma credencial Mercado Pago foi configurada. Ação necessária: titular rotacionar as duas chaves de API expostas e atualizar seus consumidores privados.
