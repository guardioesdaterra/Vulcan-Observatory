import { defineConfig } from 'vite';
export default defineConfig({base:'./',worker:{format:'es'},build:{target:'es2022',sourcemap:false},server:{strictPort:true}, preview:{strictPort:true}});
