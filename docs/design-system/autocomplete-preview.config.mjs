import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
 cacheDir:'output/.vite-autocomplete',plugins:[react()],
 server:{host:'127.0.0.1',port:5290,strictPort:true,hmr:{port:5292}},
 build:{outDir:'output/issue25-r3-autocomplete',rollupOptions:{input:'docs/design-system/autocomplete-preview.html'}}
});
