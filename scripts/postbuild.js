import { readFileSync, writeFileSync, existsSync, unlinkSync, readdirSync, rmSync } from 'fs';
import { join } from 'path';
import { minify } from 'html-minifier-terser';
import { minify as minifyJs } from 'terser';

let html = readFileSync('dist/index.html', 'utf8');

// 内联JS
const scriptMatch = html.match(/<script[^>]+src="([^"]+)"[^>]*><\/script>/);
if (scriptMatch) {
  const jsPath = join('dist', scriptMatch[1].replace(/^\//, ''));
  if (existsSync(jsPath)) {
    const js = readFileSync(jsPath, 'utf8');
    const out = await minifyJs(js, { compress: true, mangle: true });
    // 警告：必须用箭头函数，避免 $ 等转义
    html = html.replace(scriptMatch[0], () => `<script>document.addEventListener('DOMContentLoaded',() => {${out.code || js}})</script>`);
    try { unlinkSync(jsPath); } catch {}
  }
}

// 内联CSS
const cssMatch = html.match(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/);
if (cssMatch) {
  const cssPath = join('dist', cssMatch[1].replace(/^\//, ''));
  if (existsSync(cssPath)) {
    let css = readFileSync(cssPath, 'utf8');
    css = css.replace(/url\(\/assets\//g, 'url(./assets/');
    html = html.replace(cssMatch[0], () => `<style>${css}</style>`);
    try { unlinkSync(cssPath); } catch {}
  }
}

// 清理不必要的资源文件（保留字体文件）
const assetsDir = join(process.cwd(), 'dist', 'assets');
if (existsSync(assetsDir)) {
  for (const file of readdirSync(assetsDir)) {
    if (!file.endsWith('.woff2')) {
      try { unlinkSync(join(assetsDir, file)); } catch {}
    }
  }
  try {
    if (!readdirSync(assetsDir).length) rmSync(assetsDir, { recursive: true, force: true });
  } catch {}
}

// 压缩HTML
const minified = await minify(html, {
  collapseWhitespace: true,
  removeComments: true,
  minifyCSS: true,
  minifyJS: true
});
writeFileSync('dist/index.html', minified);
console.log('Done');
