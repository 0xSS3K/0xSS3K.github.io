import GithubSlugger from 'github-slugger';
import { flattenFiles, type CertTreeNode } from './cert-tree';
import type { Cert } from './certs';

// Build-time search index for one cert, served as /certs/<cert>/search.json and
// loaded lazily by CertSearch.astro the first time the search box is opened.
//
// Each note is split into sections at its headings, so a hit can link straight
// to the heading it sits under. Shape (kept terse, it ships to the browser):
//   { n: [ { t: title, p: "Folder / Sub", u: "cpts/…", s: [[heading, id, text], …] } ] }
// The first section of a note has an empty heading (the text before any heading).

export type SearchSection = [heading: string, id: string, text: string];
export interface SearchNote { t: string; p: string; u: string; s: SearchSection[] }

/** Markdown → readable plain text. Approximate: it only has to be searchable. */
function plain(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/^\s*(```|~~~).*$/gm, ' ')                            // fence lines (keep the code)
    .replace(/!\[\[[^\]\n]*\]\]/g, ' ')                             // ![[embeds]]
    .replace(/\[\[([^\]|\n]+)\|([^\]\n]+)\]\]/g, '$2')              // [[note|alias]]
    .replace(/\[\[([^\]\n]+)\]\]/g, (_, t: string) => t.replace(/#/g, ' '))
    .replace(/!\[[^\]\n]*\]\([^)\n]*\)/g, ' ')                       // ![img](url)
    .replace(/\[([^\]\n]*)\]\([^)\n]*\)/g, '$1')                     // [text](url)
    .replace(/<\/?[a-zA-Z][^>\n]*>/g, ' ')                           // html tags
    .replace(/^\s*>\s?\[![\w-]+\][+-]?/gm, ' ')                     // > [!note]
    .replace(/^\s*>+\s?/gm, '')                                      // blockquote marks
    .replace(/^\s*\|?[\s:|-]+\|[\s:|-]*$/gm, ' ')                   // table separators
    .replace(/\|/g, ' ')
    .replace(/(\*\*|__|==|~~)/g, '')
    .replace(/`+/g, '')
    .replace(/^\s*([-*+]|\d+\.)\s+(\[[ xX]\]\s+)?/gm, '')            // list bullets / tasks
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/** Heading text as rendered (markup removed), used for display and its id. */
function headingText(raw: string): string {
  return plain(raw).replace(/\n/g, ' ').trim();
}

function sections(body: string): SearchSection[] {
  const slugger = new GithubSlugger(); // mirrors Astro's own heading ids
  const out: SearchSection[] = [];
  let heading = '';
  let id = '';
  let buf: string[] = [];
  let fence: string | null = null;

  const flush = () => {
    const text = plain(buf.join('\n'));
    if (text || heading) out.push([heading, id, text]);
    buf = [];
  };

  for (const line of body.split('\n')) {
    const f = line.match(/^\s*(```|~~~)/);
    if (f) fence = fence === null ? f[1] : fence === f[1] ? null : fence;
    const h = fence === null && !f ? line.match(/^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/) : null;
    if (h) {
      flush();
      heading = headingText(h[1]);
      id = slugger.slug(heading);
    } else {
      buf.push(line);
    }
  }
  flush();
  return out;
}

/** Folder names from the cert root down to (not including) the note. */
function trail(nodes: CertTreeNode[], slug: string, acc: string[] = []): string[] {
  for (const n of nodes) {
    if (n.type !== 'folder' || !n.children) continue;
    if (slug.startsWith(n.slug + '/')) return trail(n.children, slug, [...acc, n.name]);
  }
  return acc;
}

export function buildSearchIndex(cert: Cert): { n: SearchNote[] } {
  return {
    n: flattenFiles(cert.tree).map((node) => ({
      t: node.name,
      p: trail(cert.tree, node.slug).join(' / '),
      u: node.slug,
      s: sections(node.entry?.body ?? ''),
    })),
  };
}
