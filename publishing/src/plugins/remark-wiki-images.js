import { visit } from 'unist-util-visit';

const WIKI_IMAGE_RE = /!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g;

/** Obsidian wiki-link images → /images/blog/ markdown images. */
export function remarkWikiImages() {
  return (tree) => {
    visit(tree, 'text', (node, index, parent) => {
      if (!parent || index === undefined || !WIKI_IMAGE_RE.test(node.value)) {
        return;
      }

      WIKI_IMAGE_RE.lastIndex = 0;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = WIKI_IMAGE_RE.exec(node.value)) !== null) {
        if (match.index > lastIndex) {
          parts.push({ type: 'text', value: node.value.slice(lastIndex, match.index) });
        }

        const filename = match[1].trim();
        const alt = (match[2] || filename).trim();
        const encoded = filename.split('/').map(encodeURIComponent).join('/');
        parts.push({
          type: 'image',
          url: `/images/blog/${encoded}`,
          alt,
          title: null,
        });

        lastIndex = match.index + match[0].length;
      }

      if (lastIndex < node.value.length) {
        parts.push({ type: 'text', value: node.value.slice(lastIndex) });
      }

      parent.children.splice(index, 1, ...parts);
    });
  };
}
