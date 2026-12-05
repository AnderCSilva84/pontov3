import { readFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { validarConfiguracaoRelease } from './android-release-validacao.mjs';
import { fingerprintPlayQa } from './android-play-qa-fontes.mjs';

export function validarIntencaoPlayQa(qa, release) {
  const erros = [];
  if (qa?.canal !== 'teste_interno' || qa?.comprasTesteAprovadas !== true) erros.push('QA exige aprovação específica de compras de teste e canal interno.');
  for (const campo of ['backendQaValidado', 'grupoQaValidado', 'contaLicenciadaConfirmada']) {
    if (qa?.[campo] !== true) erros.push('QA pendente: ' + campo + '.');
  }
  if (release.applicationId !== 'br.dev.acstech.ap1303' || release.firebaseProjectId !== 'ponto-app-1c55a') erros.push('QA exige pacote Play e backend aprovados.');
  if (qa?.versionCode !== release.versionCode) erros.push('QA precisa corresponder ao versionCode conferido.');
  return erros;
}

export function validarCandidataPlayQa(qa, release, opcoes = {}) {
  const erros = [...validarIntencaoPlayQa(qa, release), ...validarConfiguracaoRelease(release, { ...opcoes, canalPlayQa: true, somenteArtefato: false })];
  if (!/^[a-f0-9]{64}$/.test(opcoes.fontePlayQaSha256 || '') || opcoes.stamp?.fontePlayQaSha256 !== opcoes.fontePlayQaSha256) erros.push('Assets QA antigos ou sem fingerprint da fonte atual; reconstrua.');
  return erros;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ler = p => existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {};
  try {
    const erros = validarCandidataPlayQa(ler('android/play-qa.local.json'), ler('android/release.local.json'), {
      capacitor: ler('android/app/src/playQa/assets/capacitor.config.json'),
      stamp: ler('android/app/src/playQa/assets/public/mobile-build.json'),
      google: ler('android/app/src/playQa/google-services.json'),
      assinatura: ler('android/signing.local.json'), env: process.env,
      fontePlayQaSha256: fingerprintPlayQa(),
    });
    for (const erro of erros) console.error('BLOQUEIO QA: ' + erro);
    process.exitCode = erros.length ? 1 : 0;
  } catch { console.error('BLOQUEIO QA: configuração local inválida.'); process.exitCode = 1; }
}
