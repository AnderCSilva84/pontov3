# Grupo ativo e Minha conta — lote local sobre ecbe2a7

## Entregue sem mudança estrutural

Nome do grupo no cabeçalho DS2 de Home, Ponto e telas com PageHeader. Texto longo é truncado no cabeçalho, com nome completo no title e na área Minha conta; o layout compacto não depende da linha de identidade escondida no mobile.

Minha conta apresenta nome, e-mail, provedores Firebase, grupo ativo, papel (e titularidade quando confirmada) e plano vigente retornado por consultarAssinatura. Não presume Free quando há erro ou informação ainda não confirmada. A conta pagadora Play continua independente da identidade Firebase.

Sair da sessão permanece separado da exclusão pessoal. A tela explica que desvincular-se e excluir um grupo são operações distintas e indisponíveis ali; não oferece botões sem autorização backend. Os formulários, confirmações, reautenticação Google/password, timeout e recibos do hotfix ecbe2a7 foram preservados.

O novo listener lê somente `grupos/{grupoId}` do vínculo já autorizado. Não altera `dadosGrupo`, autenticação, Rules, App Check, filas, plano ou notificações. Cancela a assinatura ao desmontar e descarta respostas tardias por UID/contexto. Consultas do plano também descartam resposta após desmontagem/troca de identidade.

## Diagnóstico dirigido: múltiplos grupos exigem autorização estrutural

Evidências existentes:

- `functions/grupos.cjs`: um documento `vinculosUsuarios/{uid}` com campo singular `grupoId`; criarGrupo recusa conta que já pertence a um grupo.
- `functions/grupos-contexto.cjs`: bancoDoUsuario resolve o banco exclusivamente por esse vínculo.
- `firestore.rules`: userExists do grupo exige que o `grupoId` singular do vínculo corresponda ao grupo consultado; escrita/listagem dos vínculos bloqueadas no cliente.
- `src/services/auth.js` e `dadosGrupo.js`: um grupo ativo por sessão, com listeners e caminhos derivados desse vínculo.

Consequência: não há lista autorizada de múltiplos grupos por UID, ingresso autônomo por convite nem troca de grupo suportada. Um seletor ou preferência local não poderia autorizar outros grupos com segurança. Não foram implementados seletor, memorização ou migração.

Sem grupo, permanece o cadastro Google aprovado: criar grupo ou orientação de acesso à conta que já participa de um grupo. O botão “Já participo de um grupo” não constitui aceitação de convite para um UID novo. Com um grupo, o acesso automático existente é preservado e agora identificado.

## Proposta para aprovação futura — não implementada

1. Definir relação de memberships por UID/grupo, mantida por endpoints autorizados, preservando os UIDs atuais e compatibilidade do vínculo singular durante transição. Projetar convite e aceitação com identidade confirmada, sem associação automática por e-mail.
2. Autorizar grupo explicitamente em cada operação backend/Rules contra membership ativo e regras do plano. Não usar um ponteiro global por UID como seleção de todas as sessões: abas e aparelhos podem operar em grupos diferentes.
3. Oferecer seleção apenas de memberships comprovados. Guardar último grupo por projeto/UID como preferência, revalidada ao abrir a sessão; revogação remove acesso e seleção.
4. Troca controlada: suspender envios, capturar UID/grupo de cada operação, cancelar listeners, desmontar providers, separar caches/assinaturas/notificações e reabrir o contexto autorizado. Fila offline permanece vinculada ao grupo original; resultados tardios não atualizam outro grupo. Nunca relabelar pendências para liberar troca.
5. Tratar separadamente sair, abandonar membership, transferir titularidade, excluir identidade e encerrar grupo, preservando cobrança/retidos e restrições comerciais existentes.
6. Antes de migrar, aprovar contrato de dados/Rules/endpoints, estratégia reversível e testes de concorrência, revogação, múltiplas abas/dispositivos, benefícios por grupo e filas pendentes. Nenhuma migração ou nova Rule foi realizada neste lote.

## Evidências e homologação

Logs locais na raiz original: `output/issue35-grupos/`. Testes dirigidos abrangem leitura do documento correto, atualização, grupo inativo, erro, mudança de UID e evento após unsubscribe, além de regressão de reautenticação/exclusão. Teste de renderização cobre nome, e-mail, provedores vinculados, grupo, papel e ausência de Free presumido. Os testes emulados de exclusão já aprovados foram reaproveitados: backend e fluxo destrutivo não mudaram.

Resultado: 19 testes dirigidos, 1 de interface e 3 regressões Home/Ponto aprovados, zero falhas/ignorados; lint e builds PWA/frontend Android aprovados. O harness das regressões informou porta HMR já ocupada, sem impedir os testes SSR. Compatibilidade física e visual de cada aparelho permanece para o titular.

Para homologação em `http://localhost:5315`: reabrir a prévia, conferir nome do grupo em Home/Ponto/Minha conta em celular e desktop; conferir nome longo, papel e plano contra o grupo conhecido. Sair e entrar com outra conta de homologação: o grupo anterior não deve aparecer. Verificar login Google e tradicional e as confirmações do hotfix em conta descartável; não excluir grupos ou contas produtivas para testar.

Issue #35 permanece Em validação. Sem deploy, merge, AAB, compra, migração ou alteração de grupos produtivos. AAB15/16/17 preservados; o AAB17 anterior não contém este lote web local.
