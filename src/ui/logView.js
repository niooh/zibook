export function renderLog(el, state) {
  el.textContent = state.logs.join('\n');
  el.scrollTop = el.scrollHeight;
}
