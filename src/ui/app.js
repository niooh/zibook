import { renderPath } from './pathView.js';
import { renderFile } from './fileView.js';
import { renderLog } from './logView.js';
import { runCommand } from '../cli/commands.js';
import { loadSnapshot } from '../core/storage.js';
import { filesToArray } from '../core/files.js';

/**
 * 创建应用实例，初始化状态并绑定界面。
 */
export function createApp(root) {
  const state = {
    files: {},
    selectedFile: null,
    fileMode: 'read',
    pathMode: 'simple',
    panel: 'path',
    expandedDirs: new Set(),
    logs: [],
  };

  const form = root.querySelector('#cliForm');
  const input = root.querySelector('#cliInput');
  const panel = root.querySelector('#panel');
  const tabs = [...root.querySelectorAll('.tabs button')];

  const app = {
    state,

    log(msg) {
      state.logs.push(msg);
      if (state.logs.length > 1000) {
        state.logs.splice(0, state.logs.length - 1000);
      }
      if (state.panel === 'log') this.render();
    },

    logErr(msg) {
      this.log(`error: ${msg}`);
    },

    render() {
      tabs.forEach(btn =>
        btn.classList.toggle('active', btn.dataset.panel === state.panel)
      );
      panel.className = `panel panel-${state.panel}`;
      if (state.panel === 'path') renderPath(panel, app);
      else if (state.panel === 'file') renderFile(panel, app);
      else renderLog(panel, state);
    },
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const line = input.value.trim();
    if (!line) return;
    input.value = '';
    await runCommand(app, line);
    input.focus();
  });

  tabs.forEach(btn => {
    btn.onclick = () => {
      state.panel = btn.dataset.panel;
      app.render();
    };
  });

  restore(app);
  app.render();
  return app;
}

/** 从 IndexedDB 恢复工作区 */
async function restore(app) {
  try {
    const snapshot = await loadSnapshot();
    if (snapshot?.tree) {
      app.state.files = snapshot.tree;
      const count = filesToArray(app.state).length;
      app.log(`restored: ${count} files`);
      app.render();
    }
  } catch (err) {
    app.log(`storage restore failed: ${err.message || err}`);
  }
}
