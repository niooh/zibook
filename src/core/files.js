/**
 * 基于精简树形结构（对象嵌套）的文件管理模块。
 *
 * 树形结构约定：
 * - 文件夹键名以 "/" 结尾，值为一个子对象。
 * - 文件键名不以 "/" 结尾，值为字符串内容。
 * - 空文件夹表示为 {}。
 *
 * 示例：
 * {
 *   "dir/": {
 *     "file.txt": "内容",
 *     "subdir/": {}
 *   },
 *   "root.txt": "根文件内容"
 * }
 */

export function normalizePath(path = '') {
  return String(path)
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/\/+/g, '/')
    .trim();
}

/** 获取路径的根名称（第一级组件） */
export function rootName(path) {
  const p = normalizePath(path).replace(/\/$/, '');
  return p.split('/')[0] || '';
}

/** 判断路径是否位于指定目录下（包含自身） */
export function isInsideDir(path, dir) {
  const p = normalizePath(path);
  const d = normalizePath(dir).replace(/\/$/, '');
  return p === d || p.startsWith(d + '/');
}

/** 将路径拆分为非空组件数组 */
function partsOf(path) {
  return normalizePath(path)
    .replace(/\/$/, '')
    .split('/')
    .filter(Boolean);
}

/** 保证文件夹名称以 "/" 结尾 */
function dirKey(name) {
  return name.endsWith('/') ? name : `${name}/`;
}

/** 递归统计目录下的文件数量 */
function fileCount(node) {
  let count = 0;
  for (const value of Object.values(node)) {
    if (typeof value === 'string') count++;
    else count += fileCount(value);
  }
  return count;
}

/**
 * 深度优先遍历树，生成扁平文件数组。
 * 输出格式：[{ path, content }, ...]
 */
function walkFiles(node, prefix = '', out = []) {
  const keys = Object.keys(node).sort((a, b) => {
    const ad = a.endsWith('/');
    const bd = b.endsWith('/');
    if (ad !== bd) return ad ? -1 : 1; // 目录在前
    return a.localeCompare(b);
  });

  for (const key of keys) {
    const value = node[key];
    if (key.endsWith('/')) {
      walkFiles(value, `${prefix}${key}`, out);
    } else {
      out.push({ path: `${prefix}${key}`, content: value });
    }
  }
  return out;
}

/**
 * 获取指定路径对应的目录节点。
 * @param {object} tree - 树对象
 * @param {string} path - 目录路径（可带或不带末尾 "/"）
 * @param {boolean} create - 不存在时是否创建
 * @returns {object|null} 目录节点对象，失败时返回 null
 */
function getDirNode(tree, path, create = false) {
  const parts = partsOf(path);
  let node = tree;

  for (const part of parts) {
    const key = dirKey(part);

    if (!(key in node)) {
      if (!create) return null;
      node[key] = {};
    }
    // 如果该键被当作文件使用，无法继续进入
    if (typeof node[key] === 'string') return null;
    node = node[key];
  }
  return node;
}

/**
 * 获取指定路径的父目录节点及其在父目录中的名称。
 * @returns {{ parent: object, name: string } | null}
 */
export function getParentNode(tree, path, create = false) {
  const parts = partsOf(path);
  if (!parts.length) return null;

  const name = parts.pop(); // 文件/目录的最后一段名称
  const parent = getDirNode(tree, parts.join('/'), create);
  return parent ? { parent, name } : null;
}


/**
 * 将相对于 baseDir 的相对路径解析为规范绝对路径（去除 . 和 ..）
 * @param {string} baseDir - 当前文件所在目录，如 "docs/"
 * @param {string} relative - 相对引用，如 "./img.jpg" 或 "../img.jpg"
 * @returns {string} 规范路径，如 "docs/img.jpg"
 */
export function resolveRelativePath(baseDir, relative) {
  // 去掉开头的 './' 并拼接
  let full = baseDir + relative.replace(/^\.\//, '');
  // 拆分并逐段处理 '.' 和 '..'
  const segments = full.split('/');
  const result = [];
  for (const seg of segments) {
    if (seg === '..') {
      if (result.length > 0) result.pop();
    } else if (seg !== '.' && seg !== '') {
      result.push(seg);
    }
  }
  return result.join('/');
}


/**
 * 在树中设置一个文件（如果中间目录不存在则自动创建）。
 * @throws 当路径中存在同名冲突（如已有同名目录）时抛出错误
 */
function setFile(tree, path, content = '') {
  const p = normalizePath(path).replace(/\/$/, '');
  if (!p) return false;

  const ref = getParentNode(tree, p, true);
  if (!ref) throw new Error(`Cannot create file, path conflict: ${path}`);
  ref.parent[ref.name] = String(content);
  return true;
}

/** 删除根层级的一个文件/目录（同时移除目录键和文件键） */
function deleteRoot(state, root) {
  delete state.files[root];
  delete state.files[dirKey(root)];
}

/** 清空工作区 */
export function clearFiles(state) {
  state.files = {};
  state.selectedFile = null;
  state.fileMode = 'read';
  state.expandedDirs.clear();
}

/** 用扁平数组设置全部文件（会清空现有内容） */
export function setFiles(state, items) {
  clearFiles(state);
  for (const item of items) {
    const path = normalizePath(item.path);
    if (path) setFile(state.files, path, item.content);
  }
}

/** 判断指定路径是否为文件 */
export function hasFile(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  const ref = getParentNode(state.files, p, false);
  return !!ref && typeof ref.parent[ref.name] === 'string';
}

/** 判断指定路径是否为目录 */
export function hasDir(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  if (!p) return true; // 根目录始终存在
  const ref = getParentNode(state.files, p, false);
  return !!ref && typeof ref.parent[dirKey(ref.name)] === 'object';
}

/** 返回路径类型：'file' | 'dir' | 'none' */
export function pathKind(state, path) {
  const p = normalizePath(path);
  if (p.endsWith('/')) return hasDir(state, p) ? 'dir' : 'none';
  if (hasFile(state, p)) return 'file';
  if (hasDir(state, p)) return 'dir';
  return 'none';
}

/** 获取文件的路径与内容对象，文件不存在则抛错 */
export function getFile(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  const ref = getParentNode(state.files, p, false);
  if (!ref || typeof ref.parent[ref.name] !== 'string') {
    throw new Error(`file not found: ${p}`);
  }
  return { path: p, content: ref.parent[ref.name] };
}

/** 打开并选中一个文件 */
export function openFile(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  if (!hasFile(state, p)) throw new Error(`not a file: ${p}`);
  state.selectedFile = p;
  state.fileMode = 'read';
}

/** 更新文件内容（文件必须存在） */
export function updateFile(state, path, content) {
  const p = normalizePath(path).replace(/\/$/, '');
  const ref = getParentNode(state.files, p, false);
  if (!ref || typeof ref.parent[ref.name] !== 'string') {
    throw new Error(`file not found: ${p}`);
  }
  ref.parent[ref.name] = String(content);
}

/**
 * 删除文件或目录。
 * @returns {{ kind: 'file'|'dir', count: number }}
 */
export function removePath(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  const kind = pathKind(state, p);
  if (kind === 'none') throw new Error(`path not found: ${p}`);

  let count = 0;
  const ref = getParentNode(state.files, p, false);

  if (kind === 'file') {
    delete ref.parent[ref.name];
    count = 1;
  } else {
    const key = dirKey(ref.name);
    count = fileCount(ref.parent[key]);
    delete ref.parent[key];
    state.expandedDirs.delete(p);
  }

  // 若被删除的路径包含当前选中文件，则取消选中
  if (state.selectedFile && isInsideDir(state.selectedFile, p)) {
    state.selectedFile = null;
    state.fileMode = 'read';
  }
  return { kind, count };
}

/** 整体替换所有文件（清空后导入） */
export function importReplaceAll(state, items) {
  setFiles(state, items);
  return { imported: filesToArray(state).length, conflicts: [] };
}

/**
 * 追加导入，支持冲突检测。
 * 仅针对第一级组件（根名称）做冲突判断，内部同名冲突会抛出异常并中止导入。
 * @param {boolean} overwrite 冲突时是否覆盖旧内容
 */
export function importAppend(state, items, overwrite = false) {
  const roots = new Set(
    Object.keys(state.files).map(key => key.replace(/\/$/, ''))
  );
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
      conflicts.push(
        root + (group.length > 1 || group[0].path !== root ? '/' : '')
      );
      if (!overwrite) continue;
      deleteRoot(state, root); // 覆盖前删除旧内容
    }
    for (const item of group) {
      setFile(state.files, item.path, item.content);
      imported++;
    }
    roots.add(root);
  }

  if (state.selectedFile && !hasFile(state, state.selectedFile)) {
    state.selectedFile = null;
    state.fileMode = 'read';
  }
  return { imported, conflicts };
}

/** 将当前树转换为扁平文件数组（用于导出、存储计数等） */
export function filesToArray(state) {
  return walkFiles(state.files);
}
