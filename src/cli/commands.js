import { parseCommand } from './parser.js';
import {
  HELP,
  hasHelpFlag,
  usageOf,
  commandHelpText,
  allHelpText,
} from './helper.js';

import { chooseFiles, readImportFiles } from '../io/input.js';
import {
  importReplaceAll,
  importAppend,
  openFile,
  removePath,
  filesToArray,
} from '../core/files.js';
import { collectAll, collectTarget, downloadItems } from '../core/export.js';
import { saveSnapshot, clearSnapshot } from '../core/storage.js';

/* 命令执行函数 */

/**
 * import 导入命令
 * @param {object} app 应用实例
 * @param {string[]} args 命令参数数组 [-a/-o/--append/--overwrite]
 * @returns {Promise<void>}
 */
async function cmdImport(app, args) {
  if (args.length > 1) {
    throw new Error(`usage: ${usageOf('import')}`);
  }

  let append = false;
  let overwrite = false;

  switch (args[0]) {
    // 无参数：整体覆盖性导入
    case undefined:
      break;

    // 追加导入：冲突时保留旧文件
    case '-a': case '--append':
      append = true;
      break;

    // 覆盖导入：冲突时覆盖旧文件
    case '-o': case '--overwrite':
      overwrite = true;
      break;

    default:
      throw new Error(`unknown option: ${args[0]}, usage: ${usageOf('import')}`);
  }

  const files = await chooseFiles();
  if (!files.length) return app.log('import cancelled');

  const items = await readImportFiles(files);
  if (!items.length) return app.log('no text file imported');

  const res = append || overwrite
    ? importAppend(app.state, items, overwrite)
    : importReplaceAll(app.state, items);

  for (const c of res.conflicts) app.log(`conflict: ${c}`);
  app.log(`imported: ${res.imported}`);
}

/**
 * export 导出命令
 * @param {object} app 应用实例
 * @param {string[]} args 命令参数 [-a / -f path]
 * @returns {Promise<void>}
 */
async function cmdExport(app, args) {
  switch (args[0]) {
    // -a：导出全部文件打包 zip
    case '-a': {
      const items = collectAll(app.state);
      if (!items.length) throw new Error('no file to export');

      await downloadItems(items, 'zibook.zip', true);
      return app.log(`exported zip: ${items.length} files`);
    }

    // -f：导出单个文件或指定文件夹
    case '-f': {
      const target = args.slice(1).join(' ');
      if (!target) throw new Error('missing path');

      const { type, items } = collectTarget(app.state, target);

      const zipName = type === 'dir'
        ? `${target.replace(/\/$/, '').split('/').pop() || 'folder'}.zip`
        : null;

      await downloadItems(items, zipName, type === 'dir');
      return app.log(`exported ${type}: ${target}`);
    }

    default:
      throw new Error(`usage: ${usageOf('export')}`);
  }
}

/**
 * open 打开选中文件命令
 * @param {object} app 应用实例
 * @param {string[]} args 文件路径
 */
function cmdOpen(app, args) {
  const path = args.join(' ');
  if (!path) throw new Error(`usage: ${usageOf('open')}`);

  openFile(app.state, path);
  app.log(`opened: ${app.state.selectedFile}`);
}

/**
 * rm 删除文件/目录命令
 * @param {object} app 应用实例
 * @param {string[]} args 待删除路径
 */
function cmdRm(app, args) {
  const path = args.join(' ');
  if (!path) throw new Error(`usage: ${usageOf('rm')}`);

  const res = removePath(app.state, path);
  app.log(`removed ${res.kind}: ${path} (${res.count} file${res.count > 1 ? 's' : ''})`);
}

/**
 * store 本地快照持久化命令
 * @param {object} app 应用实例
 * @param {string[]} args [-a保存 / -c清空]
 * @returns {Promise<void>}
 */
async function cmdStore(app, args) {
  switch (args[0]) {
    // -a：保存当前全部文件到 IndexedDB
    case '-a': {
      const files = filesToArray(app.state);
      await saveSnapshot(files);
      return app.log(`stored: ${files.length} files`);
    }

    // -c：清空 IndexedDB 快照
    case '-c':
      await clearSnapshot();
      return app.log('storage cleared');

    default:
      throw new Error(`usage: ${usageOf('store')}`);
  }
}

/**
 * file 切换文件预览编辑模式
 * @param {object} app 应用实例
 * @param {string[]} args [-e编辑 / -r只读]
 */
function cmdFile(app, args) {
  switch (args[0]) {
    // edit：纯文本编辑模式
    case '-e':
      if (!app.state.selectedFile) throw new Error('no selected file');
      app.state.fileMode = 'edit';
      return app.log('file mode: edit');

    // read：只读渲染模式
    case '-r':
      app.state.fileMode = 'read';
      return app.log('file mode: read');

    default:
      throw new Error(`usage: ${usageOf('file')}`);
  }
}

/**
 * path 目录树展示模式切换
 * @param {object} app 应用实例
 * @param {string[]} args [-s精简 / -a全展开]
 */
function cmdPath(app, args) {
  switch (args[0]) {
    // simple：只展示一级子目录
    case '-s':
      app.state.pathMode = 'simple';
      return app.log('path mode: simple');

    // all：递归展示所有层级目录
    case '-a':
      app.state.pathMode = 'all';
      return app.log('path mode: all');

    default:
      throw new Error(`usage: ${usageOf('path')}`);
  }
}

/**
 * help 帮助信息命令
 * @param {object} app 应用实例
 * @param {string[]} args [可选：指定命令名]
 */
function cmdHelp(app, args = []) {
  const name = args[0];

  if (name) {
    app.log(commandHelpText(name));
    return;
  }

  app.log(allHelpText());
}

/* 命令注册表组装（逐条绑定） */

// 给 HELP 添加 run 字段
HELP.import.run = cmdImport;
HELP.export.run = cmdExport;
HELP.open.run   = cmdOpen;
HELP.rm.run     = cmdRm;
HELP.store.run  = cmdStore;
HELP.file.run   = cmdFile;
HELP.path.run   = cmdPath;

/**
 * 入口：解析并执行控制台输入命令
 * @param {object} app 应用全局实例（state状态、log日志、render渲染）
 * @param {string} line 用户原始输入命令字符串
 * @returns {Promise<void>}
 */
export async function runCommand(app, line) {
  const cmd = parseCommand(line);
  if (!cmd.name) return;

  app.log(`> ${line}`);

  try {
    if (cmd.name === 'help') {
      return cmdHelp(app, cmd.args);
    }

    const command = HELP[cmd.name];   // 现在 HELP 已经包含 run 函数

    if (!command) {
      app.log(`error: unknown command: ${cmd.name}`);
      app.log('type "help" to see available commands');
      return;
    }

    if (hasHelpFlag(cmd.args)) {
      return cmdHelp(app, [cmd.name]);
    }

    return await command.run(app, cmd.args);
  } catch (err) {
    app.log(`error: ${err.message || err}`);
  } finally {
    app.render();
  }
}
