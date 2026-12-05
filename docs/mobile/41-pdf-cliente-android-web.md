# PDF no cliente Android e web — 17/11/2026

Continuação da #16/V2, sobre o código6ad7121. Somente fixtures locais do demo-ap1303 e edição debug; sem publicação, deploy, pagamento ou compartilhamento de documentos.

## Resultados comprovados

- Android: Escritório → Ana fictícia → Comprovantes → Novembro → recibo qa_pdf16 de R$120. Modal abriu com ações nativas e sem confirmação indevida de alteração salva observada. Fixture antiga conserva Empresa QA, mesmo após cadastro atual Empresa QA Android; não reescrever o histórico é intencional.
- Salvar PDF abriu ACTION_CREATE_DOCUMENT em Downloads. Cancelar retornou ao modal sem erro visível e permitiu nova tentativa. Na tentativa seguinte, nome exclusivo QA-PDF-1711.pdf, cópia local criada com4.723.804bytes e retorno ao modal. Arquivo copiado para output/QA-PDF-1711-android.pdf, cabeçalho %PDF- e fechamento %%EOF conferidos. Não basta existir um arquivo para certificar sua aparência no leitor.
- Leitor externo: seletor e submenu observados por screenshot e UIAutomator; Adobe Acrobat foi escolhido pela atividade de visualização. com.adobe.reader/.AdobeReader recebeu a navegação, mas permaneceu branco nas inspeções. Voltar retornou ao modal, com as ações disponíveis. **Exibição no leitor ainda não aprovada**; não concluir falha do gerador sem diagnóstico adicional. Nenhum login, upload, edição ou envio pelo leitor foi realizado.
- Web: Chrome desktop, http://127.0.0.1:5173, conta Prata fictícia autenticada nos emuladores, página real do Escritório. Modal renderizou o PDF com logo, identidade histórica, valor e texto do recibo. O leitor embutido expôs alerta de falha no download de arquivos de extração de texto do próprio Chrome; a página foi desenhada e o texto do recibo apareceu na árvore acessível. Não certificar acessibilidade integral com esse alerta pendente.
- Baixar PDF abriu o diálogo nativo Salvar como. A ferramenta não conseguiu direcionar com segurança os controles desse diálogo; titular concluiu o salvamento e confirmou “Salvo”. Arquivo output/QA-PDF-1711-web.pdf encontrado com4.723.804bytes; %PDF-, %%EOF, Empresa QA e valor120,00 conferidos nas duas cópias. Download web aprovado. Chrome foi minimizado após o salvamento; fechamento do modal/retorno visual web não foi reinspecionado.
- Titular confirmou “Abri” para Downloads → QA-PDF-1711.pdf no Android. Atividade com.ezt.pdfreader.pdfviewer/.PDFViewerActivityHandleV2 identificada; ao sair somente do anúncio do leitor por Voltar, screenshot mostrou a página inteira legível, com logo, identidade histórica, R$120,00 e assinatura, sem cortes. **Exibição da cópia salva no leitor local aprovada.** Isso supera a pendência de renderização externa do arquivo salvo, mas não certifica a escolha direta desse leitor pelo botão Abrir PDF.

## Limitações de ambiente e tentativas

O browser host estava indisponível; usou-se o controle da janela Chrome. A primeira página estava aberta dentro do VS Code; titular abriu a URL diretamente no Chrome. O estado acessível às vezes retornou atrasado: screenshots novos orientaram as ações, sem tomar uma imagem antiga como evidência após comando que falhou.

Na primeira abertura do recibo web, Vite pré-compilou jspdf/jspdf-autotable e recarregou a página; repetição com dependências prontas mostrou o PDF. O servidor também tentou analisar HTMLs antigos de output/, com avisos de scan. Isso não foi tratado como defeito comprovado da candidata compilada nem levou a alteração de código de produção nesta rodada.

A tela de descanso do Android interrompeu algumas capturas. As capturas recusadas pela guarda de aplicativo não foram consideradas resultados; retomadas não exigiram PIN ou mudança do bloqueio. Um acionamento do leitor foi rejeitado pela revisão automática por interpretação do alvo como M365. Não foi contornado: nova leitura completa confirmou Adobe e M365 em controles distintos, permitindo a escolha específica do Adobe. Não houve transmissão de documento ao M365.

## Por que o código existente funciona assim

PdfAcoes usa iframe/link de download na web e a ponte PdfArquivos no Android. O Android entrega um URI temporário com permissão de leitura; Salvar usa o seletor do sistema, copiando os bytes somente se o resultado for confirmado. Cancelamento resolve a operação sem mostrar erro e o finally libera os botões. Não declarar envio concluído por fechar um seletor. A cópia em Downloads é escolhida pelo usuário e não é apagada junto ao cache privado.

## Pendências

- Concluir percurso direto Abrir PDF → escolha do leitor → documento → retorno. Adobe abriu branco; uma seleção do All PDF Reader não comprovou exibição pela entrega direta. O seletor reordena as opções pelo uso recente e apresenta submenus com rótulos repetidos: não reutilizar coordenadas antigas nem atribuir todas as tentativas a defeito do nosso app. Visualização da cópia salva já está aprovada, com relato do titular e screenshot.
- Reinspecionar retorno web após fechar o modal; download já aprovado e arquivo conferido.
- PWA instalada/mobile e regressão da candidata integrada: esta sessão é Chrome desktop com servidor de desenvolvimento, não publicação ou instalação standalone.
- Alerta de extração de texto do leitor Chrome: separar disponibilidade do componente do navegador de conteúdo textual e renderização do nosso PDF.

Não encerrar V2/#16. Não repetir os20testes da rodada40 somente por esta execução visual sem mudança de produto. Documentação e checkboxes devem refletir apenas os resultados acima.
