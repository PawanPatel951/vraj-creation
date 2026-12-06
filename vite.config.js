import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { resolve } from 'node:path';
import { buildSEO } from './scripts/build-seo.mjs';

export default defineConfig(({ mode }) => {
  const env = {...loadEnv(mode, process.cwd(), ''), ...process.env};
  return {plugins:[react(),tailwindcss(),{
    name:'vraj-build-seo',apply:'build',
    async closeBundle(){await buildSEO({outDir:resolve('dist'),siteUrl:env.VITE_SITE_URL,endpoint:env.VITE_SHEETS_URL});}
  }]};
});
