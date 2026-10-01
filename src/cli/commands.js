import { parseCommand } from './parser.js';
import { chooseFiles, readImportFiles } from '../io/input.js';
import { importReplaceAll, importAppend, openFile, removePath, filesToArray } from '../core/files.js';
import { collectAll, collectTarget, downloadItems } from '../core/export.js';
import { saveSnapshot, clearSnapshot } from '../core/storage.js';

/**
 * 执行用户输入的命令
 * @param {Object} app - 应用实例，包含状态和UI方法
 * @param {string} line - 用户输入的命令行
 */
export async function runCommand(app, line) {
  const cmd = parseCommand(line);
  if (!cmd.name) return;
  app.log(`> ${line}`);

  try {
    switch (cmd.name) {
      case 'import': return await cmdImport(app, cmd.args);
      case 'export': return await cmdExport(app, cmd.args);
      case 'open': return cmdOpen(app, cmd.args);
      case 'rm': return cmdRm(app, cmd.args);
      case 'store': return await cmdStore(app, cmd.args);
      case 'file': return cmdFile(app, cmd.args);
      case 'path': return cmdPath(app, cmd.args);
      case 'help': return cmdHelp(app);
      default: app.log(`error: unknown command: ${cmd.name}`);
    }
  } catch (err) {
    app.log(`error: ${err.message || err}`);
  } finally {
    app.render();
  }
}

/**
 * import命令：导入文件/ZIP
 * 支持 -a/--append (追加) 和 -o/--overwrite (覆盖) 模式
 */
async function cmdImport(app, args) {
  const append = args.includes('-a') || args.includes('--append');
  const overwrite = args.includes('-o') || args.includes('--overwrite');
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
 * export命令：导出文件
 * 支持 -a (all) 和 -f (指定路径 file) 参数
 */
async function cmdExport(app, args) {
  if (args[0] === '-a') {
    const items = collectAll(app.state);
    if (!items.length) throw new Error('no file to export');
    await downloadItems(items, 'zibook.zip', true);
    return app.log(`exported zip: ${items.length} files`);
  }
  if (args[0] === '-f') {
    const target = args.slice(1).join(' ');
    if (!target) throw new Error('missing path');
    const { type, items } = collectTarget(app.state, target);
    await downloadItems(items, type === 'dir' ? `${target.replace(/\/$/, '').split('/').pop() || 'folder'}.zip` : null, type === 'dir');
    return app.log(`exported ${type}: ${target}`);
  }
  throw new Error('usage: export -a | export -f <path>');
}

function cmdOpen(app, args) {
  const path = args.join(' ');
  if (!path) throw new Error('missing file path');
  openFile(app.state, path);
  app.log(`opened: ${app.state.selectedFile}`);
}

/**
 * rm命令：删除文件或文件夹
 */
function cmdRm(app, args) {
  const path = args.join(' ');
  if (!path) throw new Error('missing path');
  const res = removePath(app.state, path);
  app.log(`removed ${res.kind}: ${path} (${res.count} file${res.count > 1 ? 's' : ''})`);
}

/**
 * store命令：持久化操作
 * -a: 保存当前工作区到IndexedDB
 * -c: 清除IndexedDB中的保存
 */
async function cmdStore(app, args) {
  if (args[0] === '-a') {
    const files = filesToArray(app.state);
    await saveSnapshot(files);
    return app.log(`stored: ${files.length} files`);
  }
  if (args[0] === '-c') {
    await clearSnapshot();
    return app.log('storage cleared');
  }
  throw new Error('usage: store -a | store -c');
}

/**
 * file命令：控制文件查看模式
 * -e: 切换到 edit 模式
 * -r: 切换到 read only 模式
 */
function cmdFile(app, args) {
  if (args[0] === '-e') {
    if (!app.state.selectedFile) throw new Error('no selected file');
    app.state.fileMode = 'edit';
    return app.log(`file mode: edit`);
  }
  if (args[0] === '-r') {
    app.state.fileMode = 'read';
    return app.log(`file mode: read`);
  }
  throw new Error('usage: file -e | file -r');
}

/**
 * path命令：控制目录树展示模式
 * -s: simple模式，只显示直接子节点
 * -a: all模式，递归显示所有节点
 */
function cmdPath(app, args) {
  if (args[0] === '-s') {
    app.state.pathMode = 'simple';
    return app.log('path mode: simple');
  }
  if (args[0] === '-a') {
    app.state.pathMode = 'all';
    return app.log('path mode: all');
  }
  throw new Error('usage: path -s | path -a');
}

function cmdHelp(app) {
  app.log(`commands:\nimport [-a|--append|-o|--overwrite]\nexport -a\nexport -f <path>\nopen <file_path>\nrm <file_or_folder_path>\nstore -a | store -c\nfile -e | file -r\npath -s | path -a`);
}
