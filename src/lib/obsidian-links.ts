import { readdirSync, statSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, relative, sep, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug as slugify } from 'github-slugger';
import { buildCertForest, flattenFiles } from './cert-tree';
import { relabelCourseFolders } from './malla';

// Build-time maps for the Obsidian remark plugin. Scanning the filesystem here
// (rather than the content collection) lets us build the title→slug map BEFORE
// content is loaded, so it can be handed to the remark plugin via astro.config.
// The slugs are produced by the SAME buildCertForest used for routing, so a
// resolved wikilink always points at a real /certs/<slug> page.

const CONTENT_DIR = fileURLToPath(new URL('../../contenido', import.meta.url));
const NOTES_DIR = join(CONTENT_DIR, 'Notas');
const POSTS_DIR = join(CONTENT_DIR, 'Posts');

// Images, PDFs and videos placed next to a note are published as attachments.
const ATTACHMENT_EXT = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.avif', '.bmp', '.ico', '.pdf',
  '.mp4', '.webm', '.vtt',
]);

export interface ObsidianMaps {
  /** lowercased note basename → "/certs/<slug>" or "/posts/<slug>" */
  links: Map<string, string>;
  /** lowercased attachment filename → absolute source path */
  attachments: Map<string, string>;
  /** URL prefix where copied attachments are served, e.g. "/certs-assets" */
  assetUrlBase: string;
  /** absolute output dir for copied attachments (under public/) */
  assetOutDir: string;
}

function walk(dir: string, out: string[] = []): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return out; // folder missing → empty maps, never throw
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function buildObsidianMaps(): ObsidianMaps {
  const files = walk(NOTES_DIR);

  const mdIds = files
    .filter((f) => f.toLowerCase().endsWith('.md'))
    .map((f) => relative(NOTES_DIR, f).split(sep).join('/').replace(/\.md$/i, ''));

  const forest = buildCertForest(mdIds.map((id) => ({ id, data: {}, body: '' })));

  const links = new Map<string, string>();
  for (const [certSlug, tree] of forest) {
    relabelCourseFolders(certSlug, tree);
    for (const node of flattenFiles(tree)) {
      const id = node.entry?.id ?? '';
      const base = id.split('/').pop()?.toLowerCase();
      if (base && !links.has(base)) links.set(base, `/certs/${node.slug}`);
    }
  }

  // Posts can be wikilink targets too. Notes win a name clash.
  const postFiles = walk(POSTS_DIR);
  for (const f of postFiles.filter((p) => p.toLowerCase().endsWith('.md'))) {
    const base = basename(f).replace(/\.md$/i, '');
    if (!links.has(base.toLowerCase())) links.set(base.toLowerCase(), `/posts/${slugify(base)}`);
  }

  // Obsidian saves pasted images, PDFs and videos next to the note.
  const attachments = new Map<string, string>();
  for (const f of [...files, ...postFiles]) {
    if (ATTACHMENT_EXT.has(extname(f).toLowerCase())) {
      const key = basename(f).toLowerCase();
      if (!attachments.has(key)) attachments.set(key, f);
    }
  }

  const assetOutDir = fileURLToPath(
    new URL('../../public/certs-assets', import.meta.url),
  );

  return { links, attachments, assetUrlBase: '/certs-assets', assetOutDir };
}

/**
 * Copy every attachment into public/certs-assets so Astro publishes it.
 *
 * Runs once when astro.config loads, BEFORE the build copies public/. It must
 * not depend on rendering: Astro caches rendered markdown between builds
 * (node_modules/.astro, which a CI build cache may keep across deploys), so a plugin
 * that copied files while rendering skipped every unchanged post and the
 * deploy shipped without its PDFs and images.
 */
export function copyAttachments({ attachments, assetOutDir }: ObsidianMaps): void {
  rmSync(assetOutDir, { recursive: true, force: true });
  mkdirSync(assetOutDir, { recursive: true });
  for (const src of attachments.values()) {
    try {
      copyFileSync(src, join(assetOutDir, basename(src)));
    } catch {
      /* best-effort: a missing asset must not break the build */
    }
  }
}
