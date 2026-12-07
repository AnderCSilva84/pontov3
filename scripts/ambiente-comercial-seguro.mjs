// Allowlist para processos de prévia/emulador. Nunca copiar process.env inteiro.
const permitidas = ['SystemRoot', 'WINDIR', 'PATH', 'PATHEXT', 'TEMP', 'TMP',
  'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'JAVA_HOME', 'ComSpec'];
export function ambienteComercialSeguro(origem = process.env) {
  const resultado = {};
  for (const [nome, valor] of Object.entries(origem)) {
    if (permitidas.some(p => p.toLowerCase() === nome.toLowerCase())) resultado[nome] = valor;
  }
  return { ...resultado, GCLOUD_PROJECT: 'demo-com01', FUNCTIONS_EMULATOR: 'true',
    FIRESTORE_EMULATOR_HOST: '127.0.0.1:8893' };
}
