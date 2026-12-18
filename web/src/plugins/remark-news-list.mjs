// News checklists are for printing. Keep citations and existing list content intact.
export default function remarkNewsList() {
  return (tree, file) => {
    if (!/[\\/]updates[\\/]/.test(file.path ?? '')) return;
    function visit(node) {
      if (node.type === 'listItem' && node.checked === false && node.children[0]?.type === 'paragraph') {
        node.checked = null;
        node.children[0].children.unshift({ type: 'text', value: '☐ ' });
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
