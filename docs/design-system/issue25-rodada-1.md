# #25 — Homologação técnica integrada, rodada 1

02/12/2026. Repositório AnderCSilva84/pontov3, Projects #3, branch `ds2/issue-19-baseline`, código medido `eea54ac`. Critérios originais #25 consultados, assim como #19–#24. Todas as oito etapas da #24 aprovadas visualmente pelo titular nesta autorização. Isso não equivale a homologação funcional/física integrada.

## Resultado

- **Suíte completa executada uma vez: 521 casos, 451 aprovados, 70 ignorados, zero falhas/cancelados.** Tempo observado 104,24s; não é benchmark de app. Os ignorados dependem de emuladores, HTTP autenticado, ambiente/flags específicos ou integração; nenhuma flag foi habilitada nem login automatizado. Browser suites `.browser.mjs` não são incluídas pelo runner padrão e permanecem pendentes.
- Lint integrado aprovado; builds locais de produção e de comparação aprovados. Nenhuma correção/refatoração de produto necessária nesta rodada; nenhuma suíte extensa repetida.
- Sem imports ausentes nos manifestos anterior/atual: uma entrada e 34 entradas dinâmicas em ambos. Compilação/SSR não provam navegação autenticada ou carregamento em dispositivo.
- Há crescimento de payload CSS a revisar e riscos/pêndencias preexistentes de acessibilidade/runtime. Não foi atestado “sem regressão material” nem concluída homologação final.
- Somente documentos/scripts de evidência foram produzidos; `src`, serviços, Functions, Rules, regras de negócio e dependências não foram alterados.

## Consolidação #19–#24

| Issue | Evidências reaproveitadas | Situação consolidada |
| --- | --- | --- |
| #19 | baseline-issue-19.md, baseline-2026-12-01.json, build-manifest.json, inventario-css.md, capturas-referencia-16-11.json | Baseline documental parcial aceita. Capturas históricas 16/11 e #13/#16 preservadas; métricas de navegador atuais continuam ausentes. Nenhum artefato original sobrescrito. |
| #20 | tokens.css, tokens-evidencias.json, verificar-tokens.mjs e design-tokens.test.mjs | Tokens e 23 pares de contraste sólidos verificados; teste integrado passou. Não certifica contraste de toda a interface computada. |
| #21 | components-issue-21.md, primitives e examples/preview | Contratos/estados/SSR reaproveitados e incluídos na suíte. Foco real, leitor de tela e teclado físico pendentes. |
| #22 | app-shell-issue-22.md, shell-preview e correção ReactDOM c53464c | Direção visual aprovada; safe areas, teclado, zoom e Voltar instalados ainda dependem de ambiente físico. |
| #23 | gestao-issue-23.md e fixtures/capturas de referência | Gestão aprovada visualmente; permissões/autenticação reais e testes físicos não substituídos por SSR. |
| #24 | tarefas, alimentacao, compras, lembretes, ponto, financeiro, relatorios e entrada-issue-24.md, testes e logs por módulo | Oito etapas aprovadas visualmente pelo titular. Operações reais, integrações e dispositivos permanecem nos roteiros/matriz. Nenhuma Issue encerrada nesta rodada. |

Histórico íntegro: baseline22f1a62 → tokens da89d0f → primitives eb250eb → shell d764983/c53464c → Gestão e35171c → Tarefas 1fda21a/94928b6 → Alimentação742c891 → Compras f567d6b → Lembretes1b848b0 → Ponto115b94b → Financeiroa2b949f → Relatóriosfe254d3 → entradas eea54ac. `merge-base --is-ancestor eea54ac HEAD` e `git fsck --connectivity-only --no-dangling` aprovados. Sem fetch/push; integridade é das referências locais, não certificação da ponta remota.

QA10 permanece no checkout principal `ae9ca8b`, com dois arquivos rastreados modificados e documentos/scripts anteriores preservados. Não houve stash/reset/troca de branch original. Free9 e QA10 não receberam configurações/artefatos desta rodada. Projects #25 atualizado para **Em andamento**; #19–#25 continuam abertas.

## Bundle comparável à #19

Método: Node22.22.0/Windows e Vite instalado; todos os JS/CSS emitidos, incluindo worker/manifesto shell. Mesma configuração `--mode compras-test --manifest`, saída separada `output/issue25-comparable`. Build de produção solicitado executado separadamente em `output/issue25-production`. Não confundir soma dos chunks com carga inicial, tráfego HTTP, RAM ou execução.

| Medida | #19 | Atual comparável | Delta |
| --- | ---: | ---: | ---: |
| JS emitido | 2.751.524 B | 2.767.094 B | +15.570 B / +0,57% |
| JS gzip, soma por arquivo | 852.498 B | 857.332 B | +4.834 B / +0,57% |
| CSS emitido | 139.340 B | 214.448 B | +75.108 B / +53,90% |
| CSS gzip, soma por arquivo | 33.676 B | 46.193 B | +12.517 B / +37,17% |
| Arquivos JS / CSS | 50 / 13 | 50 / 16 | 0 / +3 |
| Fechamento estático de entrada + App (JS/CSS) | 1.221.331 B | 1.246.892 B | +25.561 B / +2,09% |
| Mesmo fechamento, gzip | 382.434 B | 386.980 B | +4.546 B / +1,19% |

Produção: 2.767.088 B JS e 214.448 B CSS. Compilação aprovada, sem abrir app/SDK. Worktree não contém `.env`, `.env.local`, `.env.production` ou `.env.production.local`: esse resultado não homologa configuração de backend, credenciais públicas, endpoint ou prontidão de implantação. Não foram copiadas configurações exclusivas QA.

package.json/package-lock.json sem diff Git contra `ae9ca8b`; SHA256 do lock normalizado para LF coincide com #19. Hash bruto mudou apenas pelo CRLF do checkout Windows, registrado no JSON. Não houve instalação/upgrade.

CSS fonte `src/styles`: 37 folhas/230.923 B e 208 ocorrências lexicais de important, antes 27/156.847 B/206. Não é nova auditoria de cascata nem contagem de declarações via parser; `components/ui/primitives.css` está fora desse escopo, mas entra no CSS emitido. Bytes de fonte também sofrem diferenças de fim de linha; comparação principal é a saída compilada.

**Conclusão medida:** há aumento real de payload CSS, sem orçamento de regressão previamente acordado. Não é evidência de aumento de LCP/CLS/INP. Aceite de desempenho material fica pendente de medição em ambiente real e revisão pelo titular. Não remover CSS/alterar cascata especulativamente.

## Imports, lazy loading e imagens

- Ponto continua importado diretamente em App, como na baseline. App continua dinâmico em main; as outras rotas mantêm lazy. A cadeia inicial alcança chunks PDF/Firebase via imports estáticos compartilhados; isso já existia e é capturado no fechamento calculado, não representa regressão nova demonstrada.
- Aviso preexistente de pushNativo com imports estático/dinâmico permanece. Nenhum import/chunk referenciado ausente nos manifestos. Nenhuma dependência nova.
- Logo compilada `ta-no-ponto-CJ_C86aq.png`: **1.599.629 B**. Ícone512 e marca pública: 258.308 B cada. JSON lista hashes/tamanhos; assets não foram alterados no DS2. Sem medição de download, decode, cache, LCP ou dimensões computadas. Compressão/troca de formato depende de ensaio visual/identidade e medição posterior, não foi feita.
- Avatar usa cache de foto por sessão/grupo/usuário/versão no serviço; o efeito depende também dos objetos sessao/u. Novos objetos podem reexecutar o efeito, mas isso não prova chamada remota duplicada por causa do cache. Não houve leitura de fotos nem profiling de rerenders.

## Listas, ProdutoAutocomplete, timers e rerenders

Medida sintética local, **SSR**, opções do autocomplete fechadas; 2 aquecimentos e 5 amostras por tamanho. Dados fictícios, zero rede. Não é interação de navegador, digitação, rerender, INP ou dispositivo. Não há ensaio inicial equivalente da #19; portanto não prova regressão DS2.

| Componente | 100 itens, mediana | 1.000 itens | 5.000 itens |
| --- | ---: | ---: | ---: |
| ProdutoAutocomplete | 2,79 ms | 25,82 ms | 115,59 ms |
| ListaHistorico | 0,58 ms | 0,24 ms | 0,27 ms |

ListaHistorico monta cinco itens inicialmente; o resultado quase constante é coerente com esse limite, não afirma escala infinita. ProdutoAutocomplete reconstrói mapas/opções e faz `catalogo.filter` dentro do map de registros a cada render, além de ordenar/filtrar; sugestões visíveis têm limite15, que não limita esse processamento. Evidência suficiente para priorizar **profiling de digitação e rerenders com lista grande** na próxima rodada. Não foi adicionado memo/índice/virtualização sem equivalência e benefício de runtime comprovados.

Paginação reaproveitada: Gestão busca21/mostra20 usuários; comparação de compras mostra10 por vez; histórico de compras limita consulta501 para detectar excesso500 e mostra20; gráfico de histórico mostra50 observações na tabela. Outras listas de tarefas/categorias/gestão de lembretes ainda podem montar todos os carregados. Não foram carregados dados reais nem medido DOM desses casos.

Timers preservados: relógio atualiza o próprio componente a cada1s e limpa listener/intervalo; Ponto atualiza agregados a cada30s; Lembretes tem relógio e consultas existentes de30s com limpeza; sincronizador de Ponto agenda a mesma operação pendente, não polling de fila. Zero timers/consultas novos. Frequência estática não mede custo, bateria ou quantos componentes rerenderizam; React Profiler/CPU/heap pendentes.

## Acessibilidade e limitações

- Reaproveitada evidência de 23 pares de tokens, teste integrado aprovado. Bordas decorativas/disabled e marca não são aprovados indiscriminadamente como texto/contorno. Contraste computado por tela/estado não foi medido.
- Reduced motion: transições de botões e spinner DS têm tratamento existente. Não homologado todo movimento da aplicação.
- **Risco preexistente relevante:** `configurarInteracaoInstalada` define maximum-scale=1/user-scalable=no e bloqueia pinça/gestos no modo instalado. Preservado conforme escopo anterior. Zoom desktop200% não valida ampliação instalada; exige decisão/validação do titular antes de qualquer mudança.
- Foco/teclado/leitor de tela, safe areas/teclado Android, câmera, localização, PDFs reais, offline/sync, Voltar e cache/update PWA continuam pendentes na matriz. Não houve nova sessão de navegador, screenshots ou ensaio físico nesta rodada; não se presume indisponibilidade atual da ferramenta nem homologação pelas fixtures.
- Suíte registrou9 avisos de porta HMR24678 ocupada e reloads de watchers durante builds concorrentes, sem falhas dos testes. É limitação do harness/ambiente, não medida de desempenho do app. Não houve repetição da suíte para esconder avisos.

## Evidências e reprodução

Arquivos: `issue25-metricas.json`, `issue25-listas.json`, `issue25-matriz-homologacao.md`, este relatório e scripts `medir-issue25.mjs`/`medir-listas-issue25.mjs`. Scripts não sobrescrevem #19. JSON contém amostras, hashes, inventário emitido e fechamento dos imports. Logs locais ignorados `output/issue25-*`; PowerShell pode gravá-los em UTF16, ler com Get-Content.

Comandos executados uma vez para validação integrada:

```powershell
& ../../node_modules/node/bin/node.exe scripts/test.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --outDir output/issue25-production --manifest
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue25-comparable --manifest
```

Medições: `node docs/design-system/medir-issue25.mjs` e `node docs/design-system/medir-listas-issue25.mjs`, com o Node22 existente. O inventário foi recalculado para reconhecer a chave App do manifesto e normalizar LF do lock; não foi necessário repetir testes ou builds.

**Próximo passo:** titular inicia os casos M/D em `issue25-matriz-homologacao.md`, registra evidências por commit/ambiente, e autoriza nova rodada para profiling/correções. Sem refatoração especulativa, AAB, push, merge, deploy ou publicação nesta rodada. Não encerrar #19–#25 com as pendências atuais.
