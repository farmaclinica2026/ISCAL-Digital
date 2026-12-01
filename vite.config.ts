import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import legacy from '@vitejs/plugin-legacy';

function pwaOfflinePrecachePlugin(): Plugin {
  return {
    name: 'pwa-offline-precache',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(distDir)) return;

      const buildAssets: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir, { withFileTypes: true })) {
          if (
            entry.isFile() &&
            (entry.name.endsWith('.js') || entry.name.endsWith('.css')) &&
            !entry.name.includes('-legacy-')
          ) {
            buildAssets.push(`/assets/${entry.name}`);
          }
        }
      }
      buildAssets.sort();

      const indexHtmlPath = path.join(distDir, 'index.html');
      const indexContent = fs.existsSync(indexHtmlPath)
        ? fs.readFileSync(indexHtmlPath, 'utf-8')
        : '';

      const buildHash = crypto
        .createHash('sha256')
        .update(indexContent + buildAssets.join(','))
        .digest('hex')
        .slice(0, 8);

      for (const swFile of ['sw.js', 'service-worker.js']) {
        const swPath = path.join(distDir, swFile);
        if (fs.existsSync(swPath)) {
          let swCode = fs.readFileSync(swPath, 'utf-8');
          swCode = swCode
            .replace('const BUILD_ASSETS = [];', `const BUILD_ASSETS = ${JSON.stringify(buildAssets)};`)
            .replace('const BUILD_HASH = "dev";', `const BUILD_HASH = "${buildHash}";`);
          fs.writeFileSync(swPath, swCode, 'utf-8');
        }
      }
    }
  };
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      publicDir: 'public',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(), 
        tailwindcss(),
        legacy({
          targets: ['defaults', 'not IE 11'],
        }),
        pwaOfflinePrecachePlugin()
      ],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
