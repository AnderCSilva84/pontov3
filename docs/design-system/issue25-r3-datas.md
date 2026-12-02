# #25 — Rodada 3: datas

02-12-2026. Base: 92c4280. Apresentação compartilhada em dd-mm-aaaa e competências em mm-aaaa. Instantes usam America/Fortaleza; datas civis não passam por conversão de fuso. Horários preservados.

Consumidores existentes recebem o novo padrão por datasExibicao.js; formatadores locais de Gestão/Ponto, cadastro, recibos e PDFs delegam ao compartilhado. Ajustados rótulos de calendário, competências, histórico contábil, comprovantes e validade do plano. Nenhum arquivo PDF histórico foi regravado. Inputs nativos, timestamps, filtros e operações de persistência permanecem com os contratos anteriores. Seletores nativos seguem a localidade do navegador/SO, com value ISO.

Validação: 25 testes de datas/cadastro/comprovantes/compras/cálculos/escala + 16 de contratos e regressões passaram (41/41). Incluem bissextos, limites de mês, ano, Fortaleza e execução em três fusos de processo. Guards AST comparam operações de dados/cálculo e atributos dos controles nativos contra 92c4280. Lint e build Vite modo compras-test passaram. Logs locais: output/issue25-r3-datas-{tests,regressao,lint,build}.log. Aviso de porta HMR ocupada no teste SSR, sem falha de testes.

Pendências: inspeção visual de PDFs novos, layout com textos longos e seletores nativos no dispositivo. Não há renderizador PDF disponível nesta sessão; os testes não comprovam paginação visual. Não houve autenticação, consulta remota ou geração de documentos históricos. Nenhuma homologação visual/funcional real declarada.

Roteiro: nas prévias fictícias existentes, conferir datas de cada módulo e competências; em sessão autorizada do titular, gerar PDF novo e conferir ano completo, horários, colunas e rodapé. Exercitar 31-12/01-01 e fevereiro bissexto. Registrar URL/tela, largura, ação, esperado, observado e captura; ocultar dados pessoais.
