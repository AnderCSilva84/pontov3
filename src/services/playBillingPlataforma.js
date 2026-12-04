import { Capacitor } from '@capacitor/core';

// Consultar a plataforma não registra nem inicializa a ponte de compras.
export const playBillingDisponivel = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
