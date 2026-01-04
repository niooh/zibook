import { makeZip } from '../io/zip.js';
import { normalizePath, isInsideDir, hasFile, hasDir } from './files.js';

export function collectAll(state) {
  return [...state.files.values()].map(({ path, content }) => ({ path, content }));
}

export function collectTarget(state, target) {
  const p = normalizePath(target).replace(/\/$/, '');
  if (hasFile(state, p)) return { type: 'file', items: [{ path: p, content: state.files.get(p).content }] };
  if (hasDir(state, p)) {
    const items = [...state.files.values()]
      .filter(file => isInsideDir(file.path, p))
      .map(({ path, content }) => ({ path, content }));
    return { type: 'dir', items };
  }
  throw new Error(`path not found: ${p}`);
}

export async function downloadItems(items, name, forceZip = false) {
  if (items.length === 1 && !forceZip) {
    downloadBlob(new Blob([items[0].content], { type: 'text/plain;charset=utf-8' }), name || basename(items[0].path));
    return;
  }
  const blob = await makeZip(items);
  downloadBlob(blob, name || 'zibook.zip');
}

function basename(path) {
  return path.split('/').pop() || 'file.txt';
}

function downloadBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 0);
}
