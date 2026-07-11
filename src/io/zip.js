import { normalizePath } from '../core/files.js';
import { extname, isImage, getMimeType } from '../core/mime.js';
import JSZip from 'jszip';

export async function readZip(file) {
  const zip = await JSZip.loadAsync(file);
  const items = [];

  for (const name of Object.keys(zip.files)) {
    const entry = zip.files[name];
    if (entry.dir) continue;

    const path = normalizePath(name);
    if (!path || path.startsWith('__MACOSX/')) continue;

    const ext = extname(path);

    let content;

    if (isImage(ext)) {
      const base64 = await entry.async('base64');
      const mime = getMimeType(ext);
      content = `data:${mime};base64,${base64}`;
    } else {
      content = await entry.async('string');
    }

    items.push({ path, content });
  }

  return items;
}

export async function makeZip(items) {
  const zip = new JSZip();
  for (const item of items) zip.file(normalizePath(item.path), item.content ?? '');
  return zip.generateAsync({ type: 'blob' });
}
