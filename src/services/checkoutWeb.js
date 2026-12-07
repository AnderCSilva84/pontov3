import { Capacitor } from '@capacitor/core';
export const contratacaoWebPermitida = () => !Capacitor.isNativePlatform();
async function chamar(nome, dados) {
  const [{ httpsCallable }, { functions }] = await Promise.all([import('firebase/functions'), import('./firebase')]);
  return (await httpsCallable(functions, nome, { timeout: 30000 })(dados)).data;
}
export async function consultarCheckoutWeb() {
  if (!contratacaoWebPermitida()) throw new Error('Contratação exclusiva da web.');
  return chamar('consultarCheckoutWeb', {});
}
export async function iniciarCheckoutWeb(dados) {
  if (!contratacaoWebPermitida()) throw new Error('Contratação exclusiva da web.');
  return chamar('iniciarCheckoutWeb', dados);
}
