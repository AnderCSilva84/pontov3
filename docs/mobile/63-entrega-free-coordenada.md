# Entrega coordenada Free — 20/11/2026

Fonte: `6ff9325` e `1624c01`. Escopo fechado: Free com login próprio do funcionário, até dois cadastros, módulos autorizados pelo administrador, visual existente preservado e cobrança desligada. Melhorias novas ficam no backlog; não repetir validações aprovadas sem mudança relevante.

## Código e motivo

`functions/grupos.cjs` cria grupos novos com `assinaturasAtivas:true`. Esse campo ativa a resolução do plano e suas cotas; não ativa cobrança. Antes, um grupo novo nascia em transição e dependia de intervenção para aplicar o Free. A chamada repetida continua preservando grupos existentes, sem migração em massa.

Os testes exercitam o provisionamento real, duas inclusões concorrentes, recusa da terceira, vínculo sem cadastro duplicado, login Auth, permissões e isolamento. O teste histórico de compartilhamento agora autoriza Compras explicitamente: contas novas começam apenas com Ponto, conforme decisão aprovada.

## Entrega verificada

- 8 testes direcionados aprovados, zero falhas/ignorados, em Auth/Firestore isolados. Complementam as evidências62; não somar lotes sobrepostos como cenários únicos.
- Manifesto `63-lote-free.json`: 37 Functions. Inclui permissões, ponto, cadastro, tarefas, compras, lembretes/push e correções já revisadas do Escritório; Functions de processamento de compras Play/RTDN ficam fora do lote.
- Deploy das37 concluído; todas ACTIVE/Node24. Identidades e gatilhos preservados. 28callables recusaram chamada sem autenticação; 26Functions fora do lote conservaram updateTime.
- Rules publicadas somente após verificar Functions. Ruleset `29fcb833-d5fe-4175-949e-a015a4634ad3`; SHA256 remoto/local idêntico: `63f9c8d6a624357fd4be4e165449ddec708be9de2401309106c776d4bee95ec6`.
- Leitura remota antes/depois: cinco gates pagos false, zero grupos permitidos, sem direito concedido ao grupo fictício; reserva anterior expirada. Nenhuma migração global.
- CLI compilou Rules com avisos de análise estática já presentes; compilação e publicação concluídas. Não ocultar avisos nem tratá-los como testes físicos.

Evidências locais ignoradas: `output/rollout63-{provisionamento,deploy-functions,verificacao,deploy-rules}.log`, inventários Functions antes/depois, verificação JSON, comparação Rules e gates depois. Verificador reutilizável: `scripts/verificar-rollout-free.cjs ponto-app-1c55a`.

## Candidata Android

Maior código na Play conferido visualmente:8. Candidata9/1.0.0 gerada em release normal, sem opt-in de compra QA, projeto final `ponto-app-1c55a`, sem emuladores/host remoto. BuildConfig `BILLING_COMPRAS_HABILITADAS=false`, cleartextfalse, sem debuggabletrue.

Arquivo `output/Ta-no-Ponto-9-1.0.0-Free.aab`, SHA256 `c61a3931e0f3ab91241caeb7689e002979a71d61fb00db66a4556fa9961e69a7`. Bundletool aprovou estrutura; 609payloads tiveram assinatura criptográfica e certificado de upload aprovado conferidos. Build e validador release aprovados sem bypass dos guards.

Upload, revisão e publicação interna concluídos. A Play confirmou “Disponível para testadores internos” em 20/11/2026. ReleaseID8 contém versionCode9. Revisão mostrou dois avisos de desofuscação/símbolos nativos, nenhum dispositivo perdeu compatibilidade. Instalação e aceite físico pendentes. Não promovida a produção. PWA público não publicado.

## Único roteiro de aceite do delta

1. Atualizar pela Play sem desinstalar/limpar dados; confirmar abertura/sessão. Usar grupo fictício Free, nunca dados reais.
2. Administrador vincula login a func1/func2 existentes (não criar terceiro cadastro); autoriza um módulo adicional para um deles. Conferir nomes/permissões.
3. Funcionário entra com seu login: vê o próprio ponto e apenas os módulos autorizados; não vê dados do colega, Escritório ou QR fiscal. Registrar sequência própria válida no local autorizado.
4. Administrador revoga o módulo adicional; funcionário perde acesso. Verificar bloqueio sem GPS/fora do raio e repetição sem duplicar registros. Não apagar/reabrir jornadas já encerradas para repetir o passado.
5. Conferir autoria/horários/cota no backend e registrar resultados em uma atualização consolidada. Encerrar apenas os itens efetivamente aprovados.

Pendências para lançamento Free: esse aceite físico do novo fluxo, negativos essenciais/FCM de negócio e compatibilidade/PWA conforme matriz39; confirmar prontidão final antes da promoção pública. Cobrança, Mercado Pago e validação bancária não bloqueiam o escopo Free aprovado. Nenhuma compra foi iniciada.

Projects atualizado em uma consolida??o: #7/#9/#11/#16 com itens conclu?dos e pend?ncias separados; statuses preservados (#7/#9/#16 Em andamento, #11 Em valida??o). Nenhuma issue encerrada sem aceite. C?digo9 consumido pelo upload; configura??o local passou a indispon?vel para evitar reutiliza??o.
