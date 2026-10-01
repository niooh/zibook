import { buildTree, visibleNodes } from '../core/tree.js';
import { openFile } from '../core/files.js';

export function renderPath(el, app) {
  const { state } = app;
  const root = buildTree(state.files);
  const rows = visibleNodes(root, { mode: state.pathMode, expandedDirs: state.expandedDirs });

  el.innerHTML = '';
  if (!rows.length) {
    el.innerHTML = '<div class="empty">no files</div>';
    return;
  }

  for (const row of rows) {
    const div = document.createElement('div');
    div.className = `tree-row ${row.type} ${state.selectedFile === row.path ? 'active' : ''}`;
    div.style.paddingLeft = `${row.depth * 18 + 6}px`;

    const mark = row.type === 'dir' ? (row.expanded ? '▼ ' : '▶ ') : '  ';
    div.textContent = `${mark}${row.name}${row.type === 'dir' ? '/' : ''}`;
    div.title = row.path;

    div.onclick = () => {
      if (row.type === 'dir') {
        if (state.pathMode === 'simple') {
          if (state.expandedDirs.has(row.path)) state.expandedDirs.delete(row.path);
          else state.expandedDirs.add(row.path);
          app.render();
        }
      } else {
        try {
          openFile(state, row.path);
          state.panel = 'file';
          app.log(`selected: ${row.path}`);
          app.render();
        } catch (err) {
          app.log(`error: ${err.message}`);
        }
      }
    };
    el.appendChild(div);
  }
}
