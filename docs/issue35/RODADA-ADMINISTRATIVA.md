# Uma rodada administrativa — Login Google

Executar pessoalmente nos painéis, sem enviar senhas, tokens ou client secret ao chat. Não envolve compra, plano, assinatura, grupo, mudança de gate comercial ou publicação. Os valores abaixo identificam o app existente; não criar outro projeto nem regenerar chaves.

## 1. Google Play — copiar os dois fingerprints da distribuição

Abra Tá no Ponto → Integridade do app/Assinatura de apps. Na seção **Certificado da chave de assinatura do app**, copie **SHA-1 e SHA-256** para comparação com Firebase. Se houver certificado antigo e atualizado por rotação, registrar os certificados aplicáveis às versões/dispositivos distribuídos. Não confundir com a seção da chave de upload.

O certificado **de upload** já foi extraído por leitura do AAB15 existente, sem tocar na chave privada:

- SHA-1: `E6:4C:F7:35:B2:7B:A0:AF:BE:48:58:FE:29:1E:0F:74:7D:CA:59:63`
- SHA-256: `D0:00:F2:D0:DF:9A:C8:DF:6D:0F:1B:1B:CF:2E:A8:F0:1C:09:F5:3E:9C:3D:CF:C8:37:C9:43:76:91:15:67:34`

Não gerar outra chave, alterar Play App Signing ou o AAB15. Fingerprints são públicos; uma captura recortada somente desses campos é suficiente para conferência posterior.

## 2. Firebase — app final e provedor Google

Selecione explicitamente **ponto-app-1c55a**. Em Configurações do projeto → Seus aplicativos, escolha **br.dev.acstech.ap1303**, app ID `1:809643426461:android:7ab3ae41264ca9e5c0ca74`.

1. Preservar o SHA-256 de upload existente. Adicionar o SHA-1 de upload e os fingerprints **Play App Signing** obtidos na etapa1, sem apagar registros antigos. Se um fingerprint já coincidir, não duplicá-lo. Debug só no app/projeto de teste correspondente.
2. Authentication → Sign-in method/Provedores: conferir/habilitar **Google** com nome público Tá no Ponto e e-mail de suporte da ACS Tecnologia. Preservar **E-mail/senha** habilitado.
3. Conferir a política de contas por e-mail: manter **uma conta por e-mail**, sem permitir duplicados para contornar colisões. Não excluir nem mesclar usuários manualmente. Confirmar a proteção contra enumeração de e-mail existente, sem desabilitá-la.
4. Em Authentication → Configurações → Domínios autorizados, confirmar `ponto.acstech.dev.br` e os domínios Firebase já existentes do projeto. Domínio local somente para desenvolvimento necessário; não autorizar curingas ou domínios desconhecidos.

## 3. OAuth e consentimento — mesmo projeto

No Google Cloud/Google Auth Platform do mesmo projeto:

1. Conferir branding Tá no Ponto/ACS Tecnologia, contato de suporte, domínio e URLs já oficiais de privacidade/suporte. Não aceitar URLs novas ou dados de terceiros.
2. Conferir audiência e publicação do consentimento: enquanto Testing, somente testadores autorizados terão acesso; registrar essa limitação. Eventual liberação pública de consentimento deve ser deliberada pelo titular, não automatizada pelo agente. Nenhum APK/PWA será publicado por esta rodada.
3. Conferir o **cliente OAuth Web** usado pelo Firebase: origem `https://ponto.acstech.dev.br`. A URI first-party preparada é `https://ponto.acstech.dev.br/__/auth/handler`; preservar também a URI Firebase já exigida pelo cliente existente. Não trocar por um client ID Android. O client ID web é público e será gerado em `default_web_client_id`; o client secret não entra em VITE_*, código, chat ou Git.
4. Conferir clientes Android correspondentes ao package final e SHA-1 de assinatura efetivo, sem criar combinações duplicadas. Não solicitar permissões de pagamentos, Drive ou acesso offline: esta entrega usa somente identidade básica (openid/e-mail/perfil).

## 4. Baixar a configuração pública atualizada

Volte ao app Android final do Firebase e baixe o **google-services.json atualizado** depois de configurar provedor/OAuth/SHA. Manter arquivo privado/local, sem commit. Ele deve identificar o projeto e package final corretos e conter cliente OAuth web (`client_type:3`).

Disponibilize-o ao agente no local ignorado já adotado: `android/app/google-services.release.json` **da worktree `.worktrees/issue35-google`**. Não sobrescrever a variante `.dev` nem copiar dados de produção para configuração de emuladores. A rotina existente preparará as variantes finais somente na etapa autorizada de empacotamento. Não executar essa rotina agora.

Para prova nativa debug real, a configuração `.dev` deve pertencer ao projeto de teste correspondente e conter seu próprio OAuth/certificado debug. A compilação Java desta etapa usou somente frontend emulado, sem conta Google real.

## 5. App Check — conferir, sem relaxar

Conferir registros e enforcement existentes para Auth, Firestore e Functions. Registrar o estado e os provedores por plataforma. Não desativar enforcement, inserir token debug produtivo, trocar Rules ou habilitar um provedor global apenas para fazer o login funcionar. O código preserva a instância/controles existentes; eventual configuração necessária será revisada antes da homologação real, não contornada.

## 6. Retorno único ao agente

Informar, em uma única resposta:

- Google e E-mail/senha habilitados; política de uma conta/e-mail confirmada.
- Domínio autorizado, consentimento Testing/Production e restrição de testadores.
- SHA-1/SHA-256 da chave **App Signing Play**, incluindo rotação se aplicável.
- Arquivo final atualizado salvo no local ignorado acima, sem enviar conteúdo sensível.
- Estado de App Check por serviço/plataforma e qualquer aviso de OAuth exibido.

Com isso, o agente confere a configuração em uma rodada técnica. Não são necessárias novas compras, benefícios ou alterações nas assinaturas existentes.

## Publicação/homologação posterior — não executar agora

O proxy de `/__/auth/*` já está preparado em `netlify.toml` e `public/_redirects`, com `no-store`, antes do fallback SPA. **Ainda não está publicado.** No PWA, popup é o padrão até a infraestrutura estar validada. Para redirect mobile/standalone first-party, a build futura autorizada deve usar `VITE_GOOGLE_REDIRECT_READY=true` e `VITE_GOOGLE_AUTH_DOMAIN=ponto.acstech.dev.br`, além das configurações Firebase públicas existentes. O código recusa redirect se o authDomain não corresponder ao host. Essas flags são de OAuth, não gates de assinaturas.

Não ligar redirect na produção atual sem publicar e conferir o helper via proxy. Os empacotadores históricos `pwa06-pacote`/`ds21-pacote` sobrescrevem `_redirects` e representam releases antigas: não reutilizá-los para esta candidata. A futura publicação deve preservar o `_redirects` emitido pela build, validar que `/__/auth/handler` não retorna o HTML da SPA e conferir Safari/iPhone PWA instalado.

Vinculação e reautenticação web usam popup por gesto explícito no desktop e redirect quando o modo first-party mobile está preparado. A confirmação de senha e o seletor Google são duas etapas. Após redirect de reautenticação, a pessoa repete a ação e suas confirmações; nenhuma operação sensível é retomada automaticamente. O contexto de retorno guarda somente ação/UID/projeto/horário, nunca credencial. Devem ser homologadas também no iPhone. Android usa Credential Manager e não OAuth dentro de WebView.

Somente após autorização própria: pacote para teste, atualização preservando dados, homologação física Android/desktop/PWA Android/iPhone, deploy e publicação. Nenhuma dessas ações ocorreu nesta implementação.
