import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
// 入口 app/index.html，产物 dist/ 经 scripts/sync-dist.mjs 同步到仓库根（index.html+assets/+data/），
// GitHub Pages 从 main/root 直接服务；base './' 适配 /gta6-map/ 子路径与本地双击预览。
export default defineConfig({
  root: 'app',
  base: './',
  publicDir: '../public',
  plugins: [vue()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { outDir: '../dist', emptyOutDir: true, assetsDir: 'assets', chunkSizeWarningLimit: 900 },
  server: { port: 5173 },
  preview: { port: 4173 },
});
