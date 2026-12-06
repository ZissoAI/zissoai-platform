import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  contentManifestSchema,
  type ArticleFrontmatter,
  type ContentManifest,
  type HandbookExtension,
  type ManifestArticle,
  type ManifestHandbookDoc,
  type ProjectEntry,
} from '@zissoai/content-schema';
import { ensureTrailingSlashPath } from '@zissoai/site-config';

export { ensureTrailingSlashPath };

/**
 * Single source of truth for Media article publishability (ADR-0006).
 * Strictly excludes draft, review, and undated entries from production builds.
 */
export function isPublishableArticle(
  entry: Pick<ArticleFrontmatter, 'status' | 'publishedAt'>,
): boolean {
  return entry.status === 'published' && entry.publishedAt !== null;
}

/**
 * Single source of truth for Handbook document publishability (ADR-0006 / F-01).
 * `proposed` requires explicit `publicApproved === true` per MASTER_SPEC 11.3.
 */
export function isPublishableHandbookDoc(
  entry: Pick<HandbookExtension, 'status' | 'publicApproved'> & { draft?: boolean },
): boolean {
  if (entry.draft === true) return false;
  if (entry.status === 'draft') return false;
  if (entry.status === 'proposed') return entry.publicApproved === true;
  return entry.status === 'active' || entry.status === 'deprecated' || entry.status === 'archived';
}

export function isPublishableProject(entry: Pick<ProjectEntry, 'visibility'>): boolean {
  return entry.visibility === 'published';
}

/**
 * Calculates reading time in minutes supporting mixed Japanese + English prose.
 * Uses conservative rates: ~500 CJK chars/min and ~220 Latin words/min.
 */
export function calculateReadingTime(markdownBody: string): number {
  const plain = markdownBody
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~\-|]/g, ' ')
    .trim();

  const cjkChars = (plain.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]/g) ?? [])
    .length;
  const nonCjk = plain.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]/g, ' ');
  const latinWords = nonCjk.split(/\s+/).filter(Boolean).length;

  const minutes = cjkChars / 500 + latinWords / 220;
  return Math.max(1, Math.ceil(minutes));
}

export function formatJapaneseDate(date: Date | string | null | undefined): string {
  if (!date) return '未定';
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return '未定';
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

export function formatIsoDate(date: Date | string | null | undefined): string | null {
  if (!date) return null;
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function isHandbookDocStale(
  entry: Pick<HandbookExtension, 'reviewedAt' | 'reviewIntervalDays'>,
  now: Date = new Date(),
): boolean {
  if (!entry.reviewedAt) return true;
  const reviewedMs = entry.reviewedAt.getTime();
  const intervalMs = entry.reviewIntervalDays * 24 * 60 * 60 * 1000;
  return now.getTime() - reviewedMs > intervalMs;
}

export const EMPTY_CONTENT_MANIFEST: ContentManifest = {
  schemaVersion: '1.0.0',
  generatedAt: '1970-01-01T00:00:00.000Z',
  articles: [],
  handbookDocs: [],
  projects: [],
};

/**
 * Reads `.cache/content-manifest.json` from the monorepo root (ADR-0004 / F-02).
 * Returns an empty-safe manifest if the cache has not been generated yet.
 */
export function readContentManifest(workspaceRoot?: string): ContentManifest {
  const candidates = [
    workspaceRoot ? resolve(workspaceRoot, '.cache/content-manifest.json') : null,
    resolve(process.cwd(), '.cache/content-manifest.json'),
    resolve(process.cwd(), '../../.cache/content-manifest.json'),
  ].filter((p): p is string => Boolean(p));

  for (const manifestPath of candidates) {
    if (existsSync(manifestPath)) {
      const raw: unknown = JSON.parse(readFileSync(manifestPath, 'utf-8'));
      return contentManifestSchema.parse(raw);
    }
  }
  return EMPTY_CONTENT_MANIFEST;
}

export function getRelatedHandbookDocs(
  manifest: ContentManifest,
  handbookRefs: readonly string[],
): ManifestHandbookDoc[] {
  const refSet = new Set(handbookRefs);
  return manifest.handbookDocs.filter((doc) => refSet.has(doc.id));
}

export function getRelatedArticlesForDoc(
  manifest: ContentManifest,
  docId: string,
): ManifestArticle[] {
  const doc = manifest.handbookDocs.find((item) => item.id === docId);
  const explicitIds = new Set(doc?.relatedArticles ?? []);
  return manifest.articles.filter(
    (article) => explicitIds.has(article.id) || article.handbookRefs.includes(docId),
  );
}
