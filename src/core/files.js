/**
 * 核心文件管理模块
 * 管理内存中的文件集合，提供文件的增删改查操作
 */

/**
 * 规范化路径：统一路径格式
 * - 将反斜杠转为正斜杠
 * - 移除开头的./和多余的斜杠
 * - 去除首尾空格
 */
export function normalizePath(path = '') {
  return String(path)
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/\/+/g, '/')
    .trim();
}

/**
 * 判断路径是否在指定目录下
 * @param {string} path - 文件路径
 * @param {string} dir - 目录路径
 */
export function rootName(path) {
  return normalizePath(path).split('/')[0] || '';
}

export function isInsideDir(path, dir) {
  const p = normalizePath(path);
  const d = normalizePath(dir).replace(/\/$/, '');
  return p === d || p.startsWith(d + '/');
}

export function makeFile(path, content = '') {
  return { path: normalizePath(path), content: String(content), modified: false };
}

export function clearFiles(state) {
  state.files.clear();
  state.selectedFile = null;
  state.fileMode = 'read';
}

export function setFiles(state, items) {
  clearFiles(state);
  for (const item of items) {
    const path = normalizePath(item.path);
    if (path) state.files.set(path, makeFile(path, item.content));
  }
}

export function hasFile(state, path) {
  return state.files.has(normalizePath(path));
}

export function hasDir(state, path) {
  const dir = normalizePath(path).replace(/\/$/, '');
  for (const key of state.files.keys()) if (key.startsWith(dir + '/')) return true;
  return false;
}

/**
 * 判断路径类型：file(文件)、dir(目录)、none(不存在)
 */
export function pathKind(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  if (hasFile(state, p)) return 'file';
  if (hasDir(state, p)) return 'dir';
  return 'none';
}

/**
 * 打开并选中文件
 */
export function openFile(state, path) {
  const p = normalizePath(path);
  if (!hasFile(state, p)) throw new Error(`not a file: ${p}`);
  state.selectedFile = p;
  state.fileMode = 'read';
}

export function updateFile(state, path, content) {
  const p = normalizePath(path);
  const file = state.files.get(p);
  if (!file) throw new Error(`file not found: ${p}`);
  file.content = String(content);
  file.modified = true;
}

/**
 * 删除文件或目录
 * @returns {Object} 删除结果，包含类型和文件数量
 */
export function removePath(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  const kind = pathKind(state, p);
  if (kind === 'none') throw new Error(`path not found: ${p}`);

  let count = 0;
  if (kind === 'file') {
    state.files.delete(p);
    count = 1;
  } else {
    for (const key of [...state.files.keys()]) {
      if (isInsideDir(key, p)) {
        state.files.delete(key);
        count++;
      }
    }
    state.expandedDirs.delete(p);
  }

  if (state.selectedFile && (state.selectedFile === p || state.selectedFile.startsWith(p + '/'))) {
    state.selectedFile = null;
    state.fileMode = 'read';
  }
  return { kind, count };
}

export function importReplaceAll(state, items) {
  setFiles(state, items);
  return { imported: state.files.size, conflicts: [] };
}

export function importAppend(state, items, overwrite = false) {
  const roots = new Set([...state.files.keys()].map(rootName));
  const incomingRoots = new Map();

  for (const item of items) {
    const path = normalizePath(item.path);
    if (!path) continue;
    const root = rootName(path);
    if (!incomingRoots.has(root)) incomingRoots.set(root, []);
    incomingRoots.get(root).push({ path, content: item.content });
  }

  const conflicts = [];
  let imported = 0;

  for (const [root, group] of incomingRoots) {
    if (roots.has(root)) {
      conflicts.push(root + (group.length > 1 || group[0].path !== root ? '/' : ''));
      if (!overwrite) continue;
      for (const key of [...state.files.keys()]) {
        if (key === root || key.startsWith(root + '/')) state.files.delete(key);
      }
    }
    for (const item of group) {
      state.files.set(item.path, makeFile(item.path, item.content));
      imported++;
    }
    roots.add(root);
  }

  if (state.selectedFile && !state.files.has(state.selectedFile)) {
    state.selectedFile = null;
    state.fileMode = 'read';
  }
  return { imported, conflicts };
}

/**
 * 将文件集合转为数组，用于序列化存储
 */
export function filesToArray(state) {
  return [...state.files.values()]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, content }) => ({ path, content }));
}
