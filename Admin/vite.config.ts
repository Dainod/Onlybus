import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// Las constantes de diseño (colores, radios, espaciados) viven en la app móvil
// y se comparten aquí mediante el alias "@shared" para no duplicarlas.
const sharedConstants = fileURLToPath(new URL('../Mobile/constants', import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@shared': sharedConstants,
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    fs: { allow: ['..'] },
  },
});
