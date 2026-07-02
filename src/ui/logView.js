import { escapeHTML } from './utils.js';

export function renderLog(el, state) {
  el.innerHTML = state.logs.map(log => {
    if (log.startsWith('> ')) {
      // 去掉 "> " 前缀，交给伪元素显示
      return `<div class="cmd-line">${escapeHTML(log.slice(2))}</div>`;
    } else {
      return `${escapeHTML(log)}\n`;
    }
  }).join('');
  el.scrollTop = el.scrollHeight;
}

