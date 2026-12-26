import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base を相対パスにし、どのフォルダーに置いても動くようにする
export default defineConfig({
  base: './',
  plugins: [react()],
  define: { __SW__: 'true' },
  build: { target: ['es2019', 'safari14', 'chrome80'], assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
} as any);
