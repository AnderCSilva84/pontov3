# Gate 06-A — preparação para integração e publicação

14/12/2026. **Preparação aprovada com ressalvas; publicação não liberada.** Homologação local 20/20 confirmada. Referência aprovada preservada: `143508b116de920099c500d70e57ac0d83b9b9bb`. Sem merge, deploy, upload Play ou alteração de configuração/dados produtivos.

## Estado reconferido

- Master remota: `0795b8bc747598b3cdb5fe51b17cb08316dab229`, sem avanço desde Gate 05 e ancestral da candidata.
- [PR #62](https://github.com/AnderCSilva84/pontov3/pull/62): aberto, rascunho, `MERGEABLE`, merge state `CLEAN`. `statusCheckRollup=[]`: não há checks remotos registrados; isso não equivale a CI remota aprovada.
- Branch `feat/issue35-login-google` preservada, sem reset/rebase/force push ou mudança da master. Atualização autorizada do PR limitada ao novo commit/push do diff textual e documentação; sem editar título, estado, Issue, labels ou Project.
- AAB15, AAB16 e AAB17: hashes SHA-256 iguais às referências anteriores. Recibo local `output/issue35-gate06a/artefatos-preservados.json`. Nenhum artefato foi gerado ou sobrescrito.

## Correção exclusivamente textual

`src/components/ExclusaoConta.jsx` agora distingue, no contexto da pendência de titularidade:

1. **Legado:** outro administrador ativo; preparação em Gestão → Usuários cadastrados → Editar acesso, quando permitida.
2. **Comercial Free elegível:** escolher integrante oferecido em Ver opções de titularidade; a própria transferência prepara o novo titular. Não criar segundo administrador pela edição comum.
3. **Cobrança paga ou ainda renovável:** atendimento assistido, sem alterar assinatura.

Nenhuma mudança em handlers, estados, critérios de elegibilidade, autenticação, consentimentos ou backend. Ausência de destinatários não comprova grupo vazio nem permite excluir. Arquivos de Functions, Rules, Auth e integrações comerciais continuam iguais ao HEAD aprovado.

Novas verificações: **10 testes dirigidos aprovados, zero falhas/ignorados**, e lint dirigido aprovado; testes conferem os três textos, sua ocultação fora do contexto, recusa persistente e coordenação de estado. Log `output/issue35-gate06a/testes.log`. Não repetida a suíte completa porque não houve alteração funcional. Reutilizados os resultados do Gate 05: 580 aprovados/77 ignorados/zero falhas, lint geral, builds PWA/frontend Android e compilação Java/19 JUnit. Os bundles antigos foram preservados e **não contêm o novo texto**; reconstruir o commit exato no gate de publicação.

## Checklist operacional Google — não executar mudanças

**Atualização após recuperação dos registros:** a rodada administrativa já está concluída e não deve ser repetida. Certificados/provedores foram reconfirmados pelo proprietário em 14/12/2026; domínios, JSON e clientes OAuth constam na evidência local anterior. A tabela abaixo é referência histórica para publicação, não lista de tarefas novamente pendentes. Usar exclusivamente as pendências delimitadas em [EVIDENCIAS-ADMINISTRATIVAS-RECUPERADAS.md](EVIDENCIAS-ADMINISTRATIVAS-RECUPERADAS.md).

Base: [RODADA-ADMINISTRATIVA.md](RODADA-ADMINISTRATIVA.md). Reutilizar evidências anteriores ainda válidas; não recadastrar clientes, regenerar chaves ou alterar permissões para repetir conferências.

| Conferência no gate autorizado | Evidência necessária |
| --- | --- |
| Identidade | Projeto `ponto-app-1c55a`, package `br.dev.acstech.ap1303`, build final sem emuladores. |
| Provedores | Google e e-mail/senha habilitados; uma conta por e-mail e proteção contra enumeração preservadas. |
| Domínios | Domínio oficial `ponto.acstech.dev.br` e domínios Firebase necessários, sem curingas/origens desconhecidas. |
| Consentimento | Branding/URLs oficiais, escopos mínimos de identidade e audiência/testadores adequados. Proprietário decide qualquer mudança de audiência. |
| OAuth Web | Cliente Web correto, origem HTTPS oficial e URI Firebase preservada. Client secret nunca em frontend/Git/conversa. |
| Assinatura Android | Comparar SHA-1/SHA-256 de **Play App Signing**, inclusive rotação, com Firebase/clientes Android; distinguir da chave de upload. |
| JSON final | Arquivo ignorado `android/app/google-services.release.json` da worktree correta; projeto/package e OAuth Web conferidos; debug preservado. |
| App Check | Conferir registros/enforcement por plataforma/serviço, sem bypass, token debug produtivo ou mudança de regras. |
| Popup padrão | Testar por gesto login, cadastro, vínculo, reauth, cancelamento, UID e sessão com conta descartável autorizada. |
| Redirect opcional | Antes de habilitar flags, validar HTTPS/origem, proxy `/__/auth/*`, helper/handler sem fallback SPA, `no-store` e Safari/PWA instalado. Só depois considerar opt-in de redirect e authDomain oficial em gate autorizado. |
| Android distribuído | Homologar Credential Manager → credencial transitória → Firebase JS na instalação Play com App Signing real; compilação e emulação não comprovam esse percurso. |

Conferência local: JSON final corresponde ao projeto/package aprovados, com um OAuth Web e quatro OAuth Android. SHA-256 `110AEF62E6DD1E5EFDFF8F791195BC46E7A2462B5CE06F692D9170A84CACCA53`. Não foi exposto conteúdo do JSON nem segredo. Isso não comprova vigência remota ou sucesso de OAuth real.

**Dependências remanescentes:** autorização de integração/geração/distribuição e homologação Google real. Apenas audiência/testadores OAuth permanece sem registro explícito recuperado; obter confirmação pontual se não houver evidência anterior. Certificados, provedores, domínios e JSON já comprovados não precisam ser novamente conferidos. Canal de atendimento pago é observação operacional anterior, sem novo bloqueio para gerar candidato ou homologar login. Nunca usar contas reais de proprietário/clientes para exclusão.

## Versionamento — confirmação administrativa do proprietário

**Pendência resolvida por conferência pessoal do proprietário em 14/12/2026**, na tela **Todos os pacotes de apps**, pacote `br.dev.acstech.ap1303`: 15 versões enviadas, maior versionCode utilizado **15**, produção **1.1.0 (15) — Comercial**. Os códigos 16 e 17 não constam na Play. Esta evidência foi fornecida pelo proprietário, sem nova consulta automatizada.

Adotado **versionCode 18** para a próxima candidata, preservando a sequência dos artefatos locais 16/17. Adotado no planejamento **versionName 1.1.1**, proposto pelo proprietário para autenticação Google e correções de conta. **1.2.0 fica reservada no planejamento à revisão comercial de 20/12/2026**; isso não autoriza iniciar esse escopo nem cria reserva externa na Play.

Nenhum arquivo operacional de versão/assinatura, flag `versionCodeDisponivel`, configuração Android ou artefato foi alterado. A decisão está registrada apenas na documentação. Antes da futura geração/upload autorizados, reconferir que o código 18 continua livre e que nenhuma versão posterior foi enviada desde esta confirmação. AAB16/17 locais permanecem intactos, sem renomear ou reaproveitar seus códigos.

## Sequência proposta — sem executar

1. **Antes de integrar:** concluir evidências Google pendentes, aprovar correção textual/plano, reconferir HEAD/master/checks. Versionamento planejado: **1.1.1 (18)**, com disponibilidade a reconferir antes de gerar/enviar. Conferir automação de deploy do repositório/Netlify para que a autorização de merge não provoque publicação fora do escopo aprovado. Não modificar CD agora.
2. **Integração:** após autorização explícita, preferir squash do PR, preservando commits/baselines na branch. Se master avançar, avaliar o delta e testar dependências afetadas.
3. **Backend:** não há Functions, Rules ou índices novos para implantar neste PR. Não executar deploy geral nem alterar planos, assinaturas, dados ou protocolo histórico.
4. **Preparar PWA:** capturar deploy ID e pacote anterior para rollback; reconstruir exatamente o commit integrado e conferir projeto/ausência de fixtures. Manter popup e flags de redirect desligadas até validar infraestrutura. Preservar `_redirects`/`_headers`, sem empacotadores históricos que os sobrescrevem.
5. **Publicar PWA, se autorizado:** verificar assets/manifesto/cache/cabeçalhos e realizar roteiro real autorizado com contas descartáveis, preservando dados compartilhados. Validar helper/proxy antes de qualquer opt-in de redirect. Interromper expansão se falhar.
6. **Preparar Android, se autorizado:** novo AAB **1.1.1 (18)** necessário, pois AAB17 não contém hotfixes finais. Reconfirmar código livre, manter assinatura existente/Billing e conferir package, versão, projeto, assets, ausência de emuladores/fixtures/debug/cleartext. Não gerar nesta rodada.
7. **Faixa e distribuição:** upload somente com comando específico; homologar atualização pela Play, App Signing real, login/vínculo/reauth/cancelamento/sessão e exclusão/proteção. Distribuição pública somente após aceite e autorização próprios.

### Rollback

- Guardar commit, deploy ID, configuração pública e hashes anteriores antes da publicação.
- Git: reverter o commit de integração em branch própria com revisão/autorização; não resetar master nem usar force push.
- PWA: restaurar deploy/pacote anterior conferido mediante autorização, respeitando cache/sessão; não apagar filas offline, IndexedDB ou dados do usuário.
- Android: suspender expansão autorizadamente e preparar versão corretiva com versionCode superior; não downgrade, troca de assinatura ou limpeza de dados.
- Dados/Auth: exclusão concluída não é revertida pelo frontend. Não recriar usuários, restaurar documentos nem reprocessar o protocolo histórico. Backend/retenção ficam intactos.

## Parecer

Prontos: orientação dos três contextos, testes dirigidos, branch/artefatos preservados, compatibilidade com master, checklist e plano de publicação/rollback. Sem mudança funcional ou de segurança.

A pendência administrativa de versionCode foi resolvida: produção 1.1.0 (15), próxima candidata planejada 1.1.1 (18). Ainda impedem publicação segura: autorização explícita para integrar, gerar AAB e publicar; evidências vigentes de OAuth/App Signing e homologação real das plataformas/faixa, especialmente Android distribuído e redirect first-party se habilitado. Reconfirmar disponibilidade do 18 no gate de geração/upload. A ressalva histórica das três tentativas permanece, sem alterar o protocolo. Issue #35 deve continuar aberta.
