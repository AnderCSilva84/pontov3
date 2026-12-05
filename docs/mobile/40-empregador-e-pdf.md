# Identificação do empregador e PDF — 17/11/2026

Rodada da #16, V1/V2 da matriz39. Somente código local, Firebase emulado e Android debug separado; sem publicação, deploy, push ou cobrança.

## Implementação e motivo

- `EmpregadorCadastro.jsx`: cadastro recolhível no Escritório, nome obrigatório, CPF/CNPJ e endereço opcionais. Proteção de edição nas saídas já guardadas pela página; erro preserva preenchimento e sucesso tem confirmação. Documento é declarado pelo usuário, sem verificação fiscal ou de titularidade.
- `escritorio-operacoes.cjs` e `empregador.cjs`: operação autenticada, administrador e direito ao Escritório exigidos, documento de configuração fixo no grupo do usuário. Validação de campos/tipos/tamanhos no servidor; regras recusam gravação direta e acesso de outro grupo. Interface sozinha não é controle de segurança.
- Pagamentos comuns, adiantamentos, folha e pagamentos especiais copiam a identificação no momento da criação, na mesma transação. O servidor ignora tentativa de fornecer empregador pelo cliente. Repetir uma solicitação conserva a identidade original e o mesmo pagamento; editar o cadastro não reescreve histórico.
- Os três modelos PDF leem a cópia do registro. Ausência explícita gera “Não informado”; registros antigos podem usar sua própria identidade já armazenada, sem buscar o cadastro atual. Cadastro ausente não bloqueia os fluxos antigos nem inventa identidade.
- Tabelas e assinaturas usam altura e quebra de página conforme conteúdo, evitando sobreposição em nomes/endereço extensos. Cálculos financeiros não foram alterados.

## Evidências

- 20 testes aprovados, zero falhas/ignorados, em execução final isolada com Auth9097/Firestore8878. Cobrem validação, quatro caminhos de pagamento, repetição após mudança da configuração, falsificação pelo cliente, histórico, plano e isolamento. Reexecução anterior no emulador compartilhado encontrou fixtures de folha já fechadas; não foi contada como aprovação. A execução limpa resolveu o conflito de estado dos testes.
- Lint dos componentes/gerador/teste JS e diff-check aprovados. Build mobile e assembleDebug/assembleDebugAndroidTest concluídos.
- Instrumentação manual no Android: OK (1 test). Quatro arquivos gerados pelo código real, logo real: recibo curto, recibo longo, contracheque de duas páginas e especial de duas páginas. Seis páginas renderizadas e inspecionadas, sem cortes ou sobreposição nesses cenários. Fixtures extensas servem à paginação, não à certificação de cálculos.
- APK debug atualizado por install -r; edição Play e dados preservados. No formulário, agente preencheu Empresa QA Android e Rua QA123 (texto salvo: Rua QA 123), deixou documento vazio, salvou e observou confirmação. Leitura independente do Firestore local confirmou valores e autoria qa_android_prata no grupo g_qa_android_prata. Não foi feita nova reabertura completa da página nem pagamento pela interface nesta rodada.
- Evidências locais em output/: empregador-testes-isolados.log, empregador-build-final.log, empregador-apk.log e qa-pdf-*.png. Configuração FCM de produção preservada; ambiente demo sem entrega remota.

## Aceite e próximos passos

V1 implementado e validado localmente; implantação conjunta permanece V10. V2 parcial: logo e documentos extensos aprovados no renderizador Android. Ainda faltam leitor externo/retorno, salvar/cancelar, PWA e reinspeção do aviso ao abrir recibo no fluxo real. Não encerrar #16 nem tratar instrumentação como homologação integral do cliente.

Rollout futuro deve revisar cliente, regras e os consumidores das alterações em escritorioOperacao/criarLancamentoFinanceiro e módulos de pagamento, junto ao delta anterior de cargos. Não repetir o lote inteiro antigo sem revisão. Próxima frente é concluir os caminhos PDF restantes; depois seguir V3 e V4/V5 conforme matriz39.
