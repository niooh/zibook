export function protectMath(md) {
  const codeBlocks = [];

  // 用 HTML 注释占位保护围栏代码块和行内代码
  let protectedMd = md
    .replace(/```[\s\S]*?```/g, m => {
      codeBlocks.push(m);
      return `<!--__CODE${codeBlocks.length - 1}-->`;
    })
    .replace(/`(?:[^`\\]|\\.)*`/g, m => {
      codeBlocks.push(m);
      return `<!--__CODE${codeBlocks.length - 1}-->`;
    });

  const mathBlocks = [];
  const pushFormula = (formula, display) => {
    const idx = mathBlocks.length;
    const delimiter = display ? '$$' : '$';
    mathBlocks.push(`${delimiter}${formula}${delimiter}`);
    return `<span class="-math" data-id="${idx}"></span>`;
  };

  // 顺序替换数学公式
  protectedMd = protectedMd
    .replace(/\$\$([\s\S]*?)\$\$/g, (_, f) => pushFormula(f, true))
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, f) => pushFormula(f, true))
    .replace(/(?<!\$)\$((?:\\.|[^$\\])+)\$/g, (_, f) => pushFormula(f, false))
    .replace(/\\\(((?:\\.|[^\\])*?)\\\)/g, (_, f) => pushFormula(f, false));

  // 还原代码（HTML 注释形式）
  protectedMd = protectedMd.replace(
    /<!--__CODE(\d+)-->/g,
    (_, i) => codeBlocks[+i]
  );

  return { protectedMd, mathBlocks };
}