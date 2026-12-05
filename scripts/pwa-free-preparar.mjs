// Prepara apenas arquivos locais. Não publica nem inicializa Firebase.
import {build,loadEnv} from 'vite';
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {resolve,relative,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {resolverAmbiente} from '../src/utils/ambiente.js';

const raiz=process.cwd(),pasta=resolve(raiz,'output/pwa-free-9');
if(!pasta.startsWith(resolve(raiz,'output')+sep))throw Error('Destino fora de output.');
const env=loadEnv('production',raiz,'VITE_'),a=resolverAmbiente(env,'production');
if(a.destino!=='producao'||a.emuladores||a.config.projectId!=='ponto-app-1c55a'||env.VITE_EMULATOR_HOST||env.VITE_TEST_FIREBASE_EMULADORES)throw Error('PWA exige projeto final, sem emuladores.');
if(['apiKey','authDomain','projectId','appId','messagingSenderId'].some(k=>!a.config[k]))throw Error('Configuração pública incompleta.');
const delta=execFileSync('git',['diff','1624c01','--','src','public'],{encoding:'utf8'});
if(delta.trim())throw Error('Cliente mudou desde a candidata9. Revisar a origem antes de preparar.');
await build({mode:'production',build:{outDir:pasta,emptyOutDir:true}});
const arquivos={};
function listar(dir){for(const nome of readdirSync(dir)){const p=resolve(dir,nome);if(statSync(p).isDirectory())listar(p);else arquivos[relative(pasta,p).split(sep).join('/')]=createHash('sha256').update(readFileSync(p)).digest('hex');}}
listar(pasta);
for(const p of ['index.html','firebase-messaging-sw.js','app-shell-manifest.js','manifest.json','privacidade/index.html','suporte/index.html','excluir-conta/index.html'])if(!arquivos[p])throw Error('Arquivo obrigatório ausente: '+p);
const registro={preparadoEm:new Date().toISOString(),fonte:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),clienteBase:'1624c01',configuracaoBuildSha256:createHash('sha256').update(readFileSync('vite.config.js')).digest('hex'),projectId:a.config.projectId,emuladores:false,edicao:'PWA completa, permissões e cotas Free',pasta:'output/pwa-free-9',publicado:false,arquivos};
writeFileSync('output/pwa-free-9-manifesto.json',JSON.stringify(registro,null,2)+'\n');
console.log(JSON.stringify({pasta:registro.pasta,arquivos:Object.keys(arquivos).length,projectId:a.config.projectId,publicado:false}));
