// The authored template has mutually exclusive Angular defer branches.
// For document-order tests, resolve the main branch, not its placeholder/error.
export function activeChildren(nodes) {
  return nodes.flatMap(node => {
    if (node.constructor.name === 'Block') {
      return node.name === 'defer' ? activeChildren(node.children ?? []) : [];
    }
    return node.constructor.name === 'Element' ? [node] : [];
  });
}
