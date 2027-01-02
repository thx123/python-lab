// Turns the texts in content/ into HTML.

export const escapeHtml = text =>
  String(text).replace(/[&<>"']/g, character => `&#${character.charCodeAt(0)};`);

// Text from the content: `code` between backticks, **bold**, [[phrase | detail]] tips, and a blank
// line between paragraphs. In a block, lines that start with "* " are a list, and "* a :: b" lines
// are pairs. Marks inside code are left alone. Bold must not touch a word on the outside, so that
// x**2 stays as it is.
const codeMark = "`[^`]*`";
const tipPart = bar => `((?:${codeMark}|(?!\\[\\[|\\]\\])[^\`${bar}])+)`;
const tipMark = `\\[\\[${tipPart("|")}\\|${tipPart("")}\\]\\]`;
const boldMark = `(?<![\\w*])\\*\\*(?=\\S)((?:${codeMark}|[^\`*])+?)(?<=\\S)\\*\\*(?![\\w*])`;
const marks = new RegExp(`(${codeMark})|${boldMark}|${tipMark}`, "g");
const separator = new RegExp(`${marks.source}|( :: )`, "g");

let tipCount = 0;

export function inline(text) {
  let html = "";
  let end = 0;
  for (const match of text.matchAll(marks)) {
    const [found, code, bold, label, detail] = match;
    html += escapeHtml(text.slice(end, match.index));
    if (code) html += `<code>${escapeHtml(code.slice(1, -1))}</code>`;
    else if (bold) html += `<strong>${inline(bold)}</strong>`;
    else html += tip(label.trim(), detail.trim());
    end = match.index + found.length;
  }
  return html + escapeHtml(text.slice(end));
}

function tip(label, detail) {
  const id = `tip-${++tipCount}`;
  return `<span class="tip"><button type="button" class="tip-btn" aria-expanded="false" aria-describedby="${id}">${inline(label)}</button><span class="tip-box" id="${id}" role="tooltip" hidden>${inline(detail)}</span></span>`;
}

// A block is a list of pairs, a list of items, or a paragraph.
const readBlocks = text =>
  text.split("\n\n").map(block => {
    const lines = block.split("\n");
    if (!lines.every(line => line.startsWith("* "))) return { paragraph: block };
    const items = lines.map(line => line.slice(2));
    const pairs = items.map(splitPair);
    return pairs.every(Boolean) ? { pairs } : { items };
  });

function splitPair(item) {
  for (const match of item.matchAll(separator)) {
    const found = match.at(-1);
    if (found) return [item.slice(0, match.index), item.slice(match.index + found.length)];
  }
}

const list = (name, items) =>
  `<ul class="${name}">${items.map(item => `<li>${item}</li>`).join("")}</ul>`;
const pair = ([key, value]) =>
  `<span class="pair-key">${inline(key)}</span><span class="pair-val">${inline(value)}</span>`;

export const paragraphs = text =>
  readBlocks(text)
    .map(({ paragraph, items, pairs }) => {
      if (pairs) return list("pairs", pairs.map(pair));
      return items ? list("points", items.map(inline)) : `<p>${inline(paragraph)}</p>`;
    })
    .join("");

// The same text without its marks, for search and for screen reader announcements.
export const plain = text =>
  readBlocks(text)
    .map(({ paragraph, items, pairs }) =>
      (items ?? pairs?.map(pair => pair.join(": ")) ?? [paragraph]).map(unmark).join("\n"),
    )
    .join("\n\n");

const unmark = text =>
  text.replace(marks, (_, code, bold, label, detail) => {
    if (code) return code.slice(1, -1);
    return bold ? unmark(bold) : `${unmark(label.trim())} (${unmark(detail.trim())})`;
  });
