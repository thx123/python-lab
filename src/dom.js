export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const escapeHtml = text =>
  String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);

export const count = (number, noun) => `${number} ${noun}${number === 1 ? "" : "s"}`;

// Text from the content: `code` between backticks, and a blank line between paragraphs.
export const inline = text =>
  escapeHtml(text).replace(/`([^`]*)`/g, (_, code) => `<code>${code}</code>`);
export const paragraphs = text =>
  text
    .split("\n\n")
    .map(paragraph => `<p>${inline(paragraph)}</p>`)
    .join("");
export const plain = text => text.replaceAll("`", "");

// Tells screen readers what changed.
export function announce(text) {
  $("#live").textContent = text;
}

const keywords =
  "and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|None|True|False";
const quoted = `"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'`;
const string = `[rbfRBF]{0,2}(?:'''[\\s\\S]*?'''|"""[\\s\\S]*?"""|${quoted})`;
// `match` and `case` are also ordinary names, so they count only at the start of a block: first on
// a line that ends with a colon, or with a colon and a comment. Strings can contain both marks.
const blockStart = `(?<=^ *)(?:match|case)(?= (?:${quoted}|[^#"'\\n])*:(?: *#.*| *)$)`;
const token = new RegExp(`(#.*)|(${string})|${blockStart}|\\b(?:${keywords})\\b`, "gm");

// Marks comments with <i>, strings with <strong> and keywords with <em>.
export function highlight(code) {
  let html = "";
  let end = 0;
  for (const match of code.matchAll(token)) {
    const [text, isComment, isString] = match;
    const tag = isComment ? "i" : isString ? "strong" : "em";
    html += `${escapeHtml(code.slice(end, match.index))}<${tag}>${escapeHtml(text)}</${tag}>`;
    end = match.index + text.length;
  }
  return html + escapeHtml(code.slice(end));
}
