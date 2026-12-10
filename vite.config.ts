import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createDealApi } from './server/api.mjs';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const api = createDealApi({ key: env.GEMINI_API_KEY, model: env.GEMINI_MODEL });
  return {
    server: {host:'127.0.0.1',port:3000},
    preview: {host:'127.0.0.1',port:4173},
    plugins: [react(), {
      name:'deal-sniper-local-api',
      configureServer(server) { server.middlewares.use(api); },
      configurePreviewServer(server) { server.middlewares.use(api); }
    }]
  };
});
