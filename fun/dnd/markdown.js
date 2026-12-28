// Shows text written in Markdown. MARKDOWN.render("**Hello**") returns a part of the page.
//
//   # Title, ## Smaller title      **bold**, *italic*, ~~crossed out~~, `code`
//   - item  or  1. item            [a link](https://example.com)
//   > quote                        --- for a line across
//
// The text is only ever added as text, never as HTML, so nothing typed in can run code.
(function () {
  function make(tag, ...children) {
    const node = document.createElement(tag);
    node.append(...children);
    return node;
  }

  // ---------- Inside a line ----------

  // Each one is a pattern and what to make of it. The earliest match in a line wins.
  const INLINE = [
    [/\\([\\`*_~[\]()#>+.!-])/, ([, character]) => character],
    [/`([^`]+)`/, ([, text]) => make("code", text)],
    [/\[([^\]]+)\]\((https?:\/\/[^\s)]+|mailto:[^\s)]+)\)/, ([, text, address]) => {
      const link = make("a", ...inline(text));
      link.href = address;
      link.rel = "noopener";
      return link;
    }],
    [/\*\*(?=\S)(.+?)(?<=\S)\*\*(?!\*)/, ([, text]) => make("strong", ...inline(text))],
    [/(?<!\w)__(?=\S)(.+?)(?<=\S)__(?!\w)/, ([, text]) => make("strong", ...inline(text))],
    [/~~(?=\S)(.+?)(?<=\S)~~/, ([, text]) => make("s", ...inline(text))],
    [/\*(?=[^\s*])(.+?)(?<=[^\s*])\*(?!\*)/, ([, text]) => make("em", ...inline(text))],
    [/(?<!\w)_(?=[^\s_])(.+?)(?<=[^\s_])_(?!\w)/, ([, text]) => make("em", ...inline(text))],
  ];

  function inline(text) {
    const parts = [];
    while (text) {
      let first = null;
      for (const [pattern, build] of INLINE) {
        const match = text.match(pattern);
        if (match && (!first || match.index < first.match.index)) first = { match, build };
      }
      if (!first) break;
      parts.push(text.slice(0, first.match.index), first.build(first.match));
      text = text.slice(first.match.index + first.match[0].length);
    }
    return [...parts, text];
  }

  // ---------- Whole lines ----------

  const HEADING = /^(#{1,6})\s+(.*?)\s*#*$/;
  const LINE = /^ {0,3}([-*_])(\s*\1){2,}\s*$/;
  const QUOTE = /^ {0,3}>\s?/;
  const ITEM = /^( {0,3})([-*+]|\d{1,9}[.)])\s+/;
  const startsBlock = (line) => [HEADING, LINE, QUOTE, ITEM].some((pattern) => pattern.test(line));

  function blocks(lines) {
    const parts = [];
    let at = 0;
    while (at < lines.length) {
      const line = lines[at];
      const heading = line.match(HEADING);
      if (!line.trim()) {
        at++;
      } else if (heading) {
        // The page already uses h1 and h2, so "#" becomes an h3.
        parts.push(make("h" + Math.min(6, heading[1].length + 2), ...inline(heading[2])));
        at++;
      } else if (LINE.test(line)) {
        parts.push(make("hr"));
        at++;
      } else if (QUOTE.test(line)) {
        const quote = [];
        while (at < lines.length && QUOTE.test(lines[at])) quote.push(lines[at++].replace(QUOTE, ""));
        parts.push(make("blockquote", ...blocks(quote)));
      } else if (ITEM.test(line)) {
        at = list(lines, at, parts);
      } else {
        // A new line in the text is a new line on the page.
        const paragraph = make("p", ...inline(lines[at++].trim()));
        while (at < lines.length && lines[at].trim() && !startsBlock(lines[at])) {
          paragraph.append(make("br"), ...inline(lines[at++].trim()));
        }
        parts.push(paragraph);
      }
    }
    return parts;
  }

  // Reads a list from line "at" and returns the line after it. Lines that are moved
  // to the right belong to the item above, so lists can be inside each other.
  function list(lines, at, parts) {
    const numbered = (line) => /^\s*\d/.test(line);
    const kind = numbered(lines[at]);
    const node = make(kind ? "ol" : "ul");
    if (kind) node.start = parseInt(lines[at], 10);
    while (at < lines.length && ITEM.test(lines[at]) && !LINE.test(lines[at]) && numbered(lines[at]) === kind) {
      const item = make("li", ...inline(lines[at].replace(ITEM, "")));
      at++;
      const inside = [];
      while (at < lines.length && (/^(\t| {2,})\S/.test(lines[at]) || (!lines[at].trim() && /^(\t| {2,})\S/.test(lines[at + 1] || "")))) {
        inside.push(lines[at++]);
      }
      const written = inside.filter((line) => line.trim());
      const indent = Math.min(...written.map((line) => line.match(/^\s*/)[0].length));
      if (written.length) item.append(...blocks(inside.map((line) => line.slice(indent))));
      node.append(item);
      // A blank line between two items doesn't end the list.
      if (!lines[at]?.trim() && ITEM.test(lines[at + 1] || "")) at++;
    }
    parts.push(node);
    return at;
  }

  function render(text) {
    const node = make("div", ...blocks(text.replace(/\r\n?/g, "\n").split("\n")));
    node.className = "markdown";
    return node;
  }

  window.MARKDOWN = { render };
})();
