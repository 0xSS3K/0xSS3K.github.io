import { getCollection, type CollectionEntry } from 'astro:content';
import { slug as slugify } from 'github-slugger';

export type Post = CollectionEntry<'posts'>;

/** Published posts, newest first. Drafts are visible in dev only. */
export async function getPosts(): Promise<Post[]> {
  const isDev = import.meta.env.DEV;
  const posts = await getCollection('posts', ({ data }) => (isDev ? true : !data.draft));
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
