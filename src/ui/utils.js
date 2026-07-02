const ESCAPE_CHARS = { 
  '&': '&amp;', '<': '&lt;', 
  '>': '&gt;', '"': '&quot;' 
};
// HTML转义工具
export const escapeHTML = str => str.replace(/[&<>"]/g, char => ESCAPE_CHARS[char]);
