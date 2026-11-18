# Revisão de implantação e candidata Play — 18/11/2026

Revisão somente leitura da #9/#7/#12, após roteiro52. Sem deploy, geração de AAB, mudança de versão/gate, ativação de plano ou cobrança. Manifesto de escopo/hashes: [53-lote-candidata-play.json](53-lote-candidata-play.json). Fotografia, não autorização nem monitor remoto.

## Lotes delimitados pelo código

| Escopo | Endpoints | Regras |
| --- | --- | --- |
| QA de início/consulta | autorizarInicioCompraPlayTeste (nova), consultarAssinatura (atualização) | Não exige mudança: assinaturasEventos já nega acesso direto |
| Entrega integrada do delta posterior ao lote26 | Os dois acima, escritorioOperacao, criarLancamentoFinanceiro | Acrescentar leitura administrativa/escrita direta negada para cargos e escritorioConfiguracoes, em legado e por grupo |

Total funcional integrado: quatro endpoints. As alterações de adiantamento, pagamento de folha fechada, verbas especiais e lançamento comum são consumidas por criarLancamentoFinanceiro. salvarFolhaPagamento compartilha folha-pagamento.cjs, mas executa salvarFolha, sem diff nesse caminho; cancelarParcelasAdiantamento/excluirLancamentoFinanceiro também não mudaram seus caminhos funcionais. Não adicionar esses endpoints ao lote apenas por compartilharem arquivo. Nenhuma exclusão/realocação ou mudança de gatilho planejada.

Backend novo já inclui os consumidores/auxiliares necessários no source Functions; deploy seletivo não significa copiar só dois arquivos. Reinspecionar dependências e hashes se houver qualquer alteração depois desta fotografia. Não repetir automaticamente as42 Functions do lote26 nem reconfigurar RTDN.

## Metadados remotos consultados

Projeto explícito ponto-app-1c55a, região us-central1, gcloud describe somente leitura:

- consultarAssinatura ACTIVE, Node24, updateTime2026-11-16T01:42:44.650394281Z.
- escritorioOperacao ACTIVE, Node24, updateTime2026-11-16T01:42:54.176262439Z.
- criarLancamentoFinanceiro ACTIVE, Node24, updateTime2026-11-16T01:42:56.995849098Z.
- autorizarInicioCompraPlayTeste retorna404 NOT_FOUND, confirmando que ainda precisa ser criada em uma rodada de implantação.

As três existentes usam a identidade padrão de execução já configurada. A nova callable não consulta a Developer API: usa Firestore, como consultarAssinatura; nenhuma identidade nova ou ampliação IAM foi criada nesta revisão. O uso da identidade efetiva e as permissões deverão ser conferidos na criação real. Metadados ACTIVE/data não provam equivalência do código ou chamada autenticada homologada. Configuração de gates e regras remotas não foram relidas nesta rodada; não tratá-las como verificadas em tempo real.

## Compatibilidade e ordem de implantação futura

1. Antes de qualquer escrita: reinspecionar metadados, source/hashes, regras efetivas e gates; preservar configuração anterior e inventário do grupo QA explicitamente identificado. Gates de início/entrega permanecem desligados nessa etapa. O emulador QA52 não é grupo remoto.
2. Publicar seletivamente backend revisado com compras bloqueadas; somente backend novo com cliente antigo é tolerável: campo adicional ignorado e callable nova não chamada. Cliente novo com consulta antiga mantém início ausente/false, mas isso não é prova de integração.
3. Smoke sem autenticação na nova callable e consulta; depois conta/grupo QA autorizado com build bloqueado para checar autorização e reserva pelo SDK remoto, sem comprar. Rejeição401 isolada não comprova titular/grupo/cotas.
4. Na entrega integrada, backend contábil antes das regras novas e cliente correspondente. Assim, operação autenticada estará disponível quando o SDK passar a ler cargos/configuração; conferir preservação do histórico/identidade nos quatro pagamentos.
5. Somente após os checks, preparar candidata de compra e revisão de ativação controlada. Se houver falha parcial, parar antes dos passos seguintes e preservar logs sem tokens; rollback de código não apaga reservas/dados nem desfaz compra.

## Bloqueios reais da candidata

- android/release.local.json ainda aponta código7, versionCodeDisponivel=false. Maior código atual na Play não foi reconfirmado. Não presumir8 disponível.
- Validador local executado: bloqueou por código não disponível e ausência das variáveis de assinatura no processo. Nenhum valor de segredo foi lido/impresso. Esses são os bloqueios que o script detectou, não uma certificação de prontidão integral.
- Assets release existentes têm stamp de produção, mas não contêm autorizarInicioCompraPlayTeste. Debug atualizado contém a chamada. Reaproveitar stamp/assets antigos geraria candidata incompleta; reconstruir release da fonte revisada.
- Debug .dev e Android Debug signing não substituem pacote br.dev.acstech.ap1303 com chave de upload autorizada. Destino final precisa corresponder ao projeto aprovado e não conter emuladores, host USB ou diagnóstico.
- BILLING_COMPRAS_HABILITADAS permanece literal false em todas as variantes. Não existe hoje um caminho de build separado que habilite apenas candidata QA. Antes de uma candidata de compra, definir e revisar esse isolamento; não trocar o literal global para true nem dizer que recompilar habilita teste.
- Novo gate inicioCompraTesteAtivo, gates existentes, grupo remoto e ausência de assinatura anterior precisam ser conferidos remotamente em rodada própria. A reserva temporária reduz concorrência, mas não homologa duplicidade completa entre canais/pendências longas.
- Banco #12 aguarda resposta externa do Google. Conta publicadora/licenciada foi confirmada anteriormente pelo titular, não relida no aparelho nesta rodada. Produtos em rascunho foram conferidos no roteiro48; ativação e janela com meio fictício seguem pendentes.

## Decisão e próxima implementação

- [x] Delimitar lote QA e delta integrado, comparar com base publicada681ac8a e registrar hashes.
- [x] Consultar existência/região/runtime/identidade das quatro entradas remotas, sem executar operações.
- [x] Executar validação local da configuração e constatar assets release antigos/flag nativa bloqueada.
- [ ] Implementar/revisar configuração de build exclusiva da candidata QA, preservando release público e debug bloqueados por padrão, antes de qualquer habilitação.
- [ ] Reinspeção remota de gates/regras/grupo e implantação seletiva na rodada autorizada.
- [ ] Maior código, reconstrução/assinatura/manifestações da candidata, faixa interna e compra fictícia completa.

Não foram repetidas suítes da rodada51/52: nenhuma mudança de código de produto nesta revisão. #9/#12/#7 continuam abertas; #14 cancelada não volta ao escopo. A revisão deixa um lote concreto para avaliar, mas não autoriza sua execução.
