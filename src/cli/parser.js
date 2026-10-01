/**
 * 解析命令行
 * @param {string} line - 用户输入的原始命令行
 * @returns {Object} 解析结果，包含命令名和参数数组
 */
export function parseCommand(line = '') {
  const args = tokenize(line.trim());
  return { raw: line, name: args[0] || '', args: args.slice(1) };
}

/**
 * 分词函数，支持引号和转义字符
 * @param {string} line - 原始输入字符串
 * @returns {string[]} 分词后的数组
 */
function tokenize(line) {
  const args = [];
  let current = '';
  let inQuote = false;
  
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    
    // 引号检测：只有当不在引号内且（在开头或前面是空格）时，才进入引用模式
    if (!inQuote && c === '"') {
      const isStartQuote = (i === 0 || line[i - 1] === ' ');
      if (isStartQuote) {
        inQuote = true;
        continue;
      }
      // 否则作为普通字符添加
      current += c;
      continue;
    }
    
    // 闭合引号：必须在引号内且后面是空格或结尾
    if (inQuote && c === '"') {
      const isEndQuote = (i === line.length - 1 || line[i + 1] === ' ');
      if (isEndQuote) {
        inQuote = false;
        continue;
      }
      // 引号在中间（比如 "a"b），不闭合，作为普通字符
      current += c;
      continue;
    }
    
    // 转义处理（只在引号内生效，按你的逻辑处理）
    if (inQuote && c === '\\') {
      if (i + 1 < line.length) {
        current += line[i + 1];
        i++; // 跳过被转义的字符
      }
      continue;
    }
    
    // 空格分隔（不在引号内）
    if (c === ' ' && !inQuote) {
      if (current) {
        args.push(current);
        current = '';
      }
      continue;
    }
    
    current += c;
  }
  
  if (current) args.push(current);
  return args;
}
