import js from '@eslint/js';
import globals from 'globals';
export default [{ files: ['functions/assinaturas-mp*.cjs', 'functions/assinaturas-reserva.cjs',
  'functions/assinaturas-play-inicio.cjs', 'tests/mercado-pago*.cjs', 'tests/com03*.cjs', 'tests/helpers/mercado-pago*.cjs', 'scripts/mercado-pago-local.cjs'],
  languageOptions: { sourceType: 'commonjs', ecmaVersion: 'latest', globals: globals.node },
  rules: js.configs.recommended.rules }];
