/**
 * Turns inline citation markers like [S1] in article text into links to the
 * matching entry in the "Official Sources & Verification Log" (#source-s1).
 * The marker text stays exactly "[S1]" so validators can still read it.
 */
const CITE = /\[(S\d+)\]/g;

function transform(node, label) {
  if (!node.children) return;
  const out = [];
  for (const child of node.children) {
    if (child.type === 'text' && CITE.test(child.value)) {
      CITE.lastIndex = 0;
      let last = 0;
      let m;
      while ((m = CITE.exec(child.value))) {
        if (m.index > last) out.push({ type: 'text', value: child.value.slice(last, m.index) });
        const id = m[1];
        out.push({
          type: 'link',
          url: `#source-${id.toLowerCase()}`,
          data: { hProperties: { className: ['cite'], 'aria-label': `[${id}] ${label} ${id.slice(1)}` } },
          children: [{ type: 'text', value: `[${id}]` }],
        });
        last = m.index + m[0].length;
      }
      if (last < child.value.length) out.push({ type: 'text', value: child.value.slice(last) });
    } else {
      if (child.type !== 'link' && child.type !== 'code' && child.type !== 'inlineCode') transform(child, label);
      out.push(child);
    }
  }
  node.children = out;
}

export default function remarkCitations() {
  return (tree, file) => {
    const spanish = /[\\/]es[\\/]/.test(file.path ?? '');
    transform(tree, spanish ? 'Fuente' : 'Source');
  };
}
