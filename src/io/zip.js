import JSZip from 'jszip';
import { normalizePath } from '../core/files.js';

export async function readZip(file) {
  const zip = await JSZip.loadAsync(file);
  const items = [];
  for (const name of Object.keys(zip.files)) {
    const entry = zip.files[name];
    if (entry.dir) continue;
    const path = normalizePath(name);
    if (!path || path.startsWith('__MACOSX/')) continue;
    const content = await entry.async('string');
    items.push({ path, content });
  }
  return items;
}

export async function makeZip(items) {
  const zip = new JSZip();
  for (const item of items) zip.file(normalizePath(item.path), item.content ?? '');
  return zip.generateAsync({ type: 'blob' });
}
