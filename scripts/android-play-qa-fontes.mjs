import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

// Somente fontes; não inclui configurações Firebase locais, assinatura ou segredos.
export function fingerprintPlayQa() {
  const listar = pasta => readdirSync(pasta, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(pasta + '/' + e.name) : [pasta + '/' + e.name]);
  const paths = [...listar('src'), ...listar('android/app/src/main/java'),
    'package-lock.json', 'capacitor.config.json', 'android/app/src/main/AndroidManifest.xml', 'android/app/build.gradle',
    'android/build.gradle', 'android/variables.gradle', 'android/gradle.properties', 'android/release-signing.gradle',
    'scripts/android-release-preparar.mjs', 'scripts/android-release-validacao.mjs',
    'scripts/android-play-qa-validacao.mjs', 'scripts/android-play-qa-fontes.mjs'].sort();
  const hash = createHash('sha256');
  for (const path of paths) { hash.update(path); hash.update('\0'); hash.update(readFileSync(path)); hash.update('\0'); }
  return hash.digest('hex');
}
