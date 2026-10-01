import { updateFile } from '../core/files.js';
import { renderFileContent } from './renderFile.js';

export function renderFile(el, app) {
  const { state } = app;
  el.innerHTML = '';

  if (!state.selectedFile) {
    el.innerHTML = '<div class="empty">no selected file</div>';
    return;
  }

  const file = state.files.get(state.selectedFile);
  if (!file) {
    state.selectedFile = null;
    state.fileMode = 'read';
    el.innerHTML = '<div class="empty">selected file missing</div>';
    return;
  }

  const head = document.createElement('div');
  head.className = 'file-head';
  head.textContent = file.path;
  el.appendChild(head);

  const body = document.createElement('div');
  body.className = 'file-body';
  el.appendChild(body);

  if (state.fileMode === 'edit') {
    const ta = document.createElement('textarea');
    ta.className = 'editor';
    ta.spellcheck = false;
    ta.value = file.content;
    ta.oninput = () => updateFile(state, file.path, ta.value);
    body.appendChild(ta);
    setTimeout(() => ta.focus(), 0);
  } else {
    renderFileContent(body, file);
  }
}
