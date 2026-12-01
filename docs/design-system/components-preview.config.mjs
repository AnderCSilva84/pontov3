import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
// A prévia não precisa de AvatarPerfil/serviços transitivos do barrel legado.
export default defineConfig({plugins:[{name:'preview-sem-servicos',enforce:'pre',transform(code,id){if(id.replaceAll('\\','/').endsWith('/src/components/ui/index.jsx'))return code.replace(/import AvatarPerfil from ['"]\.\.\/AvatarPerfil['"];?/,'const AvatarPerfil=()=>null;')}},react()],optimizeDeps:{noDiscovery:true},server:{host:'127.0.0.1',port:5198,strictPort:true},build:{outDir:'output/issue21-preview',rollupOptions:{input:'docs/design-system/components-preview.html'}}});
