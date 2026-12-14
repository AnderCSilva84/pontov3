# Gates 06-B, 06-C e 06-D — integração e AAB18

14/12/2026. **APROVADOS para entrega dos artefatos locais. Distribuição e publicação não executadas.** Este registro atualiza as pendências históricas dos relatórios anteriores, sem iniciar a versão 1.2.0.

## Gate 06-B

Proprietário confirmou oficialmente nesta data: OAuth **Production**, usuário **Externo**, sem necessidade de lista individual OAuth; maior versionCode enviado **15**, sem novos envios, **18 disponível**. Confirmações fornecidas pessoalmente pelo proprietário; nenhuma configuração remota foi alterada pelo agente.

PR conferido em `1e5856a26e261313386f5bb7222494bdd8c6759b`, master `0795b8bc747598b3cdb5fe51b17cb08316dab229`, integrável/sem conflito. Checks remotos ausentes. GitHub Actions: zero workflows; webhooks tradicionais: zero. Netlify ponto1303: build settings sem repositório/branch/provider, sem deploy key e zero build hooks. Não foi identificado mecanismo configurado de publicação automática do site ao merge. Nenhuma automação foi desativada ou modificada. Evidência sanitizada: `output/issue35-gate06b/netlify-leitura.json` no worktree issue35-google.

Rollback PWA anterior identificado: deploy `6b14bca029b66e2bc6fd3066`, ready, publicado em 06/12/2026 01:38:46.923 UTC; permalink `https://6b14bca029b66e2bc6fd3066--ponto1303.netlify.app`. Apenas identificado, sem restauração/publicação.

## Gate 06-C

[PR #62](https://github.com/AnderCSilva84/pontov3/pull/62) integrado por **squash** em 14/12/2026 15:20:27 UTC (12:20:27 Fortaleza). Commit integrado: **`def829b54e91798a52358ae5a4bcff6b3b6c77ca`**. Pai/base preservado: `0795b8b`. Branch original mantida; fonte original `1e5856a` preservada no histórico. Documentação posterior na branch original não muda a origem dos artefatos entregues.

Master local/remota conferida no commit integrado. Árvores Git de `def829b` e `1e5856a` idênticas: `281fe34260875c0fbb5e833166b1a81664ab3a05`. Nenhuma resolução manual ou mudança funcional na integração. Backend, Rules/índices, Billing e Mercado Pago sem novos deltas. Issue #35 continua **OPEN** e Project **Em validação**.

## Gate 06-D — artefatos

Build realizado no worktree isolado `.worktrees/master-integracao-autorizada`, HEAD `def829b`; tracked files limpos após a geração. Configuração privada de release neste worktree atualizada exclusivamente para **1.1.1 (18)**; configuração/artefatos anteriores do worktree original preservados. Dependências locais e JSON/assinatura já aprovados reutilizados. Nenhum segredo incluído em Git ou logs de entrega.

| Artefato | Resultado |
| --- | --- |
| AAB assinado | `output/issue35-aab18/Ta-no-Ponto-18-1.1.1-Google-Conta.aab` no worktree master-integracao-autorizada |
| Tamanho AAB | **11.123.209 bytes** |
| SHA-256 AAB | `BA071F85A81ECF5C091643ACF233A4B20776F6407585D325432DA1828240539F` |
| Identidade | `br.dev.acstech.ap1303`, versionName `1.1.1`, versionCode `18` |
| Build PWA | `output/issue35-aab18/pwa`, mesmo commit `def829b` |
| ZIP PWA | `output/issue35-aab18/Ta-no-Ponto-PWA-1.1.1-commit-def829b.zip`, **3.452.224 bytes** |
| SHA-256 ZIP PWA | `7BF6E768EE51CEAEC04628A61DA4BA2CE66FEC2EC42083E6F9FBEB1DC3F66656` |

O pacote PWA inclui a composição normal do build, `_redirects` e `_headers`; não foi submetido ao Netlify. Não reutilizar empacotadores históricos que sobrescrevem esses arquivos. Redirect OAuth permanece desligado; o proxy preparado não representa homologação de redirect HTTPS.

### Validações executadas

- Guardas de release/comercial existentes aprovadas, sem dispensa de segurança. Gradle `bundleRelease` com opt-in comercial e assinatura de upload existente: **BUILD SUCCESSFUL**, 198 tarefas executadas. Sem compra, alteração de gates remotos ou assinatura de usuário.
- Bundletool validou estrutura; manifesto extraído confirma package, 18/1.1.1, ausência de debuggable e cleartext desabilitado.
- Jarsigner validou assinatura; certificado extraído corresponde ao upload aprovado SHA-256 `D0:00:F2:D0:DF:9A:C8:DF:6D:0F:1B:1B:CF:2E:A8:F0:1C:09:F5:3E:9C:3D:CF:C8:37:C9:43:76:91:15:67:34`. Avisos esperados de certificado autoassinado/sem timestamp não equivalem a falha nem ao certificado App Signing distribuído pela Play.
- **85 assets internos** comparados byte/hash com as fontes locais de empacotamento, zero divergências. Firebase `ponto-app-1c55a`, destino produção, emuladores false/host vazio; edição Android sem cuidados. BuildConfig confirma Billing comercial habilitado. Recurso Web client ID gerado coincide com o JSON final aprovado.
- Bundles PWA/Android sem contas e módulos de fixture identificados pela varredura dirigida. Redirect desabilitado: PWA explicitamente `false`; Android sem opt-in. Manifestos de hashes em `bundles-integridade.json`.
- Novas verificações curtas pós-integração: **9 testes de coordenação/feedback e 1 de shell PWA aprovados**, zero falhas/ignorados. Reutilizadas suíte anterior 580/77/0, homologação 20/20 e demais evidências, pois a árvore integrada coincide com a aprovada. Sem repetição da rodada administrativa.
- AAB15, AAB16 e AAB17 conferidos por hashes contra recibo anterior: **todos preservados**. Nenhum upload realizado.
- Ocorrências de preparação limitadas: cópia de caches antigos encontrou limite de caminho Windows; arquivos necessários estavam presentes e compilação final passou. Verificador inicial de redirect gerou falso positivo por procurar duas strings não relacionadas; refinado para a configuração exata e confirmado `false`. Caminho inicial do recurso Google não correspondia à pasta gerada pelo plugin; leitura corrigida para `processReleaseGoogleServices` e correspondência confirmada. Nenhuma fonte produtiva alterada para contornar essas ocorrências.

Evidências no worktree master-integracao-autorizada, `output/issue35-aab18/`: `resultado18.json`, `bundle18.log`, `release-validar.log`, `bundletool18.log`, `manifest18.xml`, `jarsigner18.log`, `certificado18.log`, `google-client-verificado.json`, `bundles-integridade.json`, `pos-integracao.log`, `pwa-shell.log` e logs de builds.

## Homologação real — após autorização de distribuição

1. Upload do AAB18 na faixa autorizada e atualização pela Play, sem desinstalar ou limpar dados; conferir 1.1.1 (18). Isso testa App Signing real, diferente da chave de upload.
2. Com contas destinadas à homologação, Google novo/existente: preservar um único UID/grupo, permissões e plano; sem compras. Vincular Google à conta password e entrar pelos dois métodos sem duplicação.
3. Cancelar o seletor; confirmar erro recuperável, persistência ao reabrir, logout e reautenticação com mesma identidade. Conferir que conta diferente não autoriza operação.
4. Exclusão apenas de conta explicitamente descartável/autorizada: protocolo único, confirmação final e recibo/logout; preservar outro integrante/histórico e recusa do titular bloqueado. Não executar o protocolo histórico nem excluir contas produtivas.
5. PWA desktop: homologar popup em origem autorizada com o build correspondente; PWA mobile/iPhone conforme liberação. Redirect continua fora desta rodada.

Esses testes reais ainda não foram executados; AAB gerado/assinado não comprova OAuth físico ou instalação Play.

## Rollback e limites

Git: se necessário, reverter `def829b` em branch própria com revisão/autorização; não reset/force push na master. PWA: nenhum deploy novo para reverter; após futura publicação, restaurar o deploy anterior conferido mediante autorização, sem apagar filas/cache privado/dados do usuário. Android: artefato ainda não distribuído; após distribuição, eventual correção exige novo versionCode superior e autorização, sem downgrade, troca de assinatura ou limpeza de dados. Não recriar contas removidas nem reprocessar protocolos.

Pendências efetivas: autorização específica para upload/distribuição/publicação e homologação Google real dos artefatos finais. Código18 foi reconfirmado livre para esta geração; reconferir antes de upload se houver novos envios. Sem deploy Firebase/Netlify, upload Play, alteração de backend/Rules/App Check, preços/planos/assinaturas ou início da versão 1.2.0. Issue continua aberta até aceite final.
