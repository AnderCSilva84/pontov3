# Issue #35 — evidências recuperadas e pendências efetivas

14/12/2026. Este registro substitui a leitura de que seria necessário repetir a rodada administrativa. Ela já foi realizada pelo proprietário. Nenhuma nova configuração, teste, consulta remota ou geração de pacote foi executada nesta recuperação.

## Aprovado — não repetir

| Evidência | Resultado recuperado |
| --- | --- |
| `output/issue35-homologacao/config-validada.json` na raiz original, 08/12/2026 22:56 UTC | Projeto/package finais, cliente OAuth Web, quatro clientes Android/SHA-1 registrados, quatro SHA-256 registrados e certificado de upload conferidos. Domínios autorizados incluem localhost, domínios Firebase e `ponto.acstech.dev.br`. |
| Mesmo registro, JSON final | Hash `110aef62e6dd1e5efdff8f791195bc46e7a2462b5ce06f692d9170a84cacca53`, igual ao conferido no Gate 06-A; arquivo ignorado pelo Git. Não solicitar novo download/cadastro sem evidência de mudança. |
| `output/issue35-homologacao/github-evidencia.txt` | Rodada administrativa concluída, recurso `default_web_client_id` conferido com OAuth Web. App Check/Rules preservados; aprimoramento de App Check não foi imposto como requisito adicional. |
| `output/issue35-homologacao/resultado17.json`, `bundletool17.log`, `jarsigner17.log` | AAB17 compilado/assinado e validado anteriormente; 85 assets iguais, produção Firebase, Billing comercial, sem debuggable/cleartext. Fonte antiga `f85585c`; não substitui o novo AAB18. |
| `output/issue35-homologacao/pwa-http.json` | Helper/handler **locais** 200, no-store, sem fallback SPA; não comprova redirect real HTTPS. |
| Reconfirmação pessoal do proprietário nesta manhã, 14/12/2026 | SHA-1/SHA-256 Play App Signing e certificados de upload corretamente cadastrados; Google e e-mail/senha ativos. Não reconferir nem reconfigurar estes itens. |
| Confirmação pessoal no Play Console em 14/12/2026 | Maior código enviado 15; produção 1.1.0 (15); 16/17 ausentes na Play. Próxima candidata definida **1.1.1 (18)**; 1.2.0 reservada ao planejamento comercial de 20/12/2026. |
| Gates 04–06-A | Homologação local 20/20; suíte geral 580 aprovados/77 condicionais ignorados/zero falhas; builds/lint/19 JUnit e exclusão efetiva isolada aprovados. Texto posterior dos três contextos de transferência: 10 testes dirigidos/lint aprovados. Não repetir estas baterias sem delta relevante. |

## Exclusivamente sem comprovação suficiente

1. **Efeito de CD ao integrar:** ainda falta identificar se merge na master aciona publicação automática Netlify e como a autorização futura irá abranger esse efeito. Preparar leitura pontual dessa configuração no gate de integração; não modificar CD agora.
2. **Novo artefato exato 1.1.1 (18):** ainda não gerado. A configuração privada `android/release.local.json` permanece historicamente em 1.2.0 (17), inclusive a flag antiga de disponibilidade. Antes da geração autorizada, preparar a versão 18/1.1.1 e reconfirmar disponibilidade, sem reaproveitar essa flag como prova nova. Preservar AAB15/16/17 e assinatura existente. Compilar/validar somente o novo pacote e seus assets/manifesto/certificado; não repetir diagnóstico Google/backend ou testes comerciais sem mudança.
3. **OAuth real da candidata final:** ainda falta registro de login novo/existente, vínculo com UID preservado, cancelamento, reauth e persistência/logout na versão final. Prioridade: PWA desktop com popup e Android instalado por faixa Play autorizada, que comprova o App Signing real. A homologação 20/20 emulada permanece válida, mas não comprova esse percurso. Usar somente contas de homologação autorizadas, sem compras nem alterações de assinatura.
4. **Audiência/consentimento OAuth:** nos registros recuperados não há evidência explícita de Testing/Production e cobertura dos testadores da faixa pretendida. Não repetir o painel inteiro: aceitar registro anterior ou confirmação pontual do proprietário sobre esse único item, caso ainda não documentado. Não alterar audiência automaticamente.
5. **Redirect first-party/iPhone, somente se incluído na liberação:** helper local não comprova HTTPS/Safari/PWA instalado. Manter opt-in desligado; validar origem/helper/retorno antes de habilitar. Isso não impede preparar o AAB Android ou validar popup desktop.

Não transformar ausência de um levantamento completo de enforcement App Check em novo bloqueio desta Issue: o registro anterior não encontrou enforcement de Function, e o controle existente foi preservado. Não introduzir configuração, bypass ou ampliação de escopo.

## Próxima sequência curta

1. Obter autorização explícita para integração e, separadamente, geração do AAB; conferir apenas HEAD/master e efeito de CD antes de integrar. Sem repetir suíte completa se o delta continuar documental/textual.
2. Com geração autorizada, preparar e validar **1.1.1 (18)** usando o JSON/assinatura já conferidos; não executar upload. A autorização atual de preparação não inclui gerar AAB.
3. Com distribuição de teste autorizada, instalar pela faixa Play e homologar Google real/UID/sessão; validar popup PWA em ambiente autorizado. Não confundir conta Firebase com conta pagadora Play.
4. Publicação e eventual redirect somente após resultados e autorização próprios. Rollback já definido no Gate 06-A continua válido; nenhum novo mecanismo necessário.

Resultado: a rodada administrativa de certificados, provedores, domínios e arquivo final está recuperada e reaproveitada. Restam os cinco pontos delimitados acima, não uma repetição do checklist. Sem merge, deploy, publicação, mudanças em dados/planos/assinaturas ou reprocessamento do protocolo histórico.
