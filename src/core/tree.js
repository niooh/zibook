import { normalizePath } from './files.js';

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
