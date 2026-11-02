import { slug as slugify } from 'github-slugger';
import { MALLAS, type Course, type Malla } from '../data/mallas';
import { flattenFiles, type CertTreeNode } from './cert-tree';
import type { Cert } from './certs';

export interface CourseView {
  course: Course;
  /** Page slug, e.g. "redes/conectividad-de-redes". */
  slug: string;
  /** The notes folder for this course, if one exists. */
  folder?: CertTreeNode;
  notes: CertTreeNode[];
}

export function mallaFor(certSlug: string): Malla | undefined {
  return MALLAS[certSlug];
}

function courseSlug(certSlug: string, course: Course): string {
  return `${certSlug}/${slugify(course.name)}`;
}

/** Rewrite a folder's slug and every descendant's to live under `slug`. */
function reslug(node: CertTreeNode, slug: string): void {
  node.slug = slug;
  node.segment = slug.split('/').pop()!;
  for (const child of node.children ?? []) reslug(child, `${slug}/${child.segment}`);
}

/**
 * Course folders are named after the course code on disk ("AAY1103 …") so they
 * are easy to match, but the code is noise on the site. Rename each matching
 * top-level folder to the course name, move its URL to the name's slug and
 * order folders by semester. Mutates the tree in place.
 */
export function relabelCourseFolders(certSlug: string, tree: CertTreeNode[]): void {
  const malla = mallaFor(certSlug);
  if (!malla) return;

  for (const node of tree) {
    if (node.type !== 'folder') continue;
    const course = malla.courses.find((c) => new RegExp(`^${c.code}\\b`, 'i').test(node.name));
    if (!course) continue;
    node.name = course.name;
    node.order = course.semester;
    reslug(node, courseSlug(certSlug, course));
  }

  // Loose notes at the section root (e.g. "Sobre estas notas") go first,
  // then course folders by semester.
  tree.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'file' ? -1 : 1;
    if (a.order !== b.order) return a.order - b.order;
    return a.name.localeCompare(b.name, 'es');
  });
}

export function courseViews(cert: Cert): CourseView[] {
  const malla = mallaFor(cert.slug);
  if (!malla) return [];
  return malla.courses.map((course) => {
    const slug = courseSlug(cert.slug, course);
    const folder = cert.tree.find((n) => n.type === 'folder' && n.slug === slug);
    return {
      course,
      slug,
      folder,
      notes: folder ? flattenFiles(folder.children ?? []) : [],
    };
  });
}

/** Courses grouped by semester, in order. */
export function bySemester(views: CourseView[]): [number, CourseView[]][] {
  const map = new Map<number, CourseView[]>();
  for (const v of views) map.set(v.course.semester, [...(map.get(v.course.semester) ?? []), v]);
  return [...map].sort((a, b) => a[0] - b[0]);
}

/** Top-level notes and folders that are not a course (e.g. "Sobre estas notas"). */
export function otherSections(cert: Cert): CertTreeNode[] {
  const used = new Set(courseViews(cert).map((v) => v.folder?.slug).filter(Boolean));
  return cert.tree.filter((n) => !used.has(n.slug));
}
