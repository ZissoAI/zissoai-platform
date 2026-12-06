import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  announcementSchema,
  authorSchema,
  IMPLEMENTATION_FIELD_IDS,
  taxonomyItemSchema,
  TECHNICAL_TOPIC_IDS,
  type AnnouncementEntry,
  type AuthorEntry,
  type TaxonomyItem,
} from '@zissoai/content-schema';
import {
  isHandbookDocStale,
  isPublishableArticle,
  isPublishableHandbookDoc,
  isPublishableProject,
} from '@zissoai/shared-utils';
import {
  collectFilesRecursive,
  parseArticleFile,
  parseHandbookDocFile,
  parseProjectFile,
  resolveOverlayDir,
  type ScannedArticle,
  type ScannedHandbookDoc,
  type ScannedProject,
} from './generate-content-manifest';

const JSON_EXTS = new Set(['.json']);
const MARKDOWN_EXTS = new Set(['.md', '.mdx']);
const PROJECT_EXTS = new Set(['.json', '.md', '.mdx']);

function formatZodError(err: unknown): string {
  if (err instanceof Error) {
    return err.message;
  }
  return String(err);
}

function loadJsonCollection<T>(
  dirPath: string,
  schema: { parse: (input: unknown) => T },
  label: string,
  errors: string[],
): Array<{ filePath: string; data: T }> {
  const files = collectFilesRecursive(dirPath, JSON_EXTS);
  const items: Array<{ filePath: string; data: T }> = [];

  for (const filePath of files) {
    try {
      const raw: unknown = JSON.parse(readFileSync(filePath, 'utf-8'));
      items.push({ filePath, data: schema.parse(raw) });
    } catch (err) {
      errors.push(`[${label}] Schema/JSON error in ${filePath}: ${formatZodError(err)}`);
    }
  }

  return items;
}

function runValidation(): void {
  const root = resolve(import.meta.dirname, '..');
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!existsSync(resolve(root, 'apps/media/src/content.config.ts'))) {
    errors.push('Missing apps/media/src/content.config.ts');
  }
  if (!existsSync(resolve(root, 'apps/handbook/src/content.config.ts'))) {
    errors.push('Missing apps/handbook/src/content.config.ts');
  }

  let overlayDir: string | null = null;
  try {
    overlayDir = resolveOverlayDir(root);
  } catch (err) {
    errors.push(formatZodError(err));
  }

  // 1. Validate taxonomy, author, announcement registries
  const topics = loadJsonCollection<TaxonomyItem>(
    resolve(root, 'apps/media/src/content/topics'),
    taxonomyItemSchema,
    'topics',
    errors,
  );
  const fields = loadJsonCollection<TaxonomyItem>(
    resolve(root, 'apps/media/src/content/fields'),
    taxonomyItemSchema,
    'fields',
    errors,
  );
  const authors = loadJsonCollection<AuthorEntry>(
    resolve(root, 'apps/media/src/content/authors'),
    authorSchema,
    'authors',
    errors,
  );
  const announcements = loadJsonCollection<AnnouncementEntry>(
    resolve(root, 'apps/media/src/content/announcements'),
    announcementSchema,
    'announcements',
    errors,
  );

  const topicIds = new Set<string>();
  const topicSlugs = new Set<string>();
  for (const item of topics) {
    if (topicIds.has(item.data.id)) {
      errors.push(`[topics] Duplicate topic id "${item.data.id}" in ${item.filePath}`);
    }
    if (topicSlugs.has(item.data.slug)) {
      errors.push(`[topics] Duplicate topic slug "${item.data.slug}" in ${item.filePath}`);
    }
    topicIds.add(item.data.id);
    topicSlugs.add(item.data.slug);
  }

  for (const expectedTopic of TECHNICAL_TOPIC_IDS) {
    if (!topicIds.has(expectedTopic)) {
      errors.push(
        `[topics] Missing required technical topic "${expectedTopic}" from MASTER_SPEC 5.2`,
      );
    }
  }

  const fieldIds = new Set<string>();
  const fieldSlugs = new Set<string>();
  for (const item of fields) {
    if (fieldIds.has(item.data.id)) {
      errors.push(`[fields] Duplicate field id "${item.data.id}" in ${item.filePath}`);
    }
    if (fieldSlugs.has(item.data.slug)) {
      errors.push(`[fields] Duplicate field slug "${item.data.slug}" in ${item.filePath}`);
    }
    fieldIds.add(item.data.id);
    fieldSlugs.add(item.data.slug);
  }

  for (const expectedField of IMPLEMENTATION_FIELD_IDS) {
    if (!fieldIds.has(expectedField)) {
      errors.push(
        `[fields] Missing required implementation field "${expectedField}" from MASTER_SPEC 5.3`,
      );
    }
  }

  const authorIds = new Set<string>();
  const authorSlugs = new Set<string>();
  for (const item of authors) {
    if (authorIds.has(item.data.id)) {
      errors.push(`[authors] Duplicate author id "${item.data.id}" in ${item.filePath}`);
    }
    if (authorSlugs.has(item.data.slug)) {
      errors.push(`[authors] Duplicate author slug "${item.data.slug}" in ${item.filePath}`);
    }
    authorIds.add(item.data.id);
    authorSlugs.add(item.data.slug);
  }

  // 2. Scan & schema-validate Projects, Articles, Handbook Docs per file
  const projects: ScannedProject[] = [];
  const articles: ScannedArticle[] = [];
  const handbookDocs: ScannedHandbookDoc[] = [];

  const projectDirs: Array<{ dir: string; source: 'base' | 'overlay' }> = [
    { dir: resolve(root, 'apps/media/src/content/projects'), source: 'base' },
  ];
  const articleDirs: Array<{ dir: string; source: 'base' | 'overlay' }> = [
    { dir: resolve(root, 'apps/media/src/content/articles'), source: 'base' },
  ];
  const handbookDirs: Array<{ dir: string; source: 'base' | 'overlay' }> = [
    { dir: resolve(root, 'apps/handbook/src/content/docs'), source: 'base' },
  ];

  if (overlayDir) {
    projectDirs.push({ dir: resolve(overlayDir, 'projects'), source: 'overlay' });
    articleDirs.push({ dir: resolve(overlayDir, 'articles'), source: 'overlay' });
    handbookDirs.push({ dir: resolve(overlayDir, 'handbook'), source: 'overlay' });
  }

  for (const { dir, source } of projectDirs) {
    for (const filePath of collectFilesRecursive(dir, PROJECT_EXTS)) {
      try {
        projects.push(parseProjectFile(filePath, source));
      } catch (err) {
        errors.push(`[projects:${source}] ${filePath}: ${formatZodError(err)}`);
      }
    }
  }

  for (const { dir, source } of articleDirs) {
    for (const filePath of collectFilesRecursive(dir, MARKDOWN_EXTS)) {
      try {
        articles.push(parseArticleFile(filePath, source));
      } catch (err) {
        errors.push(`[articles:${source}] ${filePath}: ${formatZodError(err)}`);
      }
    }
  }

  for (const { dir, source } of handbookDirs) {
    for (const filePath of collectFilesRecursive(dir, MARKDOWN_EXTS)) {
      try {
        handbookDocs.push(parseHandbookDocFile(filePath, dir, source));
      } catch (err) {
        errors.push(`[handbook:${source}] ${filePath}: ${formatZodError(err)}`);
      }
    }
  }

  // 3. Build effective ID maps (in overlay mode, overlay intentionally overrides matching IDs)
  const seenBaseProjectIds = new Set<string>();
  const seenBaseProjectSlugs = new Set<string>();
  const effectiveProjects = new Map<string, ScannedProject>();

  for (const p of projects) {
    if (p.source === 'base') {
      if (seenBaseProjectIds.has(p.data.id)) {
        errors.push(`[projects] Duplicate project id "${p.data.id}" in ${p.filePath}`);
      }
      if (seenBaseProjectSlugs.has(p.data.slug)) {
        errors.push(`[projects] Duplicate project slug "${p.data.slug}" in ${p.filePath}`);
      }
      seenBaseProjectIds.add(p.data.id);
      seenBaseProjectSlugs.add(p.data.slug);
    }
    effectiveProjects.set(p.data.id, p);
  }

  const seenBaseArticleIds = new Set<string>();
  const seenBaseArticleSlugs = new Set<string>();
  const effectiveArticles = new Map<string, ScannedArticle>();

  for (const a of articles) {
    if (a.source === 'base') {
      if (seenBaseArticleIds.has(a.data.id)) {
        errors.push(`[articles] Duplicate article id "${a.data.id}" in ${a.filePath}`);
      }
      const langSlugKey = `${a.data.language}:${a.data.slug}`;
      if (seenBaseArticleSlugs.has(langSlugKey)) {
        errors.push(
          `[articles] Duplicate article slug "${a.data.slug}" (${a.data.language}) in ${a.filePath}`,
        );
      }
      seenBaseArticleIds.add(a.data.id);
      seenBaseArticleSlugs.add(langSlugKey);
    }
    effectiveArticles.set(a.data.id, a);
  }

  const seenBaseDocIds = new Set<string>();
  const effectiveDocs = new Map<string, ScannedHandbookDoc>();

  for (const d of handbookDocs) {
    if (d.source === 'base') {
      if (seenBaseDocIds.has(d.id)) {
        errors.push(`[handbook] Duplicate handbook doc id "${d.id}" in ${d.filePath}`);
      }
      seenBaseDocIds.add(d.id);
    }
    effectiveDocs.set(d.id, d);
  }

  // 4. Registry referential integrity & publication boundary checks
  const pubArticleIds = new Set<string>();
  const pubDocIds = new Set<string>();
  const pubProjectIds = new Set<string>();

  for (const p of effectiveProjects.values()) {
    if (isPublishableProject(p.data)) {
      pubProjectIds.add(p.data.id);
    }
    for (const topicId of p.data.topics) {
      if (!topicIds.has(topicId)) {
        errors.push(
          `[projects] Project "${p.data.id}" references unknown topic "${topicId}" (${p.filePath})`,
        );
      }
    }
  }

  for (const a of effectiveArticles.values()) {
    if (a.data.status === 'published' && a.data.publishedAt === null) {
      errors.push(
        `[articles] Published article "${a.data.id}" MUST set a valid publishedAt date (${a.filePath})`,
      );
    }
    if (isPublishableArticle(a.data)) {
      pubArticleIds.add(a.data.id);
    }

    for (const topicId of a.data.topics) {
      if (!topicIds.has(topicId)) {
        errors.push(
          `[articles] Article "${a.data.id}" references unknown topic "${topicId}" (${a.filePath})`,
        );
      }
    }
    for (const fieldId of a.data.fields) {
      if (!fieldIds.has(fieldId)) {
        errors.push(
          `[articles] Article "${a.data.id}" references unknown field "${fieldId}" (${a.filePath})`,
        );
      }
    }
    for (const authorId of a.data.authors) {
      if (!authorIds.has(authorId)) {
        errors.push(
          `[articles] Article "${a.data.id}" references unknown author "${authorId}" (${a.filePath})`,
        );
      }
    }
    for (const projectId of a.data.projectIds) {
      if (!effectiveProjects.has(projectId)) {
        errors.push(
          `[articles] Article "${a.data.id}" references unknown project "${projectId}" (${a.filePath})`,
        );
      }
    }
  }

  // 5. Handbook frontmatter consistency (ADR-0006) & staleness check
  const staleDocs: ScannedHandbookDoc[] = [];

  for (const d of effectiveDocs.values()) {
    const statusAllowsPublish = isPublishableHandbookDoc({
      status: d.data.status,
      publicApproved: d.data.publicApproved,
      draft: false,
    });

    if (!statusAllowsPublish && !d.draft) {
      errors.push(
        `[handbook] Unpublishable doc "${d.id}" (status="${d.data.status}", publicApproved=${String(d.data.publicApproved)}) MUST set Starlight "draft: true" (${d.filePath})`,
      );
    }

    if (
      isPublishableHandbookDoc({
        status: d.data.status,
        publicApproved: d.data.publicApproved,
        draft: d.draft,
      })
    ) {
      pubDocIds.add(d.id);
    }

    if (
      isHandbookDocStale({
        reviewedAt: d.data.reviewedAt,
        reviewIntervalDays: d.data.reviewIntervalDays,
      })
    ) {
      staleDocs.push(d);
    }
  }

  // 6. Cross-reference checks (`handbookRefs`, `relatedArticles`, `relatedDocuments`, `relatedProjects`)
  for (const a of effectiveArticles.values()) {
    const isPub = isPublishableArticle(a.data);
    for (const ref of a.data.handbookRefs) {
      if (!effectiveDocs.has(ref)) {
        errors.push(
          `[cross-ref] Article "${a.data.id}" references non-existent handbook doc "${ref}" (${a.filePath})`,
        );
      } else if (isPub && !pubDocIds.has(ref)) {
        errors.push(
          `[cross-ref] Publishable article "${a.data.id}" references unpublished handbook doc "${ref}" (${a.filePath})`,
        );
      }
    }
    if (isPub) {
      for (const pid of a.data.projectIds) {
        if (!pubProjectIds.has(pid)) {
          errors.push(
            `[cross-ref] Publishable article "${a.data.id}" references unpublished project "${pid}" (${a.filePath})`,
          );
        }
      }
    }
  }

  for (const d of effectiveDocs.values()) {
    const isPub = pubDocIds.has(d.id);
    for (const aid of d.data.relatedArticles) {
      if (!effectiveArticles.has(aid)) {
        errors.push(
          `[cross-ref] Handbook doc "${d.id}" references non-existent article "${aid}" (${d.filePath})`,
        );
      } else if (isPub && !pubArticleIds.has(aid)) {
        errors.push(
          `[cross-ref] Publishable handbook doc "${d.id}" references unpublished article "${aid}" (${d.filePath})`,
        );
      }
    }
    for (const did of d.data.relatedDocuments) {
      if (!effectiveDocs.has(did)) {
        errors.push(
          `[cross-ref] Handbook doc "${d.id}" references non-existent handbook doc "${did}" (${d.filePath})`,
        );
      } else if (isPub && !pubDocIds.has(did)) {
        errors.push(
          `[cross-ref] Publishable handbook doc "${d.id}" references unpublished handbook doc "${did}" (${d.filePath})`,
        );
      }
    }
    for (const pid of d.data.relatedProjects) {
      if (!effectiveProjects.has(pid)) {
        errors.push(
          `[cross-ref] Handbook doc "${d.id}" references non-existent project "${pid}" (${d.filePath})`,
        );
      } else if (isPub && !pubProjectIds.has(pid)) {
        errors.push(
          `[cross-ref] Publishable handbook doc "${d.id}" references unpublished project "${pid}" (${d.filePath})`,
        );
      }
    }
  }

  for (const p of effectiveProjects.values()) {
    const isPub = isPublishableProject(p.data);
    for (const aid of p.data.relatedArticles) {
      if (!effectiveArticles.has(aid)) {
        errors.push(
          `[cross-ref] Project "${p.data.id}" references non-existent article "${aid}" (${p.filePath})`,
        );
      } else if (isPub && !pubArticleIds.has(aid)) {
        errors.push(
          `[cross-ref] Publishable project "${p.data.id}" references unpublished article "${aid}" (${p.filePath})`,
        );
      }
    }
    for (const ref of p.data.handbookRefs) {
      if (!effectiveDocs.has(ref)) {
        errors.push(
          `[cross-ref] Project "${p.data.id}" references non-existent handbook doc "${ref}" (${p.filePath})`,
        );
      } else if (isPub && !pubDocIds.has(ref)) {
        errors.push(
          `[cross-ref] Publishable project "${p.data.id}" references unpublished handbook doc "${ref}" (${p.filePath})`,
        );
      }
    }
  }

  // 7. Emit staleness warnings
  if (staleDocs.length > 0) {
    const list = staleDocs
      .map(
        (d) =>
          `${d.id} (reviewedAt=${d.data.reviewedAt ? d.data.reviewedAt.toISOString().slice(0, 10) : 'null'}, interval=${d.data.reviewIntervalDays}d)`,
      )
      .join(', ');
    warnings.push(
      `[staleness] ${staleDocs.length} stale handbook document(s) require human review: ${list}`,
    );
  }

  for (const w of warnings) {
    console.warn(`[validate:content] WARNING: ${w}`);
  }

  if (errors.length > 0) {
    for (const e of errors) {
      console.error(`[validate:content] ERROR: ${e}`);
    }
    console.error(`[validate:content] FAILED with ${errors.length} error(s).`);
    process.exit(1);
  }

  const overlayNote = overlayDir ? ` [TEST OVERLAY: ${overlayDir}]` : '';
  console.log(
    `[validate:content] OK${overlayNote} (topics=${topics.length}, fields=${fields.length}, authors=${authors.length}, projects=${effectiveProjects.size} [pub=${pubProjectIds.size}], articles=${effectiveArticles.size} [pub=${pubArticleIds.size}], handbookDocs=${effectiveDocs.size} [pub=${pubDocIds.size}], announcements=${announcements.length}, staleWarnings=${staleDocs.length})`,
  );
}

runValidation();
