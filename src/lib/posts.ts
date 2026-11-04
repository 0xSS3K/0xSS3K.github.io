import { getCollection, type CollectionEntry } from 'astro:content';
import { slug as slugify } from 'github-slugger';

type Entry = CollectionEntry<'posts'>;
export type Post = Omit<Entry, 'data'> & { data: Entry['data'] & { title: string; date: Date } };

// A post's folder under contenido/Posts is its category, exposed as a tag so
// it needs no frontmatter: writing in Write-ups/ is enough.
const FOLDER_TAGS: Record<string, string> = {
  'write-ups': 'writeup',
  metodologias: 'metodologia',
  articulos: 'articulo',
};

function folderTag(filePath = ''): string | undefined {
  const parts = filePath.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().split(/[\\/]/);
  return FOLDER_TAGS[parts[parts.indexOf('posts') + 1]];
}

function fileTitle(filePath = ''): string {
  return filePath.split(/[\\/]/).pop()!.replace(/\.md$/i, '');
}

const warned = new Set<string>();

/** Published posts, newest first. Drafts are visible in dev only. */
export async function getPosts(): Promise<Post[]> {
  const isDev = import.meta.env.DEV;
  const entries = await getCollection('posts', ({ data }) => (isDev ? true : !data.draft));

  const posts: Post[] = [];
  for (const entry of entries) {
    const { date } = entry.data;
    if (!date) {
      if (!warned.has(entry.id)) console.warn(`[posts] sin fecha válida, no se publica: ${entry.filePath}`);
      warned.add(entry.id);
      continue;
    }
    const tags = [...entry.data.tags];
    const tag = folderTag(entry.filePath);
    if (tag && !tags.some((t) => t.toLowerCase() === tag)) tags.push(tag);
    const title = entry.data.title || fileTitle(entry.filePath);
    posts.push({ ...entry, data: { ...entry.data, title, date, tags } });
  }
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Rough reading time in minutes (~200 wpm, code counts too). */
export function readingTime(body = ''): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function tagSlug(tag: string): string {
  return slugify(tag);
}

/** Every tag with its post count, most used first. Case-insensitive merge. */
export function tagCounts(posts: Post[]): { tag: string; slug: string; count: number }[] {
  const map = new Map<string, { tag: string; slug: string; count: number }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const s = tagSlug(tag);
      const hit = map.get(s);
      if (hit) hit.count++;
      else map.set(s, { tag: tag.toLowerCase(), slug: s, count: 1 });
    }
  }
  return [...map.values()].sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'es'));
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

/** "26 jun 2026" */
export function formatDate(date: Date): string {
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}
