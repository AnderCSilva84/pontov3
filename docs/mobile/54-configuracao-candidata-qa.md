# Configuração exclusiva da candidata Play QA — 18/11/2026

Implementação local #9/#7 após revisão53. Nenhuma candidata, assinatura de artefato, instalação, ativação, deploy ou publicação nesta rodada.

## O que mudou e por quê

- Variante Android playQa, derivada das propriedades release, não depurável e com fallback release para bibliotecas. Mantém o pacote br.dev.acstech.ap1303 e versão da configuração final para corresponder à ficha Play; não substitui o debug .dev.
- BILLING_COMPRAS_HABILITADAS continua false por padrão em debug, release e playQa. Somente playQa pode receber true com propriedade explícita ap1303PlayQa=true, assinatura autorizada e validação QA completa. Opt-in misturado com tarefas debug/release explícitas é recusado.
- Todas as tarefas PlayQa, inclusive geração de BuildConfig, dependem da validação. Sem configuração/aprovações/credenciais, recusam antes de produzir a configuração habilitada. Não usar tarefas agregadas build/bundle como substituto das variantes específicas.
- Assets QA isolados em android/app/src/playQa/assets; saída Vite em output/play-qa-dist, sem alterar assets release/debug. Preparação opt-in: scripts/android-release-preparar.mjs --play-qa. Config Firebase específica da variante também é separada.
- Stamp de assets recebe canalDistribuicao=play-qa e fingerprint das fontes atuais. Hash é conferido antes/depois do build e na validação; fontes alteradas exigem reconstrução. Não inclui configurações locais nem credenciais. O validador público recusa assets marcados QA, e o QA recusa assets públicos/antigos.
- Novo scripts/android-play-qa-validacao.mjs reutiliza integralmente requisitos finais de pacote, Firebase sem emuladores, documentos, versão disponível e assinatura, sem aceitar a dispensa somenteArtefato. Acrescenta confirmação específica de compra de teste, canal interno, conta licenciada, grupo/backend QA e código correspondente.
- android/play-qa.example.json traz somente valores desativados e versionCode=null. A configuração efetiva play-qa.local.json não foi criada. Configuração, Firebase e assets QA gerados são ignorados em android/.gitignore; arquivo .gitignore da raiz do usuário preservado.

## Validação executada

- 9 testes direcionados aprovados:5 novos QA e4 de regressão release/ambiente. As primeiras fixtures positivas usaram URL placeholder que o validador já recusava; corrigida somente a fixture, sem relaxar validação.
- Suíte geral408 aprovados,68 ignorados,0falhas (476 total incluindo ignorados). Nenhum teste de emulador foi executado nesta rodada.
- Lint dos scripts/teste e diff check aprovados.
- Gradle inspecionado em configuração real: debug compras=false/depurável; release compras=false/não depurável; playQa compras=false/não depurável; diretórios de assets distintos.
- generateDebugBuildConfig e compileDebugJavaWithJavac aprovados. Sem assemble/bundle ou instalação.
- generatePlayQaBuildConfig sem opt-in recusado pela guarda; com ap1303PlayQa=true sem assinatura também recusado antes da geração. CLI QA real bloqueou configuração ausente, código/assinatura e assets/fingerprint ausentes. São recusas esperadas, não build QA aprovado.

## Limites e próximo passo

1. Não foi executado um build QA positivo com assinatura/flags verdadeiras: exige confirmação do maior código disponível, backend remoto/grupo revisados e credenciais carregadas de forma segura. Não marcar aprovações automaticamente nem reutilizar código7.
2. A configuração canal=teste_interno é uma restrição do nosso processo; não limita tecnicamente em qual faixa a Play aceitará o AAB. Não promover artefato QA a Produção. Revisar faixa/manifestações efetivas antes do envio.
3. Variante não transforma pagamento real em fictício: a conta precisa ser licenciada, e o meio fictício deve ser conferido na janela. Backend continua recusando entrega de compra real nesse fluxo. Reserva não prova prevenção completa entre canais.
4. Próxima rodada: reinspecionar gates/regras/grupo remoto e preparar implantação seletiva das duas Functions do roteiro53, ainda com compras bloqueadas; só depois SDK remoto e candidata assinada de teste interno.
5. A fotografia53 mantém hashes históricos anteriores a esta mudança de Gradle/scripts. Regenerar manifesto do lote antes de qualquer execução de implantação/candidata; não executar com hashes antigos.

#9/#7/#12 continuam Em andamento; banco #12 externo e #14 cancelada. Nenhum gate remoto ou local efetivo ativado por esta implementação.

Referência: [variantes Android e source sets](https://developer.android.com/build/build-variants).
