import { marked } from 'marked';
import Prism from 'prismjs';
import renderMathInElement from 'katex/contrib/auto-render';

const ESCAPE_CHARS = { 
  '&': '&amp;', '<': '&lt;', 
  '>': '&gt;', '"': '&quot;' 
};
// HTML转义工具
const escapeHTML = str => str.replace(/[&<>"]/g, char => ESCAPE_CHARS[char]);

const LANG_BY_EXT = {
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', tsx: 'typescript', json: 'json', css: 'css',
  htm: 'markup', html: 'markup', xml: 'markup', svg: 'markup',
  md: 'markdown', go: 'go', rs: 'rust', py: 'python', java: 'java', c: 'c', h: 'c',
  cpp: 'cpp', hpp: 'cpp', cs: 'csharp', sh: 'bash', bash: 'bash', zsh: 'bash',
  yml: 'yaml', yaml: 'yaml', ini: 'ini', toml: 'ini', tex: 'latex', ps1: 'powershell'
};

// 定义渲染器，从而在 Marked 渲染时直接产出高亮 HTML
const renderer = new marked.Renderer();
renderer.code = function({ text, lang }) {
  const language = Prism.languages[lang] ? lang : 'plaintext';
  const highlighted = Prism.highlight(text, Prism.languages[language], language);
  // 手动返回完整的 <pre><code> 结构，Marked 就不会再额外包装
  return `<pre class="language-${language}"><code class="language-${language}">${highlighted}</code></pre>`;
};

marked.setOptions({ renderer, gfm: true, breaks: true });

export function renderFileContent(el, file) {
  const ext = extname(file.path);
  if (ext === 'md') renderMarkdown(el, file.content);
  else renderCode(el, file.content, LANG_BY_EXT[ext] || 'plaintext');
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

function renderCode(el, code, lang) {
  const language = Prism.languages[lang] ? lang : 'plaintext';
  // 直接用字符串 API 得到高亮后的 HTML
  const highlighted = Prism.highlight(
    code, Prism.languages[language], language
  );
  el.innerHTML = `<pre class="language-${language}">` + 
    `<code class="language-${language}">${highlighted}</code></pre>`;
}

function extname(path) {
  const m = path.toLowerCase().match(/\.([^.\/]+)$/);
  return m ? m[1] : '';
}
