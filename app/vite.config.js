import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Збірка йде в папку docs/ у корені репозиторію, звідти її показує GitHub Pages.
// base './' — відносні шляхи, щоб сайт працював з будь-якої адреси.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: '../docs', emptyOutDir: true, chunkSizeWarningLimit: 900 },
});
