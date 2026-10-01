export function parseCommand(line = '') {
  const args = tokenize(line.trim());
  return { raw: line, name: args[0] || '', args: args.slice(1) };
}

function tokenize(input) {
  const out = [];
  let cur = '';
  let quote = '';
  let esc = false;

  for (const ch of input) {
    if (esc) { cur += ch; esc = false; continue; }
    if (ch === '\\') { esc = true; continue; }
    if (quote) {
      if (ch === quote) quote = '';
      else cur += ch;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (/\s/.test(ch)) {
      if (cur) { out.push(cur); cur = ''; }
      continue;
    }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
