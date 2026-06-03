import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src', // 项目根目录
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: 'terser',
    terserOptions: {
      compress: true,
      mangle: true
    }
  }
});
