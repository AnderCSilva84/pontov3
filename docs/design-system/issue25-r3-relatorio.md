# #25 — Rodada 3: evidências e limites

02-12-2026. Branch ds2/issue-19-baseline, worktree .worktrees/ds2-issue19, base 92c4280. Implementação local incremental. Free9 e checkout QA10 preservados. Sem push, merge, deploy, migração, AAB, dependências novas ou alterações de Firebase/cobrança/regras.

## Entregue

- a6f1318: datas/competências compartilhadas, apresentação de históricos/recibos/PDFs novos, preservando campos nativos e contratos internos. Detalhes em issue25-r3-datas.md.
- e518a30: zoom web/PWA, removendo bloqueios globais JS e permitindo pinch-zoom no CSS instalado. Não houve otimização CSS.
- c2294e5: zoom WebView Android, separado da web. Detalhes e roteiro em issue25-r3-zoom.md.
- Fixture isolada real de ProdutoAutocomplete, sem modificação de sua lógica produtiva. Roteiro e URL em issue25-r3-autocomplete.md.

## Resultados executados

46 testes direcionados aprovados: 25 datas/cadastro/comprovantes/compras/cálculos/escala; 16 contratos/regressões de componentes; 3 zoom web; 1 configuração Android; 1 PDF novo multipágina. Sem repetição da suíte completa. O teste PDF confirma texto do período 31-12-2026 a 01-01-2027 repetido em páginas e imutabilidade dos dados; não comprova layout visual.

Lint global aprovado após fixture. Build de produção web aprovado; build modo compras-test e build isolado da fixture aprovados. HTML e JSX da fixture responderam HTTP 200. Logs locais em output/issue25-r3-*.log, não versionados. Não foram medidas novas métricas de bundle/desempenho nem alteradas as conclusões da Rodada 2.

## Pendências antes de integrar/publicar

1. Titular conferir datas e competências nas interfaces e gerar PDFs novos com dados de teste; revisar colunas, textos longos, rodapés e paginação. PDFs históricos não modificados. Aparência dos inputs date/month depende do SO/navegador.
2. Zoom 200%, pinça PWA e Android físico; foco, scroll, safe areas, teclado, navegação/Voltar e câmera/QR. Nenhum teste físico homologado.
3. Compilação Java Android indisponível: arquivo gerado capacitor-cordova-android-plugins/cordova.variables.gradle ausente na worktree. Falha de preparação anterior à compilação, não atribuída às duas linhas alteradas. Não foi executado sync nem copiada configuração QA. Compilar em ambiente Android corretamente preparado antes de integrar.
4. Digitação real e traces do autocomplete: fixture pronta, resultados ainda não coletados. Nenhuma refatoração produtiva proposta com base em dados sintéticos.
5. Permanecem pendências funcionais e de dispositivo das Issues anteriores e da matriz da primeira rodada. Issue #25 permanece aberta; integração/publicação exige autorização do titular.

Para reportar falha: informar tela/URL, plataforma e versão, largura/zoom, passos, esperado, observado e captura ou JSON exportado. Remover dados pessoais. Interromper integração diante de regressão reproduzível.
