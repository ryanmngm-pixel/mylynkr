// shortcut: headings, **bold** and *italic* only, use a Markdown library if articles need lists, links or images.
export function articleBlocks(content, title) {
  return (content || "")
    .replace(/\r\n/g, "\n")
    .replace(/^(#{1,6} .+)$/gm, "\n$1\n")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const heading = block.match(/^#{1,6} (.+)$/);
      return { heading: Boolean(heading), text: heading ? heading[1] : block };
    })
    .filter((block, i) => !(i === 0 && block.heading && block.text === title));
}

export function inlineParts(text) {
  return text
    .split(/(\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*)/)
    .filter(Boolean)
    .map((part) => {
      if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
        return { tag: "strong", text: part.slice(2, -2) };
      }
      if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
        return { tag: "em", text: part.slice(1, -1) };
      }
      return { tag: "span", text: part };
    });
}
