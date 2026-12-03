import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ command }) => ({
  base: '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), 'src'),
    },
  },
  define: {
    __DATA_SOURCE__: JSON.stringify(command === 'build' ? 'static' : 'api'),
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:5000',
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes('@xyflow')) return 'xyflow';
          if (id.includes('echarts') || id.includes('zrender')) return 'charts';
          if (id.includes('@mantine') || id.includes('@tabler')) return 'mantine';
          if (id.includes('react-router')) return 'router';
          return undefined;
        },
      },
    },
  },
}));
