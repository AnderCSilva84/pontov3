# Exclusão de conta — hotfix local

## Evidência e causa

O titular confirmou posteriormente a conclusão da exclusão no PWA, com recibo final, após aproximadamente três tentativas. Não há registro do erro das tentativas anteriores: não é possível atribuir a esse evento uma causa raiz única. O código já permitia Google sem senha; não havia evidência para remover controles do backend.

A revisão dirigida identificou duas lacunas reproduzíveis: `confirmarIdentidade` continuava após um resultado `{redirect:true}` em vez de aguardar o retorno OAuth e uma nova confirmação explícita; e a chamada usava o timeout padrão do SDK de 70 segundos, enquanto `contaOperacao` permite 120 segundos. O primeiro caso foi reproduzido em teste cliente e agora impede o envio. O segundo podia produzir resultado incerto em operações demoradas; o prazo foi alinhado, sem alegar que ocorreu no caso relatado. Cancelamento, erro de senha e resultado incerto eram pouco diferenciados na interface.

## Mudanças

- `src/services/conta.js`: mantém confirmação Google para Google-only, mesmo se receber senha indevida de autofill; vinculados podem usar Google ou senha; password-only conserva senha. Redirect não autoriza ação pendente. Renovação de token e guarda de UID continuam exigidas. Timeout local alinhado a 120 segundos.
- `src/utils/contaFeedback.js`: distingue cancelamento, senha inválida, conta diferente, redirect e resultado remoto desconhecido. Mensagens de restrições do servidor são preservadas.
- `src/pages/Conta.jsx`: mostra andamento e explicita que registrar o pedido não conclui a exclusão; mantém as duas confirmações e recibo final.
- Testes: `conta-client.test.cjs`, `conta-feedback.test.js`, `google-exclusao-emulador.test.mjs`.

## Validação

- 32 testes dirigidos cliente/Google/fila local aprovados, sem ignorados.
- 22 testes de Auth/Firestore emulados aprovados, sem ignorados, incluindo Google-only, senha, vinculada por Google e por senha; tokens Auth verificados pelo Admin no projeto demo e exclusão pelo módulo real do backend.
- Testes de retenção, titularidade, concorrência, recuperação, grupo e assinatura preservados; alvo arbitrário recusado. Contas e assinaturas desses testes são exclusivamente fictícias nos emuladores.
- 1 teste de interface aprovado: composição e confirmação Google sem campo de senha preservadas.
- Lint, build PWA e frontend Android aprovados. Nenhum Java/plugin nativo foi alterado; homologação física Android permanece pendente.
- Primeiro acesso: teste de observador passou de snapshots ausentes em cache para estado `novo` confirmado pelo servidor, sem reload. Nenhuma mudança necessária em `auth.js` ou `CadastroGoogle.jsx`. A atualização anterior do Chrome não permite inferir uma falha específica de cache; uma aba já aberta precisa carregar a nova versão do build uma vez.

Logs: `output/issue35-exclusao/` na raiz original. PWA local atualizado em `http://localhost:5315`. O projeto Firebase usado pela prévia é real: somente o titular deverá testar ações destrutivas em contas de homologação descartáveis autorizadas.

## Reteste físico curto

1. Reabrir o PWA local para carregar o hotfix. Entrar com Google novo de homologação: apresentar criar grupo/já participo sem outra atualização de página.
2. Em conta descartável Google, abrir Minha conta, cancelar a confirmação e conferir mensagem sem envio; repetir com a mesma identidade.
3. Registrar pedido: conferir mensagem de que a conta ainda existe. Ler os dados retidos, resolver as restrições legítimas e só então confirmar a exclusão definitiva. Não repetir envio enquanto houver andamento; em resultado incerto, usar Atualizar status.
4. Conferir recibo final e logout. Repetir com conta descartável tradicional e vinculada, comprovando os métodos de confirmação disponíveis.
5. Não excluir conta produtiva com assinatura para testar. Preservação comercial foi coberta em emulador; inspeção produtiva é somente leitura.

Issue #35 permanece **Em validação**. Não houve deploy, merge, compra ou alteração de Rules, App Check, gates ou dados produtivos. O AAB17 anterior permanece intacto e **não contém este hotfix**; nenhum novo APK/AAB foi gerado.
