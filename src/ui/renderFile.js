import { marked } from 'marked';
import Prism from 'prismjs';
import renderMathInElement from 'katex/contrib/auto-render';
import { extname, isImage, getLang } from '../core/mime.js';

const ESCAPE_CHARS = { 
  '&': '&amp;', '<': '&lt;', 
  '>': '&gt;', '"': '&quot;' 
};
// HTML转义工具
const escapeHTML = str => str.replace(/[&<>"]/g, char => ESCAPE_CHARS[char]);

// 定义渲染器，从而在 Marked 渲染时直接产出高亮 HTML
const renderer = new marked.Renderer();
renderer.code = function({ text, lang }) {
  const language = Prism.languages[lang] ? lang : 'plaintext';
  const highlighted = Prism.highlight(text, Prism.languages[language], language);
  // 手动返回完整的 <pre><code> 结构，Marked 就不会再额外包装
  return `<pre class="language-${language}"><code class="language-${language}">${highlighted}</code></pre>`;
};

marked.setOptions({ renderer, gfm: true, breaks: true });

/* 根据后缀渲染文件 */
export function renderFileContent(el, file) {
  const ext = extname(file.path);
  if (ext === 'md') renderMarkdown(el, file.content);
  else if (isImage(ext)) renderImage(el, file.content);
  else renderCode(el, file.content, getLang(ext));
}

function renderMarkdown(el, md) {
  const mathBlocks = [];
  const protectedMd = md.replace(/\$\$([\s\S]+?)\$\$/g, (_, body) => {
    const key = `@@MATH_BLOCK_${mathBlocks.length}@@`;
    mathBlocks.push(`$$${body}$$`);
    return key;
  });
  let html = marked.parse(protectedMd);
  mathBlocks.forEach((block, i) => html = html.replace(`@@MATH_BLOCK_${i}@@`, block));
  el.innerHTML = `<div class="md-body">${html}</div>`;
  renderMathInElement(el, {
    delimiters: [
      // 传统TeX风格
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false },
      // LaTeX标准风格，需要前面加处理
      // { left: '\\[', right: '\\]', display: true },
      // { left: '\\(', right: '\\)', display: false },
    ],
    throwOnError: false,
    processEscapes: true,
    skipTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
  });
}

function renderImage(el, dataUrl) {
  el.innerHTML = `<img src="${dataUrl}" alt="image" width="95%" />`;
}

function renderCode(el, code, lang) {
  const language = Prism.languages[lang] ? lang : 'plaintext';
  // 直接用字符串 API 得到高亮后的 HTML
  const highlighted = Prism.highlight(
    code, Prism.languages[language], language
  );
  el.innerHTML = `<pre class="language-${language}">` + 
    `<code class="language-${language}">${highlighted}</code></pre>`;
}
