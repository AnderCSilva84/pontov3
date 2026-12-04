# Entrega comercial consolidada — AAB14

04-12-2026. Escopo autorizado: recontratação vencida, segunda fixture exclusiva, textos da Conta/avisos, retirada No Bolso da edição Play, CTAs aprovados e uma candidata14. Código14 livre/maior13 confirmado pelo titular. Lote backend92 autorizado separadamente. Sem push, merge, publicação, instalação ou cobrança pública.

## Recontratação segura

O bloqueio anterior era a presença de qualquer documento de assinatura, mesmo vencido. Agora a indicação de recontratação exige direito Google Play verificado do mesmo circuito, validade passada e estado compatível. Antes de autorizar o checkout, a Developer API precisa confirmar a compra anterior EXPIRADA, do mesmo titular/grupo/produto/base válidos. A entrega repete a confirmação; se a loja tiver renovado a assinatura, não substitui. Falha da API não é convertida em permissão.

Na transação de entrega, snapshot anterior é revalidado e arquivado em `assinaturasGrupos/{grupo}/historico/{compraAnterior}` antes de atualizar o ponteiro corrente. Recibos/entregas antigos permanecem; recibo anterior recebe vínculo da sucessora, sem apagar dados. Repetição do mesmo token não duplica; lease/transação e conferência de snapshot impedem substituições concorrentes. Reconciliação antiga não retoma o direito nem reconhece compra já substituída. Novo ACK depende da entrega durável.

`linkedPurchaseToken` só é aceito quando corresponde exatamente à compra anterior conhecida, conferida expirada pela loja; o cliente não escolhe esse vínculo. Cadeias desconhecidas, produto/base inválidos, mudança de conta, pendência e troca de canal continuam bloqueados. Trata-se de recontratação pelo app após expiração, sem ampliar para upgrade/downgrade ou compra externa não vinculada. Referências: https://developer.android.com/google/play/billing/lifecycle/subscriptions e https://developers.google.com/android-publisher/api-ref/rest/v3/purchases.subscriptionsv2.

Para a consulta pré-checkout, as duas Functions de início usam agora a identidade Play dedicada já existente. Nenhum novo papel IAM, chave ou serviço foi criado. Alteração de identidade explicitada no lote92; demais limites/gatilhos preservados.

## Interface consolidada

- “Sua sessão”: botão “Sair”, sem parágrafos de pendências nessa seção. Handler `logout` e serviço de proteção/sincronização não foram alterados; confirmação contextual continua quando há operações pendentes ou falha ao verificar a fila.
- No Bolso: cartão/rota/import dinâmico removidos somente na edição Play, inclusive referência nos textos de Compras. Código web/PWA e Financeiro preservados. Build real não contém chunk NoBolso, rota nem texto de divulgação.
- Notificações: aviso excessivo de APK demo substituído por estado curto de indisponibilidade. Controles, permissões, estado bloqueado/ativado e erros necessários mantidos, sem mexer em notificações obrigatórias do sistema.
- `aa658bc` confirmado ancestral da candidata. CTAs estão no bundle com as três cores, branco, seta, estados necessários, Ouro recomendado, benefícios do catálogo e preços da oferta Play. Preço em destaque acima do botão; rótulos “Assinar plano Prata/Ouro/Diamante”. Sem oferta/gate/execução disponível o bloqueio permanece; quando a contratação está disponível não se aplica estilo apagado de botão QA. A exposição dos CTAs depende do modo autorizado do servidor; ter estilos no bundle não prova que os gates os tornaram visíveis no aparelho. Nenhum dispositivo conectado para nova inspeção visual instalada nesta rodada.

## Segunda fixture

Criada somente a fixture comercial2, com administrador fictício próprio, vínculo/perfil/grupo novo, sem assinatura, sem dados reais e sem abertura de gates. Fixture anterior intacta. Provisionador `scripts/preparar-fixture-comercial2.cjs` usa IDs fixos e aborta em conflito, não sobrescreve conta/grupo existentes. Credencial nova guardada com DPAPI na pasta privada já existente, fora do Git; não foi publicada nem usada para login automático. Dados de acesso permanecem no controle local privado para a próxima sessão do titular.

## Validações

26 testes unitários de Play/comercial/reconciliação, seis de interface/CTA e sete de push aprovados. Nove cenários em Firestore local real aprovados (runner10 com contêiner), incluindo nova contratação/ACK, restauração e recontratação com histórico, mesma entrega, callback antigo, assinatura renovada/pendente/conta incorreta, concorrência inicial e controles de janela. Developer API/Auth são doubles nesses testes; não declarar venda real ou recontratação física14 homologadas.

Lint geral e último delta aprovados; build web final10,28s. Teste de invariância do logout normaliza somente finais de linha Windows. Fixture histórica de reconciliação explicitou `teste:true` conforme seu recibo para permitir comparação de circuito estrita; não se afrouxou a validação. Suíte geral não repetida. Emulador isolado de testes encerrado sem importar/limpar dados reais.

## Backend implantado

Lote `92-lote-recontratacao-comercial.json`: hashes conferidos antes do deploy, nove atualizações exclusivamente em `ponto-app-1c55a`. Todas ACTIVE/Node24, total65 preservado. As56 fora do lote conservaram os metadados capturados/updateTime. Nas selecionadas, identidade dedicada das duas autorizações mudou conforme manifesto; demais identidade/limites/gatilhos comparados preservados. Seis callables recusaram anônimos401/UNAUTHENTICATED; não equivale a compra remota autenticada14. Gates privados/comerciais integralmente iguais ao snapshot anterior e fechados.

Evidências ignoradas: `output/comercial14/functions-antes.json`, `functions-depois.json`, `gates-antes-privado.json`, `deploy.log`, `verificacao.json` (aprovado=true). Nenhum deploy Rules/índices/PWA ou alteração de registros financeiros. A única criação remota de dados desta rodada foi a segunda fixture autorizada.

## AAB14 entregue

| Campo | Resultado |
|---|---|
| Arquivo | output/Ta-no-Ponto-14-1.1.0-Comercial.aab |
| Pacote | br.dev.acstech.ap1303 |
| Versão | 1.1.0 /14 |
| Fonte | 37bb502, consolidando85f2381 |
| Bytes | 10.736.669 |
| SHA256 | 75669E165FE6E94969C3B5FF934EDF29631A00374807781C696A0947353CF587 |
| Upload cert SHA256 | d000f2d0df9ac8df6d0f1b1bcf2ea8f01c09f53e9c3dcfc837c9437691156734 |

Uma única geração de AAB14, sem candidatas intermediárias. Preparador/validador/helper DPAPI existentes, bundleRelease offline concluído em1min1s;197tarefas (21executadas/176cache), lint vital aprovado. Bundletool/jarsigner/certificado aprovados. Manifesto real oficial/não debug/cleartext=false, sem Network Security debug, destino oficial sem emuladores/host.79assets comparados por hash com o AAB; CTAs, cores, protocolo privado e textos/hotfixes#30 conferidos. NoBolso/textos antigos ausentes do pacote. Logs/metadados em `output/comercial14/aab14-*`.

AAB11/12/13 nomeados com SHA256 anteriores intactos. Free9/QA10/PWA preservados. Alteração gerada preexistente de `android/capacitor.settings.gradle` permanece fora do commit. Nenhum pacote enviado, instalado ou publicado pelo agente.

## Suporte e rodada final

`https://asctech.dev.br` não pôde ser validado: fetch HTTPS retornou ENOTFOUND (DNS) nesta rede; ferramenta web também não o abriu. Não trocar silenciosamente por outro domínio nem cadastrá-lo como disponível. Após corrigir/confirmar domínio, titular preenche o campo Site em Play Console → Presença na loja → Configurações da loja → Detalhes de contato. Nenhum dado da ficha foi alterado.

Parecer: candidata tecnicamente preparada para teste interno final, com backend correspondente implantado. Não declarar aptidão irrestrita para publicação antes da homologação física concentrada. Próxima sessão: código14/conta licenciada, nova fixture para primeira aquisição pelos CTAs, entrega/ACK/restauração; fixture anterior para recontratação após expiração sem apagar histórico; conferir “Sair”, ausência NoBolso, avisos, navegação e PDF fictício da#30. Reaproveitar ciclo11 e demais evidências sem repetir auditorias. Abrir janela só com autorização/disponibilidade; fechar ao fim. Issues9/12/15 permanecem abertas.
