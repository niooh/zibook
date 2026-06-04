import { readZip } from './zip.js';
import { normalizePath } from '../core/files.js';
import { extname, isText, isImage } from '../core/mime.js';

/* 读取图片 */
function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function chooseFiles() {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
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
    } else {
      const path = normalizePath(file.webkitRelativePath || file.name);
      const ext = extname(path);
      if (isText(ext, file.type)) {
        out.push({ path, content: await file.text() });
      } else if (isImage(ext, file.type)) {
        out.push({ path, content: await readAsDataURL(file) });
      } else {
        throw new Error(`unsupported file: ${file.name}`);
      }
    }
  }
  return out;
}
