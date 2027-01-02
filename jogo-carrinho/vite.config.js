import { defineConfig } from 'vite';
export default defineConfig({
  base: './',
  build: {
    target: ['chrome87', 'safari14'],
    chunkSizeWarningLimit: 1500,
    rollupOptions: { output: { entryFileNames: 'assets/[name]-[hash].js', chunkFileNames: 'assets/[name]-[hash].js', assetFileNames: 'assets/[name]-[hash][extname]' } }
  },
  server: { host: '127.0.0.1', port: 5174, strictPort: true }
});
