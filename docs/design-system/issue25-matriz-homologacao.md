# #25 — Matriz de homologação, rodada 1 — 02/12/2026

Código integrado: `eea54ac`, branch `ds2/issue-19-baseline`. Todas as oito etapas da #24 aprovadas visualmente pelo titular. Esse aceite não substitui testes autenticados, físicos ou de acessibilidade assistiva. Nenhuma linha manual desta matriz foi executada pelo agente nesta rodada.

Legenda: **A** = automatizado local (unitário/mocks/SSR); **M** = titular em navegador com dados fictícios; **D** = titular em dispositivo/ambiente apropriado. A suíte passou 451 testes; 70 ignorados não são homologação. A coluna automática indica o tipo de evidência disponível, não cobertura integral do fluxo.

| Área | Evidência automática nesta rodada/reaproveitada | Ensaio manual e aceite esperado | Dependência / situação |
| --- | --- | --- | --- |
| Gestão/permissões | A: roles, contratos/gates, SSR Gestão | M: admin/consulta/funcionário, acesso permitido/negado, filtros e paginação sem vazamento entre grupos | Autenticado/emuladores, pendente |
| Tarefas | A: contratos/indicadores/estados e testes de domínio | M: semanal/avulsa, concluir, filtros e timeline; totais coerentes com lista | Fixture para visual; gravação pelo titular, pendente |
| Alimentação | A: apresentação/contratos; integração condicionada pode estar ignorada | M: horários, destinatários, seleção, edição e seções sem perda dos dados | Titular em ambiente de teste, pendente |
| Compras | A: conclusão/estimativa/colaboração, indicadores e AST | M: criar lista/produto, comprado/sem preço/não comprado, finalizar e histórico; conferir totais e gates | Fixture visual; operação real controlada pelo titular, pendente |
| Lembretes | A: sequência, escala, notificação e AST | M/D: filtros pessoas/pets, agenda e confirmação no horário correto, sem concluir automaticamente | Push e relógio/dispositivo, pendente |
| Ponto/banco | A: sequência, saldo, vigências, fila/idempotência, shell e AST | M/D: entrada/intervalo/retorno/saída, sábado/jornada sem intervalo, saldo e datas; não aceitar captura pendente como confirmação | Localização/ambiente controlado, pendente |
| Financeiro | A: folha/INSS/VT/parcelas/especiais e AST | M: pessoa/competência, preparação/revisão/fechada/paga, arredondamento e recibos; conferir valores de referência | Não efetuar pagamento real para testar aparência; pendente |
| Relatórios | A: preservação de cálculos/filtros/exportações; contagens independentes | M: mês/pessoa, intervalo só do detalhamento, última ação, histórico/paginação e total exportado coerente | Dados de referência locais, pendente |
| PDFs/comprovantes | A: utilitários/agrupamento/contratos; funções de exportação preservadas | M/D: gerar, abrir, baixar/compartilhar, paginação/quebras/acentos/valores, voltar ao app | Prévia bloqueia PDFs reais; homologação pelo titular, pendente |
| Planos/assinaturas | A: catálogo/direitos, ofertas/ponte Play, gates e AST | M/D: preço da loja vs PWA, plano atual, falta de oferta e elegibilidade; aviso público preservado | Compra comercial QA10 independente; nenhuma compra nesta rodada |
| Login | A: campos/handlers/validadores, entrada SSR e ciclo de cadastro | M/D: conta/perfil/grupo correto, senha inválida, mostrar/ocultar, carregando, retorno e sessão | Credenciais somente pelo titular, pendente |
| Cadastro/recuperação | A: retomada na mesma conta/projeto, validações/AST | M: senhas divergentes, rede interrompida, retomar grupo sem duplicar conta, email de recuperação e retorno | Nenhum email/conta real pela fixture; pendente |
| QR/câmera | A: lógica/parser e testes locais existentes; navegador/dispositivo fora da suíte padrão | D: permissões, QR válido/inválido, cancelar/reabrir e offline sem duplicar compra | Câmera física/ambiente fictício; pendente |
| Geolocalização | A: validações/raio/estado de operação | D: permitir/negar, precisão ruim, fora/dentro do raio, retomada e recaptura | Dispositivo físico; pendente |
| Offline/fila/sync | A: IndexedDB, escopo, operação imutável, replay/idempotência e reconciliação | D/M: rede cai após envio, fechamento/reabertura, conta/grupo trocado, múltiplas abas e recuperação do mesmo ID | Unidade não substitui teste de rede real; pendente |
| Notificações | A: destinatário/abertura de ocorrência, não concluir automaticamente | D: permissão negada/concedida, foreground/background, app fechado, tocar aviso e Voltar | Push real pelo titular; pendente |
| Responsividade | A: CSS/breakpoints e SSR; aceites visuais #24 reaproveitados | M/D: 320/390/768/1024/1440px, retrato/paisagem, texto longo, nenhum corte/overflow de controles | Capturas por tamanho/tela ainda pendentes |
| Contraste | A: 23 pares sólidos dos tokens passam limiares; teste de luminância na suíte | M: verificar cores computadas por estado, fundos/imagens/disabled, links, erro, foco | Tokens não cobrem toda a cascata; runtime pendente |
| Foco/teclado | A: contratos/atributos e CSS; testes SSR não simulam foco real | M: Tab/Shift+Tab, Enter/Espaço, setas/Escape autocomplete, abertura/fechamento de diálogos e retorno do foco | Navegador; pendente |
| Leitor de tela | A: nomes/roles/estados presentes em partes dos testes | D/M: TalkBack e leitor desktop, ordem de títulos, campos/erros, próximos passos, anuncios sem repetição excessiva | Nenhum ensaio assistivo nesta rodada; pendente |
| Zoom 200%/pinça | A: teste preserva implementação instalada existente | M/D: zoom desktop 200% e ampliação instalada; ações e texto acessíveis sem corte | Bloqueio instalado de pinça/user-scalable=no preexistente; decisão pendente, não corrigido |
| Reduced motion | A: CSS desliga spinner DS e transições de botões | M/D: preferência do SO, todos os indicadores/transições e feedback sem movimento obrigatório | Cobertura runtime global não medida; pendente |
| Navegação/Voltar | A: destinos/perfis, shell e ciclo mobile | D/M: histórico, modal aberto, alterações não salvas, teclado aberto, Voltar Android sem sair/duplicar operação | Android físico DS2 ainda não empacotado, pendente |
| Safe area/teclado | A: estilos existentes; sem medição de barras/teclado | D: teclado em formulários, barra do sistema/notch, scroll e CTA alcançável | Dispositivo; pendente |
| Cache/atualização PWA | A: manifesto/shell/cache e atualização em testes locais | M/D: instalar versão de teste, offline, atualizar sem limpar dados, reabrir, confirmar versão e caches próprios | Exige duas versões controladas; não há deploy nesta rodada |
| iOS | Nenhuma execução iOS | D: Safari/instalada, safe area, PDFs, teclado e retorno | Aparelho quando disponível, pendente |

## Iniciar os testes manuais

1. Conferir branch/commit do roteiro e usar dados fictícios. Free9 e QA10 instalados não contêm automaticamente DS2; testes nessas versões não homologam esta branch.
2. Para inspeção visual sem autenticação, reaproveitar configurações `*-preview.config.mjs` dos relatórios #23/#24. Exemplo: `node ../../node_modules/vite/bin/vite.js --config docs/design-system/entrada-preview.config.mjs` com o Node22 existente. Antes/depois usam os modos descritos em cada relatório. Autenticação/pagamentos/gravações bloqueados nas fixtures.
3. Links usuais: Gestão5200, Tarefas5210, Alimentação5220, Compras5230, Lembretes5240, Ponto5250, Financeiro5260, Relatórios5270 e Planos/entradas5280, todos em `http://127.0.0.1:<porta>/docs/design-system/<nome>-preview.html`. Reiniciar apenas a fixture necessária se a porta não estiver ativa. Nenhuma fixture prova integração autenticada ou atualização PWA.
4. Para integração autenticada local, o titular deve iniciar o ambiente demo conforme `docs/CONTINUAR-NO-VSCODE.md`, conferir destino `demo-ap1303` e abrir Vite em `--mode compras-test`, sem copiar configurações QA/produção. Não usar o build de produção desta rodada para conectar dados reais: não foram fornecidas configurações locais de produção.
5. Credenciais, login, formulários e operações sensíveis serão executados pelo titular. Android DS2 precisa de pacote/ambiente posteriormente autorizado; nenhum AAB foi gerado. PWA/cache/atualização e testes físicos aguardam ambiente controlado autorizado, sem deploy nesta rodada.
6. Para cada caso, registrar ID/área, commit, ambiente/edição, dispositivo/SO/navegador, perfil fictício, viewport/zoom, pré-condição, passos, esperado/observado, captura/log sem dados privados e resultado aprovado/falhou/bloqueado. Não marcar bloqueado/ignorado como aprovado.

Critério de saída: revisão dos aumentos de payload e dos riscos de acessibilidade, execução dos casos dependentes do titular e aceite explícito antes de qualquer publicação. Esta matriz é a primeira rodada, não autorização para deploy ou encerramento das Issues.
