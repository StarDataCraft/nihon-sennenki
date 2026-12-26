import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
// 1つのHTMLファイルにまとめる版（オフライン配布・試し公開用。Service Workerなし）
export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile(), { name: 'no-links', enforce: 'post' as const, transformIndexHtml: (h: string) => h.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n?/g, '') }],
  define: { __SW__: 'false' },
  build: { outDir: 'dist-single', copyPublicDir: false, assetsInlineLimit: 1e8, target: ['es2019', 'safari14', 'chrome80'] },
});
