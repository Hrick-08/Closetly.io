import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_DEV_API_PROXY;

  if (command === 'serve' && !apiProxyTarget) {
    throw new Error('VITE_DEV_API_PROXY is required. Set it in frontend-react/.env.');
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      // Requests use same-origin /api locally; this sets the backend target.
      proxy: apiProxyTarget
        ? {
          '/api': {
            target: apiProxyTarget,
            changeOrigin: true,
          },
        }
        : undefined,
    },
    preview: {
      port: 4173,
    },
    build: {
      outDir: 'build',
      sourcemap: false,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/test/setup.js',
      css: false,
      include: ['src/**/*.test.{js,jsx}'],
    },
  };
});
