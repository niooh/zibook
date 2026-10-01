import { normalizePath } from './files.js';

/**
 * 目录树构建模块
 * 将扁平的文件路径转换为层次化的树形结构
 */

/**
 * 构建树形结构
 * 从文件路径Map构建层次化的树节点
 */
export function buildTree(files) {
  const root = { name: '', path: '', type: 'dir', children: new Map() };

  for (const path of files.keys()) {
    const parts = normalizePath(path).split('/').filter(Boolean);
    let node = root;
    parts.forEach((part, i) => {
      const isFile = i === parts.length - 1;
      const full = parts.slice(0, i + 1).join('/');
      if (!node.children.has(part)) {
        node.children.set(part, {
          name: part,
          path: full,
          type: isFile ? 'file' : 'dir',
          children: new Map()
        });
      }
      node = node.children.get(part);
    });
  }
  sortNode(root);
  return root;
}

/**
 * 递归排序树节点：文件夹在前，文件在后，按名称排序
 */
function sortNode(node) {
  node.children = new Map([...node.children.values()]
    .sort((a, b) => {
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    })
    .map(child => {
      if (child.type === 'dir') sortNode(child);
      return [child.name, child];
    }));
}


/**
 * 生成可见节点列表
 * 根据展示模式（simple/all）和展开状态决定哪些节点应该显示
 */
export function visibleNodes(root, { mode = 'simple', expandedDirs = new Set() } = {}) {
  const rows = [];
  for (const child of root.children.values()) walk(child, 0);
  return rows;

  function walk(node, depth) {
    const expanded = mode === 'all' || expandedDirs.has(node.path);
    rows.push({ ...node, depth, expanded });
    if (node.type === 'dir' && expanded) {
      for (const child of node.children.values()) walk(child, depth + 1);
    }
  }
}
