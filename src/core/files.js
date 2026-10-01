export function normalizePath(path = '') {
  return String(path)
    .replace(/\\/g, '/')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/\/+/g, '/')
    .trim();
}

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

export function pathKind(state, path) {
  const p = normalizePath(path).replace(/\/$/, '');
  if (hasFile(state, p)) return 'file';
  if (hasDir(state, p)) return 'dir';
  return 'none';
}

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

export function filesToArray(state) {
  return [...state.files.values()]
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(({ path, content }) => ({ path, content }));
}
