# #25 — Proposta de apresentação de datas, sem implementação

02-12-2026. Requisito: datas completas em **dd-mm-aaaa**, por exemplo **02-12-2026**. Nesta Rodada2 foram mapeados os pontos e desenhada a solução; nenhum utilitário, componente, PDF, timestamp ou dado foi alterado.

## Constatações observadas

Chamadas locais puras aos utilitários atuais, sem app/SDK:

| Entrada/função atual | Saída efetivamente observada |
| --- | --- |
| dataExibicao('2026-12-02') | 02-12-26 |
| dataExibicao('2026-12') | 12-26 |
| exibirDataCadastro('2026-12-02') | 02/12/2026 |
| dataHoraExibicao('2026-12-02T02:59:00Z', Fortaleza) | 01-12-26 23:59 |

`src/utils/datasExibicao.js` já é o ponto compartilhado, mas reduz ano por slice(-2)/year:'2-digit' e deixa o fuso de instantes indefinido quando não recebe opção. Existem formatadores locais e datas ISO renderizadas sem formatação. `dataCadastro.js` formata com barras. O mapa lexical `issue25-r2-datas.json` lista candidatos por arquivo/linha; não é aplicação automática. Inclui usos internos a preservar e pode não localizar toda interpolação indireta; a lista curada abaixo orienta a revisão futura.

## Política e utilitário propostos

1. Reaproveitar `datasExibicao.js`, mantendo API compatível para consumidores. Data completa retorna dd-mm-aaaa; data/hora retorna dd-mm-aaaa HH:mm. Formatar partes explicitamente com ano numeric e padding; não depender do separador da localidade.
2. Instantes (Date real, timestamp em ms ou Firestore Timestamp via toDate) usam **America/Fortaleza** por padrão. Não alterar offset, captura, toMillis, ordenação ou armazenamento. Reaproveitar a constante de fuso existente se isso não criar ciclo de imports.
3. Datas civis ISO YYYY-MM-DD são calendário, não instantes: separar ano/mês/dia, sem new Date(ISO) e conversão de fuso. Preservar placeholders atuais de ausência/inválido; testar datas impossíveis sem transformar o formatador em nova validação de formulário.
4. Competências YYYY-MM não possuem dia. Proposta: função compartilhada `competenciaExibicao`, retornando **mm-aaaa** (12-2026), e delegação compatível quando a API atual recebe uma competência. Não inventar dia01. Esta exceção semântica precisa de aceite do titular; títulos de mês do calendário podem continuar textuais, sem tratar um mês inteiro como uma data completa.
5. Remover gradualmente duplicações puramente de apresentação em Ponto/Admin/PDFs e `exibirDataCadastro`, delegando ao compartilhado. Não remover auxiliares de parsing/calendário/negócio que só têm nomes parecidos.
6. Atenção aos Date construídos como calendário local, como `agoraNoFusoPonto()`: esse objeto não deve ganhar outra conversão automática. No rótulo de data de Ponto, preferir o ISO civil de `dataOperacional()` para não aplicar o fuso duas vezes. Não modificar as funções internas de relógio/cálculo.
7. Não formatar chaves, query bounds, valores de inputs, IDs, filenames internos, URLs, assinaturas, CSV de contrato ou campos consumidos por integração. Se existir exportação de dados além do PDF, revisar contrato antes de tocar a coluna. Nenhuma migração ou escrita Firestore.

## Mapa curado por interface

Linhas são da referência `87fcb6a`; detalhes/candidatos adicionais no JSON.

| Interface | Pontos principais | Alteração futura de apresentação |
| --- | --- | --- |
| Compartilhado | utils/datasExibicao.js:2–22; dataCadastro.js:19 | Ano4, hífens, fuso de instantes e delegação sem ciclos. |
| Gestão | pages/Admin.jsx:45/49/60/63,1814; AdminDashboard.jsx:62; FichaFuncionario.jsx:36; DataCadastro.jsx | Unificar formatarDataBr/dataHora, rótulos de vigência e datas cadastrais. Inputs continuam ISO/partes. |
| Ponto/histórico | pages/Ponto.jsx:70/74/305; PontoAcompanhamento.jsx:15/24; EscalaAcompanhamento.jsx:17; PontoRevisao.jsx:7/31; PontoOperacoes.jsx:9; PontoTitular.jsx:38 | Retirar ano2 local; formatar datas cruas e instantes com fuso certo, evitando dupla conversão. Relógio só de hora não muda. |
| Tarefas | pages/Tarefas.jsx:137/196/199/200; AgendaTarefas.jsx:34–37 | Datas avulsas/listas/agendas e rótulos de seleção; preservar células/dias e ordenação do calendário. |
| Alimentação | ProgramacaoAlimentar.jsx:36/67; PratosDia.jsx:13/17/23; OpcoesRefeicao.jsx; pages/Alimentacao.jsx via componentes | Datas/intervalos de programação e cardápios. Não alterar horários, recorrência ou seleção de destinatários. |
| Compras | ComprasModulo.jsx:51/273/278; utils/comprasAnalise.js:3; CentralPrecosEditor.jsx:18; ImportarCupom.jsx:168; PrecosCidade.jsx:6/22; NoBolsoConsulta.jsx:26 | Unificar dataPreco/data do cupom/histórico e filtros visuais; preservar data fiscal como contrato e milissegundos de preços. |
| Lembretes | pages/Lembretes.jsx:51/52/168/175; LembreteNotificacao.jsx:16; ConclusoesCuidados.jsx:6; AnexosLembrete.jsx:29 | Data civil do compromisso e instante de autoria/conclusão/emissão, mantendo aviso e compromisso distintos. |
| Financeiro | pages/Financeiro.jsx:36/295/321/330; Adiantamentos.jsx:4/7/18; CalculoPagamentoEspecial.jsx:3/28; MeusComprovantes.jsx:19 | Completar ano, trocar barras da competência e revisar rótulos sem mudar índices/parcelas/calculadora. |
| Relatórios | pages/Admin.jsx, HistoricoContabil.jsx:33/56/57; utils/comprovantes.js:33 | Datas e competências cruas no DOM e nas linhas do PDF; nomes de pastas mensais podem ser rótulos, não dia inventado. |
| Planos/assinaturas | pages/Planos.jsx:34 | Substituir toLocaleDateString de validade pelo compartilhado com Fortaleza. Produtos, preço e elegibilidade intactos. |
| Avisos/notificações | AvisoLinha.jsx:13–17; PainelNotificacoes.jsx:26; NotificacoesAndroid.jsx:57 e versão Loja | Padronizar texto de datas/instantes onde há data completa; não alterar payloads de push, agendamento nem horários. |
| Formulários/calendários | date/month em Admin, PontoRevisao/Ajuste, Tarefas, ProgramacaoAlimentar, PratosDia, Lembretes, Financeiro, Histórico e filtros de Compras | Preservar value/min/max/step/handlers; rótulo ou resumo legível ao lado no formato acordado. |

### PDFs, recibos e comprovantes

| Fonte | Pontos a alterar após autorização |
| --- | --- |
| exportarPdfPonto.js:22/26/60/80 | formatarDataBr local ano2 e período/células. |
| exportarPdfTarefas.js:18/37/41/87/102–107 | Auxiliares locais de data civil e hora, emissão/linhas. |
| exportarPdfLembretes.js:35/54 | Já usa compartilhado; revisar larguras e tipos de data/instante. |
| exportarPdfListaCompras.js:30 | Emissão no fuso default compartilhado; detalhes de datas quando presentes. |
| exportarPdfComparacaoPrecos.js:18 | Emissão já explícita Fortaleza; adequar ano e quebra/width. |
| exportarPdfGastosCompras.js:10 | Período atual interpolado como ISO; formatar só rótulo. |
| exportarReciboFinanceiro.js:9/11/17/77/146/177 e variantes | Delegar dataBr ano2 e referências; competência sem dia deve seguir política acordada. |
| HistoricoContabil.jsx:33–39 | Formatar linhas do PDF sem mudar os arrays/valores exportados. |

Ano4 ocupa mais espaço: testar quebras, células, cabeçalhos/rodapés, repetição de página e acentos com dados longos. PDFs gerados futuramente seguem o padrão; arquivos antigos arquivados, documentos de terceiros e uploads não serão regravados ou migrados. Labels/metadados visíveis desses arquivos podem ser formatados sem tocar o conteúdo original. Se o titular exigir regeneração retroativa, isso é outro escopo e depende de autorização específica.

## Limitações dos seletores nativos

`input[type=date]` preserva value **YYYY-MM-DD**, enquanto a aparência pertence ao navegador/SO/localidade. Não há promessa segura de forçar dd-mm-aaaa dentro do seletor nativo apenas com CSS/lang. Manter tipo nativo, validações e ISO; adicionar apresentação adjacente no padrão quando necessário. Para competência, preservar value YYYY-MM. O DataCadastro já existente tem campos Dia/Mês/Ano e não precisa perder esse fluxo para imitar um seletor novo. [Referência MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date), consultada em 02-12-2026.

Não substituir value por '02-12-2026', não usar string formatada em ordenação e não mudar input para text indiscriminadamente. Calendários próprios podem conservar cabeçalho mês/ano e números de dia, com rótulo da data selecionada completo e nome acessível coerente. Um calendário completo acessível novo não está proposto nesta rodada.

## Plano futuro e validação direcionada

1. Aprovar política: data completa dd-mm-aaaa; hora24h; competência mm-aaaa; seletor nativo com apresentação adjacente; arquivos antigos preservados.
2. Implementar utilitário/testes compartilhados primeiro, sem migração. Casos: ISO civil sem mudança de dia; 29-02 bissexto; vazio/inválido; Timestamp.toDate; instante UTC às02:59/03:00 cruzando a meia-noite Fortaleza; navegador com fuso diferente; competência sem dia; Date já usado como calendário.
3. Migrar formatadores locais e saídas cruas por módulo, sem alterar query/payload/cálculo. Comparar valores e ordenação antes/depois. Não tocar helpers internos de dataOperacional, chaveProduto, offsets e normalização fiscal.
4. PDFs: comparar texto extraído/valores/totais/ordem e fazer revisão visual multipágina. Native pickers: verificar entrada/validação/retorno no desktop e Android, sem exigir aparência idêntica entre SOs.
5. Repetir somente testes afetados: novos casos do utilitário, data-cadastro, escala/recibos/PDF e apresentações/AST relevantes. Atualizar expectativas de formatação intencionalmente; não enfraquecer asserts de handlers, negócio, cotas ou pagamentos. Suíte completa só se surgir impacto transversal que a justifique.

**Autorização de implementação ainda pendente.** Nada deste plano foi aplicado ao produto nesta rodada.
