import { makeZip } from '../io/zip.js';
import {
  normalizePath,
  isInsideDir,
  hasFile,
  hasDir,
  getFile,
  filesToArray,
} from './files.js';

/** 收集当前所有文件 */
export function collectAll(state) {
  return filesToArray(state);
}

/**
 * 收集指定路径（文件或目录）下的所有文件。
 * @returns {{ type: 'file'|'dir', items: Array<{path, content}> }}
 */
export function collectTarget(state, target) {
  const p = normalizePath(target).replace(/\/$/, '');
  if (hasFile(state, p)) {
    return { type: 'file', items: [getFile(state, p)] };
  }
  if (hasDir(state, p)) {
    const items = filesToArray(state).filter(file =>
      isInsideDir(file.path, p)
    );
    return { type: 'dir', items };
  }
  throw new Error(`path not found: ${p}`);
}

/**
 * 触发浏览器下载。
 * @param {Array} items - 文件数组
 * @param {string|null} name - 下载文件名
 * @param {boolean} forceZip - 是否强制打包为 zip
 */
export async function downloadItems(items, name, forceZip = false) {
  if (items.length === 1 && !forceZip) {
    downloadBlob(
      new Blob([items[0].content], { type: 'text/plain;charset=utf-8' }),
      name || basename(items[0].path)
    );
    return;
  }
  const blob = await makeZip(items);
  downloadBlob(blob, name || 'zibook.zip');
}

function basename(path) {
  return path.split('/').pop() || 'file.txt';
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 100);
}
