# AP1303 — encerramento da publicação DS2

04/12/2026, America/Fortaleza. Registro documental, sem build, deploy, alteração Firebase, cobrança, pacote Android ou mudanças remotas GitHub.

## Aceites oficiais do titular

O titular declarou **homologação visual PWA05 7/7** e **homologação em produção 10/10**, em 04/12/2026. Estes são aceites físicos/funcionais por relato do titular; não são novos testes executados pelo agente.

| Homologação em produção | Resultado declarado |
|---|---|
| Nova interface DS2 | Aprovado |
| Login e Gestão | Aprovado |
| Registro de Ponto | Aprovado |
| Tarefas e Compras | Aprovado |
| Lembretes e Alimentação | Aprovado |
| Cuidados e No Bolso | Aprovado |
| Tela de Planos e preços | Aprovado |
| Navegação mobile com Mais | Aprovado |
| Atualização do PWA anteriormente instalado | Aprovado |
| Preservação dos dados e da sessão | Aprovado |

Cliente DS2 homologado: `9b1268a9962cc8bf6880110a5e5b38df6a299c40`; preparação: `4df4693`; branch `pwa/ds2-integracao`. Aceite não inclui contratação web, cobrança recorrente, validação integral Android ou correção posterior da foto.

## Publicação e correspondência comprovadas

Consulta autenticada somente leitura à API Netlify em 04/12/2026 às 22:03:54 Fortaleza (05/12 01:03:54 UTC). Site `ponto1303`, ID `cf66ee21-9935-4013-8043-1471c62694e7`; domínio HTTPS `https://ponto.acstech.dev.br`.

| Marco | Deploy | Publicado em Fortaleza | Fonte comprovada |
|---|---|---|---|
| Anterior, hotfix #30 | `6b11d66af28d559d29dc2698` | 03/12/2026 17:51:57 | `45e840a` |
| Publicação oficial DS2 | `6b135cc9cb115be006ff1c0e` | **04/12/2026 21:37:37** | **`9b1268a`**, pacote da missão06 |
| Publicação intermediária | `6b1361922990200b60e5affc` | 04/12/2026 21:58:00 | Conteúdo não confrontado nesta missão; não atribuir commit |
| Vigente na consulta | `6b1362061de28ca622496e46` | **04/12/2026 21:59:50** | **`1122164`**, primeiro ajuste de foto |

Todos os quatro deploys estão `ready`. Nos uploads manuais, título/commit_ref podem ser nulos. O vínculo de fonte foi estabelecido pelo conteúdo: **87/87 arquivos** do deploy DS2 correspondem ao ZIP aprovado e **87/87 arquivos** do vigente correspondem ao ZIP `1122164`. Comparação exata de SHA-1 dos bytes dos ZIPs com os inventários da API; nomes comparados normalizando maiúsculas/minúsculas porque o inventário retorna nomes normalizados, sem colisões. Nenhuma divergência/arquivo ausente.

O domínio respondeu HTTPS 200 e o shell vigente é `355628712d648086f605`, consistente com `1122164`. Não se declara que o vigente ainda seja byte a byte `9b1268a`.

| Artefato preservado | SHA-256 |
|---|---|
| DS2 `output/pwa06/PWA-DS2-9b1268a-producao.zip`, 3.434.410 bytes / 87 arquivos | `9a988b2a0b36d63117358614c90747e50cdc93b4bafc61a2253e1485d20e2448` |
| Vigente `output/pwa07/PWA-DS2-1122164-producao.zip`, 3.434.377 bytes / 87 arquivos | `a1144311bedc5026a3be86d97dca36c76999da65f4e685b673b0e886d32aa285` |
| Rollback anterior `.worktrees/hotfix-issue30/output/issue30/PWA-hotfix-30-45e840a.zip` | `67929cab82ba85805c2f2876b10f61c29cce7b33255fc93de6dd3557260b66fa` |

Evidências locais ignoradas: `output/pwa08/netlify-leitura.json`, `files-6b135cc9cb115be006ff1c0e.json`, `files-6b1362061de28ca622496e46.json` e `vinculo-artefatos.json`. Resumo versionado: [missao08-publicacao.json](missao08-publicacao.json). Sem credenciais nos registros.

### Foto: pendência posterior separada

O titular informou foto visível em Gestão, ausente no acompanhamento. `1122164` corrigiu o componente, mas não a projeção da lista; está publicado e não resolveu completamente o relato. `ae10bd8` preserva também o UID/metadados na lista e tem teste que percorre snapshot → componente → consulta. Dez testes dirigidos, lint/build e novo pacote foram produzidos anteriormente. **`ae10bd8` não aparece como publicado na consulta desta missão**, nem recebeu novo aceite físico. Seu ZIP fica preservado, sem publicar agora. Os números 7/7 e 10/10 do DS2 não são usados para encerrar essa pendência.

## Consolidação das missões 01–07

| Missão | Entrega e evidência reaproveitada |
|---|---|
| 01 | Diagnóstico dirigido; referência pública `45e840a`, cliente AAB15 `f801e44`/`d1783d0`, diferenças de edição e preservação financeira/offline. Relato completo na conversa; não houve novo arquivo específico na ocasião |
| 02 | Worktree isolada sobre `d1783d0`; `26b8ac6`; web completa, isolamento Billing e prévia segura. 145 testes, build/lint; [registro](missao02-homologacao.md) |
| 03 | Sem missão/registro fornecido nesta sequência; não inventar entrega |
| 04 | Refinamentos compartilhados `9b1268a`, 35 layouts/sete larguras e 145 testes; [registro](missao04-refinamentos.md). Android isolado `8ca4166`, 46 testes, sete layouts e somente frontend mobile-release |
| 05 | Aceite visual integral 7/7 por declaração do titular, registrado nas missões06/08; sem nova implementação |
| 06 | `4df4693`; ensaio real automatizado SW/IndexedDB/Auth emulado, 17 testes financeiros, seis guardas e 98 verificações HTTP locais; [preparação/rollback](missao06-publicacao.md) |
| 07 | Upload manual pelo titular; publicação DS2 identificada acima e aceite produção 10/10. Ajustes da foto posteriores separados do aceite base |

### Limitação offline preservada

No ensaio automatizado da missão06, fechar/reabrir Chrome totalmente sem rede preservou shell, UID Auth, IndexedDB e operações; **o perfil visual só reapareceu após reconectar**. Não se afirma navegação autenticada integral no cold start offline. Não limpar dados, reinstalar ou desregistrar worker para atualizar. Operações offline recebidas aguardam análise e não equivalem a ponto confirmado.

## Proposta de integração Git — não executar sem autorização

A consulta GitHub confirmou `master=aabad8a`, `feat/rebrand-ta-no-ponto=5f50ca7`, `feat/ponto-operacoes-offline=06531c9` e `main=3633429`. `pwa/ds2-integracao` ainda não existe no remoto. Até `4df4693` há 120 commits locais além de master e 1.376 arquivos diferentes, incluindo backend, regras e Android. **Não propor merge direto como se fosse apenas CSS/PWA.**

1. Após autorização, atualizar referências remotas sem modificar as worktrees do titular e confirmar que push/PR não dispara publicação automática. Preservar commits, evidências e artefatos já identificados. Não usar force push, reset ou squash de histórico não revisado.
2. Publicar primeiro referências de preservação: branch de release DS2 em `4df4693` (cliente `9b1268a`), branch fonte do vigente em `1122164`, e a branch de trabalho PWA com os ajustes locais explicitamente identificados. Push não significa merge/publicação. Validar ausência de segredos/artefatos privados no lote antes do envio. Não mover/recriar a branch Android standby nesta missão.
3. Preparar integração em nova worktree/branch a partir do `origin/master` então atualizado, com a #27 existente como coordenação. Separar PR de base comum acumulada (contratos frontend/backend, regras e fontes nativas, sem deploy) do PR de edição PWA e refinamentos. A DS2 depende dos commits anteriores; não aplicar apenas `26b8ac6`/`9b1268a` sobre master antiga presumindo que o restante exista.
4. Cada PR deve declarar árvore final esperada, dependências, validações reaproveitadas e limites, sem habilitar implantação Firebase/Netlify por consequência. Não portar os caminhos web de Billing ao Android. Manter `8ca4166` como referência Android de standby e evitar duplicar os mesmos refinamentos via merge/cherry-pick repetidos.
5. Levar a correção completa da foto a um lote separado, vinculado a `ae10bd8`, com validação física e decisão de publicação próprias. O snapshot DS2 aprovado permanece identificável; nenhum fechamento do DS2 exige fingir que a foto foi resolvida em produção.
6. Só efetuar merges após revisão do lote e autorização específica. Se a base remota mudar, ajustar a proposta; não reescrever o histórico aprovado para encaixá-la.

Nenhuma branch/ref de integração foi criada e nenhum push, PR ou merge executado aqui. Datas/IDs de release podem ser tags anotadas após aprovação; não criadas nesta missão.

## Issues e Projects #3 — proposta, sem escrita remota

Issues consultadas somente leitura. #7 e #30 já estão fechadas. #18–#25, #13/#16, #6/#27 e frentes comerciais continuam abertas. A estrutura/status atual do Projects não foi relida por API nesta missão; não alegar movimentações efetuadas. Usar os itens existentes e o campo Status disponível, sem criar duplicatas ou substituir as colunas existentes.

| Issues | Atualização proposta | Fechamento/Projects proposto |
|---|---|---|
| #7, já fechada | Acrescentar deploy DS2, 10/10 e limite offline; preservar histórico | Manter fechada/Concluído; sem reabrir ou fechar novamente |
| #30, já fechada | Acrescentar preservação no DS2 e 17 testes financeiros dirigidos existentes | Manter fechada/Concluído |
| #20/#21 | Registrar tokens/componentes publicados e aceite visual; vincular exemplos/testes já existentes | Candidatas a encerramento **após mapear todos os critérios**. Contraste/acessibilidade não comprovados não viram check por causa do 10/10; manter Em validação se restarem |
| #23/#24 | Registrar piloto/módulos entregues e aceites DS2 web 7/7 e produção 10/10 | Candidatas a encerrar o escopo visual, somente após explicitar em #25 as pendências técnicas já existentes; sem novas Issues |
| #18/#19/#22/#25 | Atualizar publicação; manter baseline parcial, métricas, foco/zoom/leitor de tela e Capacitor físico não comprovados | Manter abertas/Em validação. #18 pode resumir visual concluído com pendências técnicas explícitas |
| #13/#16 | Registrar Planos/Escritório e DS2 publicados, preços/guardas e aceites; separar foto posterior | Atualizar, sem encerrar globalmente enquanto critérios Android/integrações pendentes persistirem |
| #6 | Marcar somente entrega web como publicada; aceite 10/10 de ponto não prova ensaio específico 42h/retroatividade | Manter Em validação até confirmar critérios remanescentes, sem repetir testes existentes |
| #27 | Incluir plano Git e referências de release | Manter aberta; Em andamento somente quando integração for autorizada e iniciada |
| #9/#12/#15, #29, #1/#5 | Sem novo aceite comercial, R8/DEX ou câmera/iPhone nesta missão | Preservar estado e pendências Android/QR; não concluir por publicação do PWA |
| #28 | Considerar custo de Functions no planejamento comercial | Preservar aberta, sem gerar medições/cobranças nesta missão |

Não há proposta de fechamento irrestrito de #18–#25. Para os itens candidatos, a autorização de execução deverá incluir a redação final, correspondência dos critérios e eventuais pendências remanescentes; caso contrário apenas atualizar comentários/descrição e manter status. Não marcar Android homologado a partir do aceite PWA.

## Próxima missão: planejamento comercial PWA, sem código agora

Catálogo já definido: **Prata R$14,90/mês, Ouro R$29,90/mês, Diamante R$49,90/mês**, BRL, recorrência mensal. Preservar preços, capacidades e regras de acesso. Provedor web **não escolhido**.

Base reaproveitável comprovada no código: `assinaturas-planos.json` (catálogo), `assinaturas-dominio.cjs` (direitos/validade), cotas/acesso/recursos e `consultarAssinatura` resolvem os benefícios no servidor a partir de `assinaturasGrupos/{grupoId}`. A política de contratação atual em `assinaturas.cjs`/`assinaturas-play-politica.cjs` é específica Google Play: **não reutilizar gates Play como ativação web**. Os adapters de Developer API, ACK e RTDN continuam Android. O domínio aceita rótulos `google_play` e `mercado_pago`; isso **não comprova integração Mercado Pago implementada nem seleciona o provedor**.

Escopo proposto para a próxima missão comercial de planejamento:

1. Comparar provedores web somente após definir requisitos: recorrência BRL, métodos aceitos, checkout hospedado, autenticação/verificação de webhooks, cancelamento, reembolso, inadimplência, conciliação, ambiente de teste, suporte e custos totais atuais. Pesquisar documentação/preços oficiais na missão de seleção; não recomendar ou inventar tarifas nesta.
2. Definir assinatura por **grupo**, titular autorizado e origem de cobrança registrada. Firebase permanece fonte central de direitos; Android e PWA apenas consultam o mesmo direito confirmado. Definir primeiro a transição de grupos legados para assinaturas, sem ativação automática ou perda inesperada de acesso.
3. Impedir nova assinatura web se houver assinatura Play/web ativa, carência com acesso, mudança/cancelamento agendado ainda vigente, checkout pendente ou resultado incerto. Reserva transacional por grupo, chave de idempotência e revalidação servidor antes de criar checkout. A mesma regra deve bloquear os dois canais, sem prometer cancelamento automático de assinatura Play pelo provedor web.
4. Contrato comum de eventos/direitos e adapter por provedor; verificar no servidor comprador/grupo/produto/moeda/valor/estado/período. Não conceder benefício pelo retorno do navegador ou por parâmetro de plano. Webhooks autenticados, deduplicados, resistentes a reordenação/replay; estados explicitados para pago, pendente, renovação, atraso/carência, cancelamento, expiração, reembolso e contestação.
5. Definir política de troca de plano/canal, renovação, recuperação de pagamentos e tratamento de sobreposição sem apagar o histórico. Resolver a ressalva de recontratação Play separadamente; não presumir que contratar pelo PWA corrige a causa Android.
6. Planejar testes exclusivamente sandbox: compra/renovação/cancelamento, webhook duplicado/fora de ordem, concorrência Android/web, restauração de direitos e falha de rede após pagamento. Credenciais/segredos apenas no servidor; avaliar impacto de custos com #28.
7. Entregar comparação de provedores, desenho dos contratos/estados, decisões comerciais pendentes e lote mínimo de implementação para aprovação. Contratação do provedor, credenciais reais, mudanças de Functions/Rules, habilitação de grupos/gates e primeira cobrança exigem autorização própria posterior.

## Estado e autorizações necessárias

Publicação base DS2 encerrada documentalmente com aceites declarados e vínculo técnico comprovado. Pendências: complemento da foto local, cold start offline, critérios técnicos/a11y não medidos, Android físico/Play e monetização web sem provedor. Android standby `8ca4166` e AAB15 permanecem intocados.

Autorizar separadamente: (a) push das referências/lotes indicados; (b) criação/revisão de PRs e depois merges; (c) textos/estados específicos das Issues/Projects; (d) publicação e aceite do complemento da foto; (e) missão de seleção/contratos de monetização, sem ativar cobrança por consequência. Nada disso foi executado nesta missão.
