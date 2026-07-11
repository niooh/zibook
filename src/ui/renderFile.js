import { marked } from 'marked';
import Prism from 'prismjs';
import renderMathInElement from 'katex/contrib/auto-render';
import { extname, isImage, getLang } from '../core/mime.js';
import { normalizePath, getParentNode, resolveRelativePath } from '../core/files.js';
import { protectMath } from './protectMath.js';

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
  const { protectedMd, mathBlocks } = protectMath(md);
  el.innerHTML = `<div class="md-body">${marked.parse(protectedMd)}</div>`;

  // 把占位 span 替换回真正的公式文本（直接操作 DOM）
  el.querySelectorAll('.-math').forEach(span => {
    const id = parseInt(span.dataset.id);
    span.replaceWith(document.createTextNode(mathBlocks[id]));
  });

  // 最后再由 KaTeX 渲染所有公式
  renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$',  right: '$',  display: false }
    ],
    throwOnError: false,
    processEscapes: true,
    skipTags: ['script','noscript','style','textarea','pre','code']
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


// 根据工作区文件树解析并替换 img 的 src
export function resolveLocalImageSources(rootEl, filesTree, currentFilePath) {
  const baseDir = currentFilePath.includes('/')
    ? currentFilePath.substring(0, currentFilePath.lastIndexOf('/') + 1)
    : '';

  rootEl.querySelectorAll('img').forEach(img => {
    let src = img.getAttribute('src');
    if (!src) return;
    // 只处理相对路径。忽略网络路径、data URL 等
    if (/^(https?:|data:|mailto:|#|\/\/)/i.test(src)) return;

    const absolutePath = normalizePath(resolveRelativePath(baseDir, src));
    const ref = getParentNode(filesTree, absolutePath, false);
    if (ref && typeof ref.parent[ref.name] === 'string') {
      img.src = ref.parent[ref.name]; // 替换为 data URL
    }
  });
}