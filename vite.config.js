import { resolve } from 'path';
import tailwindcss from '@tailwindcss/vite';

const __dirname = import.meta.dirname;

export default {
  plugins: [tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        mapa: resolve(__dirname, 'mapa.html'),
        programa: resolve(__dirname, 'programa.html'),
        projetos: resolve(__dirname, 'projetos.html'),
        parcerias: resolve(__dirname, 'parcerias.html'),
        guia: resolve(__dirname, 'guia.html'),
        privacidade: resolve(__dirname, 'privacidade.html'),
      },
    },
  },
};
