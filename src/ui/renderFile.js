import { marked } from 'marked';
import Prism from 'prismjs';
import renderMathInElement from 'katex/contrib/auto-render';

const LANG_BY_EXT = {
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', tsx: 'typescript', json: 'json', css: 'css',
  htm: 'markup', html: 'markup', xml: 'markup', svg: 'markup',
  md: 'markdown', go: 'go', rs: 'rust', py: 'python', java: 'java', c: 'c', h: 'c',
  cpp: 'cpp', hpp: 'cpp', cs: 'csharp', sh: 'bash', bash: 'bash', zsh: 'bash',
  yml: 'yaml', yaml: 'yaml', ini: 'ini', toml: 'ini', tex: 'latex', ps1: 'powershell'
};

marked.setOptions({ gfm: true, breaks: true });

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
  normalizeCodeBlocks(el);
  renderMathInElement(el, {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false,
    processEscapes: true,
    skipTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
  });
  el.querySelectorAll('pre code').forEach(block => Prism.highlightElement(block));
}

function renderCode(el, code, lang) {
  const language = Prism.languages[lang] ? lang : 'plaintext';
  el.innerHTML = `<pre class="language-${language}"><code class="language-${language}"></code></pre>`;
  const block = el.querySelector('code');
  block.textContent = code;
  Prism.highlightElement(block);
}

function normalizeCodeBlocks(el) {
  el.querySelectorAll('pre code').forEach(code => {
    const m = code.className.match(/language-([\w-]+)/);
    const lang = m?.[1] || 'plaintext';
    code.className = `language-${lang}`;
    code.parentElement.className = `language-${lang}`;
  });
}

function extname(path) {
  const m = path.toLowerCase().match(/\.([^.\/]+)$/);
  return m ? m[1] : '';
}
