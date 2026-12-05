# Candidata 11 / 1.1.0 — DS2 e validação Play

03-12-2026. Direção do titular: aceite visual DS2 concedido, suspender homologação exaustiva em emuladores/DEV e priorizar teste interno Play. Maior código conhecido informado pelo titular: 10. Autorizada candidata 11/1.1.0, sem publicação automática; ativação dos planos-base será feita manualmente pelo titular.

## Artefato pronto para teste interno

| Campo | Evidência final |
| --- | --- |
| Pacote | br.dev.acstech.ap1303 |
| Versão | 1.1.0 / versionCode 11 |
| Variante | playQa, não depurável; teste interno, não promoção pública |
| AAB nomeado | output/Ta-no-Ponto-11-1.1.0-DS2-TesteInterno.aab |
| Tamanho | 10.738.543 bytes |
| SHA256 | 84B459E4F149B9042055C749323593779328784A9D2F2F374D28AB3A983875E5 |
| Certificado upload SHA256 | d000f2d0df9ac8df6d0f1b1bcf2ea8f01c09f53e9c3dcfc837c9437691156734 |
| Fonte | 3afe8c4, incluindo b39d664 |
| Backend | ponto-app-1c55a, sem emuladores ou host local |
| Fingerprint QA | 1ff7a3f70612a3a8d6786681db20bf0e87f0c3acd2088d34109fcc2d1cc7b705 |

Caminho absoluto: `C:\Users\ander\projetos\app-ponto-3\.worktrees\ds2-issue19\output\Ta-no-Ponto-11-1.1.0-DS2-TesteInterno.aab`.

## Consolidação e alterações mínimas

- ae9ca8b (base da QA10/Free9) é ancestral do DS2. Nenhum merge necessário. Backend, serviços de autenticação/cobrança e Rules permanecem iguais à base. Reaproveitados produtos, plugin Billing, Developer API, entrega, ACK/RTDN e assinatura DPAPI das Issues #9/#12/#15.
- Os scripts e Gradle fixavam versionName 1.0.0. Commit 3afe8c4 altera somente versionamento: versão semântica validada pelo mesmo utilitário no preparador/validador; versionName/versionCode nativos vêm de Provider adiado da configuração local. Debug continua sem exigir metadados de release. Mantidos identidade, aprovação, assinatura, gates, isolamento QA e proteção da cobrança pública.
- Reaproveitados na worktree metadados de assinatura e configuração pública do cliente Firebase; keystore permanece no caminho externo original, senhas DPAPI somente no processo. Nenhuma chave privada/senha copiada. A primeira tentativa de cópia ampla foi rejeitada pela revisão automática; após inspeção confirmando ausência de segredos nesses metadados/configuração pública, a preparação restrita foi aprovada.
- Configurações locais isoladas apontam 11/1.1.0. Root QA10 e seus arquivos locais/artefatos não foram alterados. O diff gerado de capacitor.settings.gradle permanece local e fora do commit.

## Verificações essenciais executadas

- 18 testes finais aprovados de versão, guardas release/QA, ambiente e Billing; lint dos arquivos alterados aprovado. Sem suíte completa, auditoria geral ou repetição de homologação DEV.
- Build web mobile-release aprovado. Preparador QA existente executado e fingerprint conferido antes/depois da compilação. Chave de upload verificada pelo helper existente, incluindo prova local de assinatura, sem imprimir segredos.
- `android-assinatura-local.ps1 -Acao qaBundle`: **BUILD SUCCESSFUL in 1m24s**, 197 tarefas. Sem bypass de validação, sem APK debug, upload ou deploy.
- Bundletool 1.18.1 validou AAB e manifesto real: pacote/versão corretos, não debug, usesCleartextTraffic=false, sem Network Security debug. Jarsigner confirmou `jar verified`; certificado extraído por keytool corresponde ao aprovado. A primeira extração textual do digest usou Split inadequado; corrigido o parser, sem alterar ou reassinar o AAB.
- 79 assets preparados conferidos por hash com o AAB; stamp final/Capacitor/fingerprint e splash DS2 presentes. Nenhum XML ap1303_network_security de debug no AAB. BuildConfig playQa confirma Billing=true somente nesta variante; release público mantém false. Edição Play sem cuidados preservada.
- Function oficial consultarAssinatura consultada sem autenticação: HTTP401/UNAUTHENTICATED esperado, distinto do HTTP500/exports ausentes dos emuladores. Não equivale a teste autenticado, mas não reproduziu a falha local. Investigação DEV suspensa, sem migração de seus dados ou mudança no código do DS2 para contornar o emulador.

Logs/metadados locais: `output/issue25-comercial-{essenciais-final,lint,chave,web,endpoint,gates}.*`, `output/issue25-candidata11-{preparar,bundle,bundletool,jarsigner,cert}.log`, manifesto XML e artifact.json. AAB original Gradle em `android/app/build/outputs/bundle/playQa/app-playQa.aab`; cópia nomeada acima tem o mesmo hash. Avisos Gradle obsoletos não foram tratados nesta rodada.

## Prontidão comercial observada e limites

Consulta somente de leitura ao backend oficial: configuração privada `assinaturasConfiguracao/google_play` ausente; homologacaoAtiva, entregaTesteAtiva, direitosHomologados, reconhecimentoTesteAtivo e inicioCompraTesteAtivo efetivamente false. Grupo fictício já existente ativo, em transição e fora de allowlist. Nenhum gate, plano, membro, dado ou permissão alterado.

Preços/cadastro existentes preservados: Prata R$14,90/mês (`ta_no_ponto_prata`), Ouro R$29,90/mês (`ta_no_ponto_ouro`), Diamante R$49,90/mês (`ta_no_ponto_diamante`), base mensal. Titular informou última situação inativa e assumiu conferência/ativação manual. Não houve nova conferência remota de produtos/licença: browser access host indisponível. VersionCode foi autorizado pelo titular, não observado pelo agente na Play.

Este AAB usa o circuito QA existente: compras de teste licenciadas, grupo específico e gates privados. Endpoints atuais recusam compras reais; release normal mantém contratação desligada. Não promover esta variante QA diretamente à produção nem apresentar geração do AAB como monetização homologada. Após validar o circuito, a liberação comercial pública permanece etapa controlada posterior. Nenhuma declaração de compra, entrega, ACK ou RTDN real aprovada nesta rodada.

## Roteiro único de validação pela Play

1. **Teste interno:** titular confere código livre e envia somente o AAB nomeado. Após o aceite do envio, registrar código11 consumido. Atualizar o pacote oficial pela Play, preservando dados; não desinstalar nem substituir Free9 por APK assinado localmente. `.dev` é outro pacote.
2. **Prontidão da compra:** titular confere/ativa bases mensais e preços, conta de teste licenciada e faixa interna. Antes da sessão, preparar janela privada somente para o grupo fictício existente, com inventário e snapshot, retomando as proteções já documentadas em docs/mobile/83-retomada-cobranca-play.md. Configuração inexistente não deve ser tratada como janela aberta. Não habilitar público, outros grupos ou migração em massa.
3. **Compra e direitos:** titular abre Planos no pacote11 com conta licenciada; conferir nome/preço/base e meio de pagamento explicitamente de teste. Executar compra fictícia. Confirmar Developer API, produto/grupo/titular, direito e cotas atômicos; repetir consulta sem duplicar concessão. Registrar estado/hash do token, nunca token bruto no GitHub.
4. **ACK e RTDN:** conferir entrega antes de reconhecimento; verificar acknowledgementState na API e evento real correlacionado no transporte RTDN. Reaproveitar handlers e scripts existentes; teste de transporte sem compra não prova reconhecimento de compra.
5. **Restauração:** fechar/reabrir ou usar consulta de compras existentes com a mesma conta/grupo; confirmar recuperação do direito sem novo pagamento, extensão indevida ou duplicata. Não limpar dados para simular restauração.
6. **Cancelamento:** titular cancela a assinatura de teste na Play; conferir evento/API e estado no backend, direitos conforme validade e bloqueio após expiração confirmada. Não declarar o ciclo aprovado apenas por mensagem do aplicativo. Repetir cenários necessários nos três produtos, reaproveitando evidências comuns.
7. **Fechamento:** encerrar a janela privada restaurando configuração aprovada; registrar resultados, pendências e decisão sobre o fluxo real/pacote público. Não converter grupos existentes automaticamente.

Sem operações de compra pelo agente nesta rodada. Nenhum upload, merge, push, deploy, migração, publicação ou alteração na produção. Aceite visual DS2 preservado; Issues #9/#12/#15/#25 continuam abertas onde falta evidência comercial.
