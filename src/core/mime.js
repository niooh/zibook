// 文本文件扩展名
const TEXT_EXTS = new Set([
  'txt', 'md', 'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'json',
  'css', 'html', 'htm', 'svg', 'xml', 'yaml', 'yml', 'toml', 'ini',
  'sh', 'bash', 'zsh', 'ps1', 'sql', 'csv', 'log', 'tex',
  'go', 'rs', 'py', 'java', 'c', 'h', 'cpp', 'hpp', 'cs'
]);

// 图片文件扩展名
const IMAGE_EXTS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'avif']);

// 扩展名 -> MIME 类型
const EXT_MIME = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg',
  png: 'image/png',   gif: 'image/gif',
  webp: 'image/webp', bmp: 'image/bmp',
  avif: 'image/avif',
};

/** 根据小写扩展名返回 MIME，未知类型返回空字符串 */
export function getMimeType(ext) {
  return EXT_MIME[ext] || '';
}

// Prism 语言映射
const LANG_MAP = {
  js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'javascript',
  ts: 'typescript', tsx: 'typescript', json: 'json', css: 'css',
  htm: 'markup', html: 'markup', xml: 'markup', svg: 'markup',
  md: 'markdown', go: 'go', rs: 'rust', py: 'python', java: 'java',
  c: 'c', h: 'c', cpp: 'cpp', hpp: 'cpp', cs: 'csharp',
  sh: 'bash', bash: 'bash', zsh: 'bash',
  yml: 'yaml', yaml: 'yaml', ini: 'ini', toml: 'ini',
  tex: 'latex', ps1: 'powershell'
};

/** 获取文件扩展名（小写） */
export function extname(path) {
  const m = String(path).toLowerCase().match(/\.([^.\/]+)$/);
  return m ? m[1] : '';
}

/** 判断是否为文本类型（根据扩展名和 MIME） */
export function isText(ext, mimeType = '') {
  if (mimeType.startsWith('text/') || mimeType === 'application/json') return true;
  return TEXT_EXTS.has(ext);
}

/** 判断是否为图片类型（根据扩展名和 MIME） */
export function isImage(ext, mimeType = '') {
  if (mimeType.startsWith('image/')) return true;
  return IMAGE_EXTS.has(ext);
}

/** 获取 Prism 语言标识 */
export function getLang(ext) {
  return LANG_MAP[ext] || 'plaintext';
}

