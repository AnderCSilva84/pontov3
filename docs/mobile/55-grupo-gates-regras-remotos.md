# Grupo, gates e regras remotas — 18/11/2026

Revisão de leitura #9/#12/#7 após configuração54. Projeto explícito ponto-app-1c55a. Não houve ativação, deploy, migração, arquivamento de cadastro, nova concessão IAM, compra, AAB ou publicação.

## Estado efetivamente consultado

- Gates homologacaoAtiva, inicioCompraTesteAtivo, entregaTesteAtiva, direitosHomologados e reconhecimentoTesteAtivo: nenhum igual a true. Lista de grupos permitidos vazia.
- consultarAssinatura ACTIVE, Node24, identidade padrão já usada, updateTime2026-11-16T01:42:44.650394281Z. Nova autorizarInicioCompraPlayTeste ainda404 NOT_FOUND.
- Release Rules aponta ruleset61c9fc1a-7710-4892-a938-23be3aafbf99, atualizado2026-11-16T01:46:50.383032Z. Fonte remota normalizada igual à base publicada681ac8a e diferente do arquivo local atual: cargos/escritorioConfiguracoes permanecem no delta de entrega integrada.
- Reserva do início QA usa assinaturasEventos, já protegido por negação de acesso direto. O lote de duas Functions não depende das novas regras contábeis. Não incluir Rules nesse deploy seletivo.

## Grupos conhecidos: leitura sem alteração

| Fixture | Estado | Uso | Pendências |
| --- | --- | --- | --- |
| Free da rodada27 | Comercial ativo, Free, titular/Auth/perfil/vínculo ativos, sem exclusão |3 funcionários,4 membros,1 lista,0 tarefas/lembretes/jornadas abertas |1 funcionário acima da cotaFree2; preservar cadastros e cenário de Free. Não foi autorizado para início Play pelos gates |
| Play anterior | Transição comercial, Free, titular/Auth/perfil/vínculo ativos, sem exclusão |1 funcionário,2 membros,2 listas,9 tarefas,1 lembrete,0 jornadas abertas |Sem excedentes; grupo comercial ainda desativado e não permitido para Play. Exige revisão de habilitação/migração própria |

Ambos sem documento de direito, compras ou entregas Play encontrados. Nenhum bloqueio no inventário de leitura; alertas de cadastro/local e compartilhamento continuam, sem certificar ponto físico ou filas do aparelho. Contagens não provam ausência de pendência entre canais fora do inventário. UID/e-mail/grupo exato não entram no GitHub; identificadores e inventários detalhados ficam em output ignorado.

Decisão: não reutilizar silenciosamente a fixture Free, não apagar o terceiro funcionário e não ativar o grupo antigo só para fazer o teste passar. Grupo de compra ainda não foi definido/habilitado para essa etapa. A conta Google licenciada e o grupo autenticado Firebase são contextos distintos; confirmação da conta Play anterior não escolhe grupo automaticamente.

## Lote seletivo concreto para próxima rodada

[Manifesto55](55-lote-seletivo-play.json): hashes atuais da fonte após240ef00, duas entradas us-central1, criação da autorizarInicioCompraPlayTeste e atualização da consultarAssinatura. Metadados/grupos/gates são fotografias, não autorização nem monitor contínuo.

Comando preparado, **não executado**:

```powershell
firebase deploy --project ponto-app-1c55a --only functions:autorizarInicioCompraPlayTeste,functions:consultarAssinatura
```

Na execução futura:

1. Revalidar head/hashes e ausência de mudanças de gates/grupos desde a fotografia; manter cinco gates desligados e lista vazia. Guardar metadados completos antes para comparar fora do lote.
2. Criar/atualizar somente essas duas Functions. Confirmar identidade/Node24/região e ausência de alterações nas demais. Não repetir RTDN, agendamentos, lote42 ou Rules; nenhuma nova identidade é necessária para essa callable Firestore.
3. Confirmar que a nova callable rejeita anônimo e que consultarAssinatura permanece compatível com cliente antigo e grupos em transição. Nenhuma compra ou chamada autenticada de escrita automática nessa publicação.
4. Com lote implantado/inspecionado, definir explicitamente grupo QA remoto e plano de habilitação/reversão. Smoke autenticado do início cria reserva privada; deve ser planejado como escrita de teste, não como leitura.
5. Somente depois preparar aprovações/config QA, maior código, assinatura/AAB e faixa interna. Escolha do grupo, ativação e compra exigem seus resultados próprios; não estão incluídas nesta revisão.

O delta integrado permanece quatro endpoints+Rules conforme roteiro53; cargos/empregador e clientes correspondentes serão entregues na etapa integrada, sem concluir essas publicações por este lote QA.

## Aceites da rodada

- [x] Consultar gates/grupos e comparar fonte Rules remota, sem escrita.
- [x] Confirmar existência/identidade/runtime da consulta e ausência da nova callable.
- [x] Preparar lote seletivo e hashes atualizados, com sequência e limites.
- [ ] Implantar seletivamente e verificar metadados/smoke, mantendo compras bloqueadas.
- [ ] Definir grupo e habilitação controlada, SDK remoto autenticado e candidata/compra fictícia.

Nenhuma nova suíte executada: revisão de dados/metadados/regras, sem mudança de produto. Configuração QA54 e suas validações anteriores preservadas. Banco Play ainda aguarda ação externa informada pelo titular; não foi consultado o perfil de pagamentos nesta rodada. #14 permanece cancelada.
