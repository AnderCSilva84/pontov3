# Login Google — implementação local entregue

08/12/2026, Fortaleza. Branch **`feat/issue35-login-google`**, worktree `.worktrees/issue35-google`, base master `0795b8bc747598b3cdb5fe51b17cb08316dab229`. Referência do diagnóstico `diagnostico/issue35-google` preservada em `f3e96c4`.

Commits: `224b6a1` (implementação), `78956e1` (testes/prévia/rodada administrativa). O commit documental seguinte contém este relatório; consultar a ponta da branch para o SHA de entrega. Sem push, merge ou publicação.

## Entregue

- Entrada Google na composição aprovada, compartilhada entre Ponto, Administração e Login; e-mail/senha, recuperação e cadastro tradicional preservados. O arquivo da proposta aprovada permaneceu idêntico. Componentes implementados foram renderizados em 320/390/1440px, sem overflow, e a captura390 foi inspecionada.
- Firebase JS permanece a única sessão. Desktop usa popup; mobile/PWA instalado suporta redirect first-party quando configurado. Há retorno único e validado por ação/UID/projeto/tipo/prazo, sem persistir credencial pelo aplicativo. Sem configuração first-party validada, o padrão é popup.
- Android usa ponte Capacitor **GoogleIdentity/Credential Manager**, com seleção explícita de conta, nonce conferido, cancelamento, timeout e descarte de callback tardio. Credencial transitória segue para a mesma instância Firebase JS; não foi criada sessão Firebase Auth nativa paralela.
- Onboarding distingue cache/carregamento, ausência confirmada de perfil e acesso bloqueado. Apenas conta Google sem vínculo/perfil confirmado recebe o formulário aprovado; criar grupo exige confirmação e reutiliza `cadastrarTitular`/`criarGrupo`, mantendo `g_UID`, idempotência, Free e elegibilidade comercial. Minha conta continua acessível diretamente para conta sem perfil/inativa, sujeita às autorizações existentes.
- Vinculação em Minha conta exige confirmar a senha da conta atual e, em novo gesto, escolher Google. Confirmação curta por UID, colisão recusada e nenhum merge por e-mail ou migração de dados. Não se faz enumeração de contas por e-mail. O mesmo UID foi comprovado para os dois métodos no emulador.
- Reautenticação Google para operações de conta existentes, com alternativa de senha quando disponível. Após redirect, a pessoa repete a ação e os consentimentos; nenhuma exclusão/transferência é retomada automaticamente. UID e confirmação recente continuam sendo conferidos. Logout preserva fila/offline e só limpa seleção nativa após a saída autorizada, sem revogar a conta Google ou afetar a conta pagadora Play.

Não foram adicionadas dependências JS ou atualizações de Capacitor/Firebase. A ponte Android usa `androidx.credentials:credentials:1.3.0`, `credentials-play-services-auth:1.3.0` e `googleid:1.1.1`, compiladas com sucesso no projeto existente. Configuração release agora reconhece o JSON próprio da variante final para gerar o client ID, sem dispensar assinatura/guardas.

## Resultados finais

| Verificação | Resultado |
| --- | --- |
| Testes dirigidos | **65 aprovados, zero falhas/ignorados**: rodada61 + regressão Ponto4 |
| Auth/Firestore reais emulados, projeto isolado `demo-issue35` | **7 aprovados, zero falhas/ignorados**, incluindo contêiner |
| Lint geral | Aprovado |
| Build PWA e build frontend `mobile-release` | Aprovados |
| `:app:compileDebugJavaWithJavac`, sem assemble/bundle | Aprovado; **nenhum APK/AAB gerado** |
| Shell offline e recurso Google | Verificados no build |
| Fontes comerciais/Rules/backend/dependências JS | Sem delta contra master |
| Proposta visual, AAB15 e 56 deltas originais | Preservados |

Integração emulada comprovou login Google sem criação automática de grupo, cadastro Free idempotente/elegível, vinculação com UID password preservado, entrada por ambos os métodos, reautenticação, recusa de credencial pertencente a outro UID e Rules impedindo acesso/escrita no grupo alheio. Tokens são fictícios e as APIs financeiras não foram chamadas. Isso **não é homologação OAuth real**.

Logs na raiz original: `output/issue35-implementacao/{testes-finais.log,ponto-regressao.log,emuladores.log,lint-final.log,pwa-final.log,android-frontend-final.log,java.log,fechamento.json,preservacao-final.json}`. Resumo versionado: [validacao-implementacao.json](validacao-implementacao.json). Capturas: `implementado-{320,390,1440}.png` na mesma pasta de evidências.

Primeiras execuções revelaram harnesses/contratos visuais antigos e um recurso debug local de rede ausente. Foram reconciliados com a interface aprovada, mantendo verificações dos handlers tradicionais, fila/UID e operações de ponto autenticadas; guardas Android não foram removidas. Resultados finais acima passaram. Não houve repetição da suíte geral inteira nem da homologação financeira/Mercado Pago, cujo backend permaneceu idêntico.

## Preservação e limites

Master local permanece `0795b8b`. Nenhuma Function, Security Rule, gate comercial, concessão financeira, assinatura, grupo ou usuário produtivo foi alterado. Árvore `functions/`, clientes Play/checkout web/Planos e dependências JS foram comparados com a master. O AAB15 conserva SHA256 `3A8C6F9E1F4B4603523DA95C198365954A21AC65FD90899EB27A21356D8C30BC`.

App Check não foi relaxado nem substituído. Seu enforcement remoto continua dependendo de conferência pelo titular, como identificado no diagnóstico; não foi criado bypass ou token debug produtivo. Configuração OAuth, fingerprints e provedor **não foram alterados remotamente pelo agente**.

O proxy first-party está preparado em `netlify.toml` e `public/_redirects`, com no-store antes da SPA, mas **não foi publicado**. No deploy futuro autorizado, preservar o `_redirects` do novo build e não usar os empacotadores históricos que o sobrescrevem. As flags de OAuth documentadas não são gates de assinatura.

## Única rodada administrativa e homologação

Executar [RODADA-ADMINISTRATIVA.md](RODADA-ADMINISTRATIVA.md): reúne Play App Signing, SHA-1/SHA-256, Google Provider, preservação password, política de contas, consentimento, cliente OAuth web, domínios, JSON atualizado e App Check. O SHA-1 de upload foi extraído do AAB15 existente, poupando intervenção na keystore. Somente o certificado de **App Signing da Play** ainda precisa ser conferido no painel; não confundir com upload.

Depois dessa rodada: conferir o arquivo/cliente final e realizar homologação real de login, vínculo, reauth, cancelamento, logout e preservação de conta em Android Play, desktop, Android PWA e iPhone Safari/PWA instalado. Prova física, geração de pacote e publicações exigem etapa/autorização próprias. Em especial, validar `/__/auth/handler` no host first-party antes de habilitar redirect mobile no build destinado à publicação.

**Situação:** implementação pronta para a rodada administrativa e homologação; Issue #35 permanece aberta, em validação. Seus critérios de publicação e aceite físico ainda não estão concluídos. Nenhuma outra Issue foi iniciada.
