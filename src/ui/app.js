import { renderPath } from './pathView.js';
import { renderFile } from './fileView.js';
import { renderLog } from './logView.js';
import { runCommand } from '../cli/commands.js';
import { loadSnapshot } from '../core/storage.js';
import { setFiles } from '../core/files.js';

/**
 * 创建应用实例
 * @param {HTMLElement} root - 根DOM元素
 */
export function createApp(root) {
  const state = {
    files: new Map(),
    selectedFile: null,
    fileMode: 'read',
    pathMode: 'simple',
    panel: 'path',
    expandedDirs: new Set(),
    logs: ['zibook ready. type `help` for commands.']
  };

  root.innerHTML = `
    <main class="app">
      <form id="cliForm">
        <input id="cliInput" autocomplete="off" spellcheck="false" placeholder="Input here..." />
      </form>
      <nav class="tabs">
        <button data-panel="path" type="button">path</button>
        <button data-panel="file" type="button">file</button>
        <button data-panel="log" type="button">log</button>
      </nav>
      <section class="panel" id="panel"></section>
    </main>`;

  const form = root.querySelector('#cliForm');
  const input = root.querySelector('#cliInput');
  const panel = root.querySelector('#panel');
  const tabs = [...root.querySelectorAll('.tabs button')];

  const app = {
    state,
    log(msg) {
      state.logs.push(String(msg));
      if (state.logs.length > 1000) state.logs.splice(0, state.logs.length - 1000);
      if (state.panel === 'log') this.render();
    },
    render() {
      tabs.forEach(btn => btn.classList.toggle('active', btn.dataset.panel === state.panel));
      panel.className = `panel panel-${state.panel}`;
      if (state.panel === 'path') renderPath(panel, app);
      else if (state.panel === 'file') renderFile(panel, app);
      else renderLog(panel, state);
    }
  };

  // 用 form，避免焦点问题
  form.addEventListener('submit', async (e) => {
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

/**
 * 从IndexedDB恢复工作区
 */
async function restore(app) {
  try {
    const snapshot = await loadSnapshot();
    if (snapshot?.files?.length) {
      setFiles(app.state, snapshot.files);
      app.log(`restored: ${snapshot.files.length} files`);
      app.render();
    }
  } catch (err) {
    app.log(`storage restore failed: ${err.message || err}`);
  }
}
