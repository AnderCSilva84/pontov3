# V5: interface integrada no Android — 17/11/2026

Atualização: a parte web foi concluída localmente no [roteiro46](46-v5-web-e-chaves-sessao.md). As caixas abaixo preservam o estado da rodada Android; candidata final/PWA instalada continuam fora desse aceite local.

## Resultado parcial

- [x] Planos, Compras, histórico vazio/preenchido, ficha existente e terminal Free carregados com dados locais fictícios; medir larguras320/360/412/1280 na mesma sessão de depuração. Em360, ampliar a fonte raiz de16px para32px e conferir quebras de texto.
- [x] Nos cenários medidos, largura do documento igual à solicitada, sem transbordamento horizontal dos campos/botões/seções examinados. Nenhum botão visível com altura inferior a43px nessa amostra. Não equivale a auditoria de todos os elementos do app.
- [x] Capturas pequenas inspecionadas: cards, ícones, nomes, valores, estados vazios e quebra de nome longo. Histórico com seis registros sintéticos mostrou cinco inicialmente; Carregar mais exibiu o sexto e retirou o botão.
- [x] Teclado real na ficha: foco em Nome completo, viewport384×469 com teclado aberto, sem alargamento da página; rolar até Continuar manteve a ação acima da barra inferior/teclado. Nenhum dado foi digitado ou salvo nesse teste.
- [x] Tab real em Planos focou Voltar; `:focus-visible` verdadeiro e contorno azul de aproximadamente2,84px observados e capturados.
- [x] Imagem sintética azul: selecionar no editor, cancelar prévia, selecionar novamente, salvar, confirmar mensagem, reabrir, remover e observar retorno das iniciais A4. Conta/grupo de QA somente.
- [x] Terminal Free com duas fichas fictícias: seleção confirmada2/2, identidade e controles exibidos. Sem confirmar identidade para registro, sem GPS e sem tocar em Registrar entrada.
- [x] Seis testes direcionados de foto/viewport de diálogos aprovados, zero falhas/ignorados.
- [ ] Conferir Chrome/PWA real em desktop e largura móvel, incluindo navegação/foco e comportamento do cliente web. V5 permanece aberto até essa etapa; captura Android simulada não substitui navegador desktop/PWA instalada.

## Método e limites

APK debug existente44b866b, Samsung R9XXA0AHCEJ. FCM dedicado com Auth/Firestore/Functions locais do roteiro43. Conta administrativa push43-admin restaurada no final. Criada fixture independente qa45-free/qa45-grupo-free, duas fichas qa45-a/b e regime Free somente nesse grupo local; nenhuma assinatura paga ativada.

Foram criados seis documentos financeiro/qa45-historico-1…6 no grupo fictício push43-grupo-a, marcados fixtureQa45, para testar conteúdo longo/paginação. Não passaram pelo fluxo de pagamento e não certificam pagamento executado. Não alterar/excluir esses registros como se fossem dados de produção.

As larguras foram aplicadas por CDP à WebView debug e lidas de volta enquanto a mesma conexão permanecia aberta. A primeira tentativa de aplicar largura num processo e medir em outro perdeu a emulação; foi descartada e substituída pelo ensaio numa única sessão. Em1280 houve medição geométrica válida, mas a captura do compositor nativo cortou a região após a largura física do aparelho: não declarar a inspeção visual completa de desktop/Diamante com base nessa imagem. Não foi demonstrado defeito CSS a corrigir por esse corte.

A fonte raiz duplicada exercita os textos baseados em rem; não é certificação de todas as preferências de fonte do Android ou leitor de tela. A barra inferior tem rolagem horizontal própria para os módulos, prevista no CSS; não confundir com transbordamento da página. O teclado e o foco foram observados também na resolução real do aparelho, sem mudar configurações globais de fonte, tamanho ou energia.

Paleta central computada: texto#172339/branco15,72:1; secundário#4c5b70/branco6,91:1; branco/azul#1746b0 do gradiente principal8,27:1; texto#172339/fundo#f3f5fb14,42:1. São verificações pontuais, não laudo completo de acessibilidade/contraste de gradientes, imagens e todos os estados.

A imagem usada é tests/fixtures/avatar-demo.jpg, quadrado azul sem pessoa. O arquivo foi fornecido ao input por automação do DOM para executar o preparo real e a callable local; o seletor nativo de arquivos não foi certificado por esse método. Nenhuma foto pessoal ou imagem enviada a serviço remoto. O servidor e a interface confirmaram salvar/remover; iniciais voltaram sem refazer login.

Algumas tentativas de captura/espera falharam porque o Android entrou em descanso; descartadas e repetidas com aparelho acordado. Compras foi reinspecionado após seus botões reais aparecerem; carregamento sozinho não foi aprovado como tela completa. Logout pela Minha conta mostra Entrar na própria conta; para trocar a fixture foi usada a rota /ponto com Entrar. Isso foi ajuste do roteiro, não falha de autenticação demonstrada.

## Evidências e continuação

Arquivos locais em output/: qa45-*-layout.jsonl; capturas qa45-planos-*, compras-*, cadastro-*, historico-*, historico-preenchido-* e terminal-free-*; qa45-teclado.png, qa45-teclado-acoes.png, qa45-foco-teclado.png, qa45-avatar-salvo.png; qa45-testes.log. Não anexar capturas privadas ao GitHub.

Fonte/viewport restaurados:384px, fonte16px, sem transbordamento na leitura final. Forward temporário CDP9223 removido. Conta push43-admin no histórico, sem prévia/edição pendente; foto sintética removida, fixtures preservadas. Emuladores/reverses e pacote Play mantidos.

Não foi necessário alterar código de produto, recompilar ou instalar APK. A documentação explica o que passou sem converter uma amostra em aceite global. #16 Em andamento; #13 Em validação. Próximo: terminar V5 no Chrome/PWA com a página local selecionada; depois seguir a ordem já aprovada, preservando V3 integração final, V6 GPS/ponto e V10 candidata.

Sem push Git, deploy, publicação Play/PWA, cobrança, GPS ou alteração de dados remotos nesta rodada.
