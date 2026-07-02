/**
 * CLI 帮助信息配置
 * 只保存命令简要说明、usage 和详细描述，不保存 run 函数避免循环依赖。
 */
export const HELP = {
  import: {
    summary: 'import ZIP or text files',
    usage: 'import [-a, --append | -o, --overwrite]',
    desc: `default: replace the entire workspace; old files are not kept.

options:
  -a, --append
    append import, keep old files on root-level conflicts.

  -o, --overwrite
    append import, overwrite old files on root-level conflicts.

examples:
  import
  import -a`,
  },

  export: {
    summary: 'export files or directories',
    usage: 'export [-a | -f <path>]',
    desc: `default: -a

options:
  -a
    export all files as “zibook.zip”.

  -f <file_path>
    export a single file.

  -f <folder>/
    export a directory as a zip.

examples:
  export -a
  export -f README.md
  export -f src/`,
  },

  open: {
    summary: 'open a file',
    usage: 'open <file_path>',
    desc: `equivalent to clicking on a file in the path panel.

notes:
  open only changes the selected file; it does not switch the UI panel.

examples:
  open README.md
  open src/main.js`,
  },

  rm: {
    summary: 'remove a file or directory',
    usage: 'rm <path>',
    desc: `removes the specified path. if it is a directory, all files inside it are also deleted.

examples:
  rm README.md
  rm src/`,
  },

  store: {
    summary: 'save or clear the IndexedDB workspace snapshot',
    usage: 'store [-a | -c]',
    desc: `default: -a

options:
  -a
    save all current files. they will be restored the next time the page opens.

  -c
    clear the saved snapshot.

notes:
  store only affects state restoration after a page reload. it does not affect the import command.

examples:
  store
  store -c`,
  },

  file: {
    summary: 'switch the file view mode',
    usage: 'file [-e | -r]',
    desc: `options:
  -e
    edit mode – use a plain textarea to edit the current file.

  -r
    read-only mode – render Markdown, code, etc.

  --raw
    raw innerHTML mode – render file content as HTML after escaping <script> tags, useful for static HTML or SVG files.

notes:
  a file must be selected before entering edit mode.

examples:
  file -e`,
  },

  path: {
    summary: 'switch the directory tree display mode',
    usage: 'path [-s | -a]',
    desc: `options:
  -s
    simple mode – show only direct children.

  -a
    all mode – recursively expand all levels.

examples:
  path -a`,
  },
};

/**
 * 判断参数中是否包含帮助标记
 * @param {string[]} args 命令参数
 * @returns {boolean}
 */
export function hasHelpFlag(args) {
  return args.includes('-h');
}

/**
 * 读取指定命令的 usage 单行文本（不带 "usage:" 前缀）
 * @param {string} name 命令名称
 * @returns {string}
 */
export function usageOf(name) {
  return `usage: ${HELP[name]?.usage || name}`;
}

/**
 * 生成单个命令的详细帮助文本
 * @param {string} name 命令名称
 * @returns {string}
 */
export function commandHelpText(name) {
  const item = HELP[name];
  if (!item) return `unknown command: ${name}`;
  return `  ${name} -> ${item.summary}

usage:
  ${item.usage}
\n${item.desc}`;
}

/**
 * 生成全部命令的帮助总览
 * @returns {string}
 */
export function allHelpText() {
  const rows = Object.entries(HELP)
    .map(([name, item]) => `  ${name.padEnd(8)} ${item.summary}`)
    .join('\n');

  return `commands:
${rows}

usage:
  help <command>
  <command> -h

examples:
  import -h
  export -f README.md
  path -a
  file -e`;
}
