/**
 * Wraps every article table in a labelled, horizontally scrollable box so wide
 * tables never squeeze or overflow the page on phones. The table itself is unchanged.
 */
const COPY = {
  en: { label: 'Table', hint: 'Swipe sideways to see the full table' },
  es: { label: 'Tabla', hint: 'Deslice hacia los lados para ver toda la tabla' },
};

function box(type, hProperties, children) {
  return { type, data: { hName: 'div', hProperties }, children };
}

export default function remarkTableScroll() {
  return (tree, file) => {
    const copy = /[\\/]es[\\/]/.test(file.path ?? '') ? COPY.es : COPY.en;
    let n = 0;
    const walk = (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type !== 'table') {
          walk(child);
          return child;
        }
        n += 1;
        const scroll = box('tableScroll', { className: ['table-scroll'], role: 'region', 'aria-label': `${copy.label} ${n}` }, [child]);
        return box('tableBox', { className: ['table-box'], 'data-hint': copy.hint }, [scroll]);
      });
    };
    walk(tree);
  };
}
