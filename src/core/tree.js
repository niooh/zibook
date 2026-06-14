/**
 * 目录树构建模块
 */

/** 对目录/文件键进行排序：目录在前，文件在后，分别按字母排序 */
function sortedEntries(node) {
  return Object.entries(node).sort(([a], [b]) => {
    const ad = a.endsWith('/');
    const bd = b.endsWith('/');
    if (ad !== bd) return ad ? -1 : 1;
    return a.localeCompare(b);
  });
}

/**
 * 构建 UI 渲染用的树根节点。
 * @param {object} files - 核心树结构（对象）
 * @returns {{ name, path, type, children }}
 */
export function buildTree(files) {
  return {
    name: '',
    path: '',
    type: 'dir',
    children: buildChildren(files, ''),
  };
}

/** 递归构造子节点列表 */
function buildChildren(node, prefix = '') {
  return sortedEntries(node).map(([key, value]) => {
    const isDir = key.endsWith('/');
    const path = prefix + key; // 直接用键名拼接
    return {
      name: key, // 文件夹自带 '/'，文件不带
      path,
      type: isDir ? 'dir' : 'file',
      children: isDir ? buildChildren(value, path) : [],
    };
  });
}

/**
 * 生成当前应显示的节点列表（受展开状态与模式影响）。
 * @param {object} root - buildTree 返回的根节点
 * @param {object} opts - { mode: 'simple'|'all', expandedDirs: Set }
 * @returns {Array<{ name, path, type, depth, expanded }>}
 */
export function visibleNodes(root, { mode = 'simple', expandedDirs = new Set() } = {}) {
  const rows = [];
  for (const child of root.children) walk(child, 0);
  return rows;

  function walk(node, depth) {
    const expanded = mode === 'all' || expandedDirs.has(node.path);
    rows.push({ ...node, depth, expanded });
    if (node.type === 'dir' && expanded) {
      for (const child of node.children) walk(child, depth + 1);
    }
  }
}
