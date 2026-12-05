# Corporate Premium — tokens semânticos — #20

Data: 01/12/2026. Branch local `ds2/issue-19-baseline`, worktree `.worktrees/ds2-issue19`. A decisão do titular na #19 (comentário7313359082) aceita a baseline parcial para continuidade sem encerrar suas medições. Commit `22f1a62` preservou exatamente os seis artefatos da #19 antes da implementação. Eles não foram regenerados ou modificados nesta rodada.

## Convenções e fonte única

`src/styles/tokens.css` é a fonte dos defaults globais. Importada uma vez em main.jsx, depois de index.css e antes de redesign/forms/refino/acabamento. Prefixo `--ds-`: papel semântico; nomes antigos continuam como aliases. Não redefinir defaults em folhas de módulo. Overrides de interação são locais ao controle e usam `--action-blue` e `--ds-action-success-bg`; não reescrevem a paleta. A mudança destas variáveis no hover não afeta irmãos. Não introduzidos layers, bibliotecas, fontes remotas, novas classes de produto ou seletores globais adicionais de componentes.

| Grupo | Tokens/valores |
| --- | --- |
| Primária | primary #102F86; hover #0B246B; soft #EAF0FF; deep #0B1F4D |
| Superfícies | page #F7F9FC; panel #FFFFFF; subtle #EDF0F8 |
| Texto | primary #172339; secondary #52627A; placeholder #5C697D; on-action #FFFFFF |
| Marca | brand-red #FF2535; decoração/identidade, nunca substituir erro |
| Sucesso | color-success #16805D (ação); hover #116547; text-success #116547 sobre success-soft #E4F4E9 |
| Atenção | warning #865000; warning-soft #FFF4DF |
| Erro | danger #B42030; danger-soft #FFF0F1 |
| Bordas | subtle #E3EAF3 (separador); control #7B8BA3 (contorno acessível); width1px |
| Foco | #2563EB, outline3px, offset3px |
| Inativo | opacity .55, cursor not-allowed, filter/sombra removidos; sem simular habilitação |
| Tipografia | system-ui local; body1rem/1.5; small .875rem; section1.1875rem; título clamp(1.5rem,2.3vw,1.875rem); pesos400/600/700 |
| Espaços | 4/8/12/16/20/24/32/40px, nomes space-1/2/3/4/5/6/8/10 |
| Raios | input10px; action12px; card16px; pill999px |
| Elevação | shadow-card (duas camadas suaves); shadow-dialog; shadow-action; valores completos no CSS |
| Dimensões | controle mínimo44px, sidebar220px, conteúdo máximo1240px |
| Breakpoints preservados | compacto max480; ficha max560; mobile max767/tablet min768; desktop min1024 |

Breakpoints são referências documentais: custom properties não podem substituir valores nas condições @media nativas. Mantidos os literais existentes; sem preprocessor/dependência nova. Larguras320/390/1440 da matriz #19 são pontos de teste, não breakpoints adicionais inventados.

Aliases como `--accent`, `--text-main`, `--bg-panel`, `--border-strong` e `--radius-card` mantêm consumidores legados funcionando. `--success` agora aponta para **text-success**, pois é usado em badges/texto; botões de sucesso usam o token específico de ação #16805D. `--surface-tech` passa a branco sólido e `--action-blue` a azul sólido, substituindo gradientes nesses consumidores para seguir a especificação. `--radius-control` mantém12px para botões; a regra existente de inputs usa o token específico10px. Cards comuns passam de20px efetivos para16px. Regras especializadas e literais não migrados continuam preservados.

## Inventário limitado e aplicação

Reaproveitado inventário #19; analisadas somente redesign.css, refino.css e acabamento.css no commit22f1a62: 36 declarações de custom properties em redesign; nenhuma em refino; cinco em acabamento (três redefinições: radius-control, radius-card e shadow-soft; mais surface-tech/action-blue). Originais e media queries preservados em `tokens-evidencias.json`. Não repetida auditoria das27 folhas.

Removidas as definições concorrentes dessas duas folhas e centralizados defaults/aliases. Refino não foi modificado. Consumidores existentes de cores, botões, foco, disabled, cards e inputs foram atualizados no próprio local; seletores e especificidade preservados. Root passa a font-size100%, título/seção usam rem; não foi alterada lógica de zoom/interação instalada (pendência anterior da #19). Não foi feita migração global de todos os valores fixos de tipografia e espaçamento.

Comparação por PostCSS já instalado: todos os seletores não-root das três folhas permanecem idênticos e na mesma ordem. !important: redesign97→97, refino5→5, acabamento36→36. tokens.css não acrescenta !important. Isso limita novas disputas de cascata; não equivale a provar a cascata computada em cada rota lazy.

## Protótipo e verificação de estados

`tokens-preview.html` é um protótipo documental com as folhas atuais na ordem do bootstrap e App.css por último. Usa classes já existentes para ações primária/secundária/sucesso/erro, disabled nativo, input readonly, badges de sucesso/atenção/neutro, mensagens e segmented selecionado. Dados fictícios; sem scripts de aplicação, formulários, rede Firebase, listeners de negócio ou novas primitives da #21. Layout auxiliar fica restrito a `.token-preview`. Não substitui piloto Gestão nem demonstra todos os perfis/estados do produto.

Reprodução local (PowerShell, raiz da worktree, dependências existentes):

```powershell
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js --mode compras-test --host 127.0.0.1 --port 5198 --strictPort
# Abrir somente /docs/design-system/tokens-preview.html, não a raiz do aplicativo.
```

Para foco: Tab pelos controles, confirmar anel visível sem corte; disabled não deve receber foco. Conferir hover com mouse, ações selecionadas, campo readonly, redução de movimento e zoom200%. Nenhuma ação do aplicativo deve ser acionada. Navegador automatizado retornou “The browser access host is unavailable” tanto ao abrir o protótipo quanto ao listar navegadores. **Não houve renderização, screenshot, medição DOM/computed styles ou aceite visual nesta rodada.** Protótipo preparado, validação visual pendente. Servidor temporário encerrado após verificações.

## Contraste medido

Script `verificar-tokens.mjs` mede luminância relativa sRGB e compara limiares sem arredondar. Usados4,5:1 para texto comum e3:1 para foco/contornos necessários. Referências primárias: [WCAG1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) e [WCAG1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html). Não se declara conformidade WCAG integral.

23 pares aprovados, valores completos no JSON. Exemplos (arredondamento só para exibição):

| Par | Razão |
| --- | ---: |
| Branco / primária | 11,845:1 |
| Branco / hover primário | 14,200:1 |
| Texto secundário / branco | 6,200:1 |
| Placeholder / azul suave | 4,880:1 |
| Branco / ação sucesso | 4,907:1 |
| Texto sucesso / fundo sucesso | 6,187:1 |
| Atenção / fundo atenção | 6,092:1 |
| Erro / fundo erro | 5,952:1 |
| Foco / azul suave | 4,530:1 |
| Contorno controle / azul suave | 3,035:1 |

O teste inicial reprovou placeholder antigo sobre azul suave (4,408:1) e sucesso #16805D sobre fundo suave (4,303:1); corrigidos com placeholder mais escuro e token separado de texto de sucesso, sem modificar o verde de ação aprovado. Vermelho de marca e borda sutil não foram aprovados para texto/identificação de controles. Disabled é visualmente distinto; não foi contado como par aprovado de texto habilitado.

Os cálculos cobrem cores sólidas especificadas, não todos os gradientes/literais ainda legados, filtros locais, fundos adjacentes de todos os módulos, contraste em foto ou foco sobre sidebar escura. Hover dos botões remove brightness do acabamento para preservar as cores de tokens; demais regras existentes podem continuar a atuar em componentes especializados. Foco/hover/selected/disabled são definidos em CSS e no protótipo, mas ainda precisam de conferência visual/computada. Sem LCP/CLS/INP/Profiler/WebView ou repetição da matriz #19.

## Migração incremental

1. Usar tokens semânticos nas próximas alterações autorizadas de componentes, mantendo aliases durante coexistência. Não criar novo seletor mais específico para vencer uma regra legada; substituir a declaração no consumidor quando o módulo for migrado.
2. Para cada consumidor, distinguir texto/ação/decoração (sucesso é o exemplo desta rodada), identificar fundos adjacentes e conferir foco/estados/contraste antes de remover literais. Dimensões especializadas não devem ser trocadas só por semelhança numérica.
3. Remover alias somente após verificar ausência de consumidores e validar o fluxo correspondente. Não remover CSS legado ou reordenar imports nesta etapa. A preparação para próximas issues não as autoriza.
4. Validar visualmente o protótipo e registrar aprovação/ajustes antes do aceite integral da #20. As lacunas de runtime da #19 continuam registradas para verificações dirigidas #23–#25, conforme decisão do titular.

## Resultados e aceite desta rodada

| Verificação | Resultado |
| --- | --- |
| Inventário de tokens das três folhas | Concluído, sem auditoria nova dos demais módulos |
| Cores/escala/estados/aliases e migração | Implementados e documentados |
| Contraste sRGB | 23/23 pares aprovados; método e limites acima |
| Testes direcionados | 3 aprovados, zero falhas |
| Comparação de seletores/important | Preservados nas três folhas |
| ESLint existente | Aprovado, saída vazia, exit0 |
| Vite modo compras-test | Aprovado; aviso anterior de import estático/dinâmico pushNativo preservado |
| Suíte existente com testes novos | 484 testes: 414 aprovados, 70 ignorados condicionais, zero falhas |
| Foco/estados em navegador e aprovação do protótipo | Pendente: browser access host indisponível |
| Regressão visual integral/perfis/Android | Não executada; não declarar ausência de regressões visualmente comprovada |

Logs locais ignorados: `output/issue20-lint.log`, `issue20-build.log`, `issue20-tests-completo.log`. Primeira execução teve27 falhas de resolução das dependências Functions na worktree; NODE_PATH com dependências já existentes resolveu26, mas um teste exigia caminho literal `./functions/node_modules/firebase-admin`. Criada junction local ignorada `functions/node_modules` apontando para as dependências Functions da raiz, sem copiar/instalar/alterar módulos; suíte completa então aprovada. Nenhuma mudança nos testes de negócio para contornar falhas. Os70 ignorados não foram contados como aprovações, nem executados com emuladores reais.

Comandos adicionais de reprodução:

```powershell
& ../../node_modules/node/bin/node.exe docs/design-system/verificar-tokens.mjs
& ../../node_modules/node/bin/node.exe --test tests/design-tokens.test.mjs
& ../../node_modules/node/bin/node.exe ../../node_modules/eslint/bin/eslint.js .
& ../../node_modules/node/bin/node.exe ../../node_modules/vite/bin/vite.js build --mode compras-test --outDir output/issue20-build --manifest
# A suíte completa requer dependências Functions já disponíveis em functions/node_modules.
& ../../node_modules/node/bin/node.exe scripts/test.mjs
```

Atendidos: tokens centralizados e documentados, aplicação incremental e aliases, testes/build/lint e contraste dos pares definidos. Aceite **parcial** de acessibilidade/compatibilidade: foco e estados runtime, protótipo visual e regressão das rotas não puderam ser verificados. Manter #20 aberta até revisão do titular; não transformar análise de cores e seletores em certificação integral da UI. Não iniciar #21 sem nova autorização.

Sem alteração de funcionalidades, dados, cobrança, cotas, permissões, build Android, dependências ou configuração de Free9/QA10. Nenhum merge, deploy, publicação ou push. #21 não iniciada.
