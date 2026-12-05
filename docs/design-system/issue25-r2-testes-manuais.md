# #25 — Testes práticos do titular, Rodada 2

02-12-2026. Referência do produto: `eea54ac`; consolidação R1 `87fcb6a`. **Nenhuma correção da Rodada2 foi aplicada.** Datas continuam nos formatos atuais; padronização dd-mm-aaaa é proposta pendente.

## A. O que pode ser testado agora, sem login/Firebase

As nove páginas HTML responderam HTTP200 após reativação das prévias locais. Isso não comprova renderização nem resultado dos passos abaixo. Abrir no navegador do computador, com zoom100% inicialmente; usar somente dados fictícios. Não é necessário informar credenciais reais. Links fora do módulo podem apenas mostrar o destino no banner: isso é limitação intencional da fixture, não navegação real homologada.

| Tela / endereço local | Ação curta | Resultado esperado a verificar |
| --- | --- | --- |
| [Gestão](http://127.0.0.1:5200/docs/design-system/gestao-preview.html) | Abrir filtros/usuários, alternar perfil disponível e expandir cartão | Conteúdo legível, botões/filtros com foco visível; nenhum corte/controle sobreposto. Permissão remota não é testada aqui. |
| [Tarefas](http://127.0.0.1:5210/docs/design-system/tarefas-preview.html) | Abrir cadastro semanal/avulso, navegar nos campos sem salvar | Indicadores/timeline e cartões compreensíveis; rótulos e ações alcançáveis, layout em coluna no mobile. |
| [Alimentação](http://127.0.0.1:5220/docs/design-system/alimentacao-preview.html) | Abrir programação, destinatários e campos de refeição; não salvar | Ordem de leitura clara; nomes/seleções legíveis, sem campo escondido ou foco perdido. |
| [Compras](http://127.0.0.1:5230/docs/design-system/compras-preview.html#/lista-compras/listas/l1) | Abrir a lista fictícia e conferir cartões/catálogo/filtros | Exemplo5 itens:2 pendentes,2 marcados comprados (um sem preço),1 não comprado,40% de progresso. Isso não é finalização. Auxiliares QR/PDF não são executados. |
| [Lembretes](http://127.0.0.1:5240/docs/design-system/lembretes-preview.html) | Alternar Todos/Pessoas/Pets, selecionar ator, abrir Novo lembrete/gestão | Filtro/ação do dia/estado legíveis; cadastro de4 lembretes com3 ativos e1 pausado no filtro geral. Não confirmar cuidado real. |
| [Ponto](http://127.0.0.1:5250/docs/design-system/ponto-preview.html) e [offline fictício](http://127.0.0.1:5250/docs/design-system/ponto-preview.html?estado=offline) | Alternar cenários no banner; abrir escala/tentativas | Horário e próxima etapa compreensíveis; pendência não apresentada como confirmação. Rede/IndexedDB reais não são exercitados. |
| [Financeiro](http://127.0.0.1:5260/docs/design-system/financeiro-preview.html) | Selecionar pessoa/competência, abrir preparação/revisão/Avulsos/comprovantes sem gravar | Proventos/descontos/líquido legíveis e estados claros; indicadores indisponíveis não parecem valores confirmados. Pagamentos/PDF reais bloqueados. |
| [Relatório de ponto](http://127.0.0.1:5270/docs/design-system/relatorios-preview.html?tipo=ponto) | Role em Gestão até Relatório de ponto; informe intervalo fictício do mês para detalhar | Totais continuam mensais; datas só filtram o detalhe. Cartões/totais sem corte. PDF mostra bloqueio local. |
| [Histórico contábil](http://127.0.0.1:5270/docs/design-system/relatorios-preview.html?tipo=contabil) | Alternar competência/todo histórico e expandir/listar registros | Contagens separadas por conjunto; registros/totais apresentados sem dupla soma. PDF real não é gerado. |
| [Planos](http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=planos) | Comparar4 planos; usar opções Android fictício/sem oferta | Preço/limites/benefícios e Seu plano legíveis; contratação pública continua em breve. Nenhuma compra real. |
| [Entrada Ponto](http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=ponto), [Gestão](http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=admin), [cadastro](http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=cadastro) e [recuperação](http://127.0.0.1:5280/docs/design-system/entrada-preview.html?tela=recuperar) | Titular pode usar email/senha **fictícios**, testar required, senha divergente e mostrar/ocultar. Usar links Erro/Carregando e enviar somente o formulário local | Campos/rótulos/foco e mensagens acessíveis. Serviços não autenticam, não criam conta e não enviam email. Estado escolhido pode exigir envio para aparecer. |

Se uma porta não responder, abrir terminal PowerShell na worktree `.worktrees/ds2-issue19` e iniciar **somente a fixture necessária**:

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --config docs/design-system/compras-preview.config.mjs
```

Trocar `compras` por gestao/tarefas/alimentacao/lembretes/ponto/financeiro/relatorios/entrada. Manter o terminal aberto; não iniciar uma segunda instância na mesma porta. As fixtures não instalam nem atualizam o PWA real. `127.0.0.1` no celular aponta para o próprio celular, não para o computador.

## B. Checklist comum de acessibilidade, 5 passos por tela

1. **Responsividade:** DevTools em320/390/768/1024/1440px e zoom100%. Abrir um formulário/detalhe com texto longo. Esperado: texto e controles sem sobreposição, scroll possível e ações alcançáveis; scroll local de tabela pode existir, mas não esconder botões. Registrar tamanho e ponto exato do corte.
2. **Teclado/foco:** mouse parado; Tab/Shift+Tab, Enter/Espaço em botões/accordions e Escape em diálogos que o suportam. Esperado: foco visível, ordem coerente, nenhum bloqueio; ao fechar diálogo, retorno ao acionador. Se a fixture não monta um fluxo, marcar não executado, não aprovado.
3. **Zoom200%:** desktop, usar o zoom real do menu do navegador para200%, não “ajustar à janela” ou reduzir zoom para captura. Esperado: leitura/uso sem texto truncado nem ação inacessível. Restaurar100% ao terminar. Pinça instalada é um teste separado da seçãoC.
4. **Contraste:** inspecionar pares de texto/fundo efetivamente computados no DevTools, incluindo erro, ativo e foco; registrar cores/ratio/tamanho do texto. Comparar4,5:1 para texto comum e3:1 para texto grande/controles pertinentes; borda decorativa e disabled não provam falha por si só. Se não for possível medir, registrar “não medido”. Os23 pares de tokens já testados não aprovam automaticamente a tela inteira.
5. **Reduced motion:** DevTools → Rendering → emular prefers-reduced-motion:reduce. Abrir estado Carregando. Esperado: spinner DS sem rotação e informação de carregamento mantida; transições de botões reduzidas. Registrar movimentos restantes, sem presumir conformidade global. Reverter emulação após teste.

Leitor de tela: titular pode testar ordem/títulos/nomes/erros/estado com leitor já disponível. A árvore Accessibility do DevTools não substitui TalkBack/NVDA/VoiceOver. Nada desta seção foi observado como aprovado pelo agente nesta rodada.

## C. O que exige autenticação/Android/Firebase/integração real

| Teste | Dependência e limite |
| --- | --- |
| Perfis/grupos e autorização de leitura/escrita | Titular em demo/emuladores com dados fictícios. Trocar seletor de perfil da fixture não é teste de Rules. |
| Login/cadastro/retomada/email de recuperação | Titular executa autenticação no ambiente aprovado. Fixture testa somente apresentação/validação local, sem email real. |
| Persistência, pagamentos, folhas fechadas e totais/PDF | Firebase emulado/integração e titular; arquivo PDF real precisa ser gerado/aberto/baixado e revisado. Não usar cobrança real para teste visual. |
| QR/câmera/geolocalização | Dispositivo/permissões e ambiente de teste. Placeholder da fixture não serve como evidência. |
| Offline/fila/sincronização e idempotência | Aplicação integrada + IndexedDB/rede/conta/grupo reais de teste; simulação offline do banner é apenas apresentação. |
| Notificações | Android/FCM/ambiente autorizado pelo titular; emuladores de backend não provam entrega push no aparelho. |
| Pinça instalada, teclado, safe area e Voltar Android | DS2 em PWA/WebView/aparelho autorizado. Há bloqueios web e nativos em MainActivity; corrigir só viewport não resolve Android. Free9/QA10 atuais não contêm automaticamente esta branch. Nenhum pacote/deploy foi produzido na rodada. |
| Atualização/cache PWA | Duas versões controladas e ambiente local/autorizado, confirmar cache e dados preservados. Não instalar fixture como se fosse app integrado. |
| Compra/assinatura Play | Homologação comercial QA10 independente; nenhuma compra real será executada pelas prévias. |

Para testes autenticados, consultar `docs/CONTINUAR-NO-VSCODE.md` e a classificação dos70 ignorados. Não habilitar todas as flags de teste globalmente, não apontar Admin SDK à produção e não reutilizar credenciais de QA em fixtures. Nesta rodada não foram iniciados emuladores nem automatizados login/credenciais/operacões reais.

## D. Como registrar uma falha

Copiar este modelo no retorno/Issue, uma ocorrência por caso:

```text
ID: R2-COMPRAS-FOCO-01
Commit: eea54ac / branch ds2/issue-19-baseline
Ambiente: fixture (ou emulador/integrado), URL exata
Navegador/SO/dispositivo: ...
Viewport/zoom/perfil/cenário: 390px,100%,admin,conteúdo
Passos: abrir lista → Tab até ... → Enter
Esperado: foco visível e botão acionável
Observado: ...
Resultado: falhou / aprovado / bloqueado / não executado
Evidência: captura ou trace/log, sem credenciais/dados pessoais
Repetição: ocorreu em ... de ... tentativas
```

Se a tela ficar branca, informar URL/seletores do banner e a primeira mensagem do Console, sem tokens. Não apagar cache/dados da aplicação como primeiro passo, pois isso remove evidência de PWA/offline. Cada falha precisa distinguir limitação documentada da fixture de defeito no produto.

Datas, CSS e zoom permanecem sem correção. Após o titular devolver os resultados, decidir quais correções autorizar; não iniciar a próxima rodada automaticamente.
