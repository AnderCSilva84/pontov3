import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {shellFixturePlugin} from './shell-preview.config.mjs';
export default defineConfig({plugins:[shellFixturePlugin(),{name:'home-avatar-local',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/pages/Home.jsx'))return code.replace("import AvatarPerfil from '../components/AvatarPerfil';",`const AvatarPerfil=({usuario})=><span className="sessao-avatar" aria-label={'Perfil de '+usuario.nome}>EX</span>;`);}},react()],define:{'import.meta.env.VITE_AP1303_EDICAO':JSON.stringify('completa')},server:{host:'127.0.0.1',port:5211,strictPort:true},cacheDir:'output/.vite-home-preview'});
