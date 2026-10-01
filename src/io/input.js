import { readZip } from './zip.js';
import { normalizePath } from '../core/files.js';

const TEXT_RE = /\.(md|txt|js|mjs|cjs|ts|tsx|jsx|json|go|rs|py|java|c|h|cpp|hpp|cs|css|html|xml|yaml|yml|toml|ini|sh|bash|zsh|ps1|sql|csv|log|tex)$/i;

export function chooseFiles() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = '.zip,text/*,.md,.js,.go,.json,.ts,.tsx,.jsx,.css,.html,.py,.rs,.java,.c,.cpp,.h,.hpp,.yaml,.yml,.toml,.ini,.sh,.txt,.tex';
    input.style.display = 'none';
    document.body.appendChild(input);
    input.onchange = async () => {
      const files = [...input.files];
      input.remove();
      resolve(files);
    };
    input.click();
  });
}

export async function readImportFiles(files) {
  const out = [];
  for (const file of files) {
    if (/\.zip$/i.test(file.name)) {
      out.push(...await readZip(file));
    } else if (isLikelyText(file)) {
      out.push({ path: normalizePath(file.webkitRelativePath || file.name), content: await file.text() });
    } else {
      try {
        out.push({ path: normalizePath(file.name), content: await file.text() });
      } catch {
        throw new Error(`unsupported file: ${file.name}`);
      }
    }
  }
  return out;
}

function isLikelyText(file) {
  return file.type.startsWith('text/') || TEXT_RE.test(file.name) || file.type === 'application/json';
}
