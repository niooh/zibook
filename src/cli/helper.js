/**
 * CLI 帮助信息配置
 * 只保存命令说明、usage 和详细 help，不保存 run 函数，避免和 commands.js 形成循环依赖。
 */
export const HELP = {
  import: {
    summary: '导入 ZIP 或文本文件',
    usage: 'import [-a|--append | -o|--overwrite]',
    help: `导入 ZIP 包、单个文本文件或多个文本文件。

默认模式：
  整体覆盖当前工作区，旧文件均不保留。

options:
  -a, --append
    追加导入，遇到根目录冲突时保留旧文件。

  -o, --overwrite
    追加导入，遇到根目录冲突时覆盖旧文件。

examples:
  import
  import -a
  import --overwrite`,
  },

  export: {
    summary: '导出当前文件或目录',
    usage: 'export -a | export -f <path>',
    help: `导出当前工作区中的文件。

options:
  -a
    导出全部文件为 zibook.zip。

  -f <file_path>
    导出单个文件。

  -f <folder>/
    导出指定文件夹为 zip。

examples:
  export -a
  export -f README.md
  export -f src/`,
  },

  open: {
    summary: '打开并选中文件',
    usage: 'open <file_path>',
    help: `打开指定文件，等同于在 path 面板中点击文件。

notes:
  open 只改变 selectedFile，不强制切换 UI 面板。

examples:
  open README.md
  open src/main.js`,
  },

  rm: {
    summary: '删除文件或文件夹',
    usage: 'rm <path>',
    help: `删除指定文件或文件夹。

notes:
  如果 path 指向文件夹，会删除该文件夹下的所有文件。

examples:
  rm README.md
  rm src/`,
  },

  store: {
    summary: '保存或清除 IndexedDB 工作区快照',
    usage: 'store -a | store -c',
    help: `控制浏览器本地 IndexedDB 中的工作区快照。

options:
  -a 保存当前所有文件，页面下次打开时可自动恢复。
  -c 清除已保存的本地快照。

notes:
  store 只影响页面重启后的状态恢复，不影响 import 命令行为。

examples:
  store -a
  store -c`,
  },

  file: {
    summary: '切换文件查看模式',
    usage: 'file -e | file -r',
    help: `控制 file 面板的查看模式。

options:
  -e
    edit 模式，使用纯文本 textarea 编辑当前文件。

  -r
    read only 模式，渲染 Markdown、代码等内容。

notes:
  进入 edit 模式前必须已选中文件。

examples:
  file -e
  file -r`,
  },

  path: {
    summary: '切换目录树展示模式',
    usage: 'path -s | path -a',
    help: `控制 path 面板的目录树展示方式。

options:
  -s
    simple 模式，只展示直接子节点。

  -a
    all 模式，递归展示全部层级。

examples:
  path -s
  path -a`,
  },
};

/**
 * 判断参数中是否包含帮助标记
 * @param {string[]} args 命令参数
 * @returns {boolean}
 */
export function hasHelpFlag(args) {
  return args.includes('-h') || args.includes('--help');
}

/**
 * 读取指定命令的 usage 单行文本（不带 "usage:" 前缀）
 * @param {string} name 命令名称
 * @returns {string}
 */
export function usageOf(name) {
  return HELP[name]?.usage || name;
}

/**
 * 生成单个命令的详细帮助文本
 * @param {string} name 命令名称
 * @returns {string}
 */
export function commandHelpText(name) {
  const item = HELP[name];
  if (!item) return `error: unknown command: ${name}`;

  return `${name}

usage:
  ${item.usage}

  ${item.help}`;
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
  <command> --help

examples:
  import -h
  export -f README.md
  path -a
  file -e`;
}
