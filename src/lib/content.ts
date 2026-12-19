import type { MarkdownInstance } from 'astro';
import { languages, type Lang } from '../config';

export interface Frontmatter {
  title: string;
  summary: string;
  order?: number;
  featured?: boolean;
  roles?: string[];
  skills?: string[];
  date?: string;
  navTitle?: string;
}
export type Doc = MarkdownInstance<Frontmatter> & { lang: Lang; slug: string; href: string };
const modules = import.meta.glob<MarkdownInstance<Frontmatter>>('../content/**/*.md', { eager: true });
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (lang: Lang, slug = '') => `${base}/${lang}/${slug ? slug + '/' : ''}`;
export const docs: Doc[] = Object.entries(modules).map(([path, mod]) => {
  const match = path.match(/\/content\/(ko|en)\/(.+)\.md$/);
  if (!match) throw new Error(`Unexpected content path: ${path}`);
  const lang = match[1] as Lang;
  const slug = match[2].replace(/\/index$/, '');
  return { ...mod, lang, slug, href: url(lang, slug) };
}).sort((a, b) => (a.frontmatter.order ?? 999) - (b.frontmatter.order ?? 999) || a.slug.localeCompare(b.slug));

export const findDoc = (lang: Lang, slug: string) => docs.find(d => d.lang === lang && d.slug === slug);
export const children = (lang: Lang, slug = '') => docs.filter(d => d.lang === lang && (slug ? d.slug.startsWith(slug + '/') && !d.slug.slice(slug.length + 1).includes('/') : !d.slug.includes('/')));
// Present portfolio cases as one list, regardless of their storage folders.
export const portfolioCases = (lang: Lang) => docs.filter(d => d.lang === lang && d.slug.startsWith('portfolio/') && children(lang, d.slug).length === 0);
export const isLang = (value: string): value is Lang => languages.includes(value as Lang);
