import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function n8nProxyPlugin(): Plugin {
  return {
    name: 'hplus-n8n-proxy',
    configureServer(server) {
      server.middlewares.use('/api/notify-status', async (req, res) => {
        const env = loadEnv('development', process.cwd(), '');
        process.env.VITE_N8N_STATUS_WEBHOOK_URL =
          env.VITE_N8N_STATUS_WEBHOOK_URL ||
          process.env.VITE_N8N_STATUS_WEBHOOK_URL ||
          '';
        const mod = await server.ssrLoadModule('/api/notify-status.ts');
        await mod.default(req, res);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), n8nProxyPlugin()],
});
