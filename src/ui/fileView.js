import { getFile, updateFile } from '../core/files.js';
import { resolveLocalImageSources, renderFileContent } from './renderFile.js';


/**
 * 渲染文件查看 / 编辑面板。
 */
export function renderFile(el, app) {
  const { state } = app;
  el.innerHTML = '';

  if (!state.selectedFile) {
    el.innerHTML = '<div class="empty">no selected file</div>';
    return;
  }

  let file;
  try {
    file = getFile(state, state.selectedFile);
  } catch {
    // 文件可能已被外部删除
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
  } else if (state.fileMode === 'raw') { // 用于让用户选择渲染静态 html, svg
    body.innerHTML = file.content
      .replace(/<\s*\/?\s*script/gi, '&lt;$&script');
  } else {
    renderFileContent(body, file);
    // 渲染完成后，解析所有图片的相对路径
    resolveLocalImageSources(body, state.files, file.path);
  }
}
