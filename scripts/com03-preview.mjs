import { createServer } from 'vite';
const server = await createServer({ configFile: 'docs/comercial/com03-preview.config.mjs', mode: 'comercial-preview', envFile: false });
await server.listen();
console.log('Prévia COM03: http://127.0.0.1:5313/docs/comercial/com03-preview.html');
for (const evento of ['SIGINT', 'SIGTERM']) process.once(evento, async () => { await server.close(); process.exit(0); });
