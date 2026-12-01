/** Docusaurus admonitions (`:::warning Title … :::`) → blockquotes for plain markdown. */
export function admonitionsToQuotes(markdown: string) {
  const out: string[] = [];
  let inside = false;
  for (const line of markdown.split('\n')) {
    const open = line.match(/^:::(\w+)\s*(.*)$/);
    if (!inside && open) {
      inside = true;
      out.push(
        `> **${open[2] || open[1][0].toUpperCase() + open[1].slice(1)}**`,
        '>',
      );
    } else if (inside && line.trim() === ':::') {
      inside = false;
      out.push('');
    } else {
      out.push(inside ? `> ${line}` : line);
    }
  }
  return out.join('\n');
}
