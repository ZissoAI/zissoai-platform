import type { AuthorEntry, ContentType, SupportedLanguage } from '@zissoai/content-schema';
import { ensureTrailingSlashPath } from '@zissoai/site-config';
import {
  getAuthorMap,
  getAuthors,
  getPublishableArticles,
  getPublishableProjects,
  type MediaArticle,
  type MediaProject,
} from '../../lib/content';
import {
  buildArticleJsonLd,
  buildAuthorJsonLd,
  buildBreadcrumbListJsonLd,
  buildOrganizationJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
  resolveAbsoluteMediaUrl,
  type AlternateLocaleLink,
  type JsonLdObject,
  type SeoAuthorInput,
  type SeoBreadcrumbItem,
} from '../../lib/seo';

interface BuildSeoIndex {
  readonly cacheKey: string;
  readonly articlesByHref: ReadonlyMap<string, MediaArticle>;
  readonly articlesByTranslationKey: ReadonlyMap<string, readonly MediaArticle[]>;
  readonly projectsByHref: ReadonlyMap<string, MediaProject>;
  readonly authorsByHref: ReadonlyMap<string, AuthorEntry>;
  readonly authorMap: ReadonlyMap<string, AuthorEntry>;
}

export interface AutoRouteSeoContext {
  readonly canonicalOverride?: string;
  readonly language?: SupportedLanguage;
  readonly publishedAt?: Date | null;
  readonly updatedAt?: Date | null;
  readonly ogImage?: string;
  readonly ogImageAlt?: string;
  readonly alternateLocales: readonly AlternateLocaleLink[];
  readonly jsonLdItems: readonly JsonLdObject[];
}

const HUB_BREADCRUMB_BY_TYPE: Partial<Record<ContentType, { label: string; href: string }>> = {
  insight: { label: 'Insights', href: '/insights/' },
  opinion: { label: 'Insights', href: '/insights/' },
  'case-study': { label: 'Implementation', href: '/implementation/' },
  tutorial: { label: 'Tutorials', href: '/tutorials/' },
  research: { label: 'Research', href: '/research/' },
  experiment: { label: 'Experiments', href: '/experiments/' },
  interview: { label: 'Interviews', href: '/interviews/' },
};

const SOFTWARE_ELIGIBLE_STATUSES = new Set(['prototype', 'alpha', 'beta', 'production']);

let cachedIndexPromise: Promise<BuildSeoIndex> | null = null;
let cachedIndexKey: string | null = null;

function getCurrentCacheKey(): string {
  return `${process.env.ZISSO_TEST_OVERLAY ?? ''}:${process.env.CONTENT_FIXTURE_OVERLAY_DIR ?? ''}`;
}

async function getBuildSeoIndex(): Promise<BuildSeoIndex> {
  const key = getCurrentCacheKey();
  if (cachedIndexPromise && cachedIndexKey === key) {
    return cachedIndexPromise;
  }

  cachedIndexKey = key;
  cachedIndexPromise = (async () => {
    const [articles, projects, authors, authorMap] = await Promise.all([
      getPublishableArticles(),
      getPublishableProjects(),
      getAuthors(),
      getAuthorMap(),
    ]);

    const articlesByHref = new Map<string, MediaArticle>();
    const articlesByTranslationKey = new Map<string, MediaArticle[]>();

    for (const article of articles) {
      articlesByHref.set(ensureTrailingSlashPath(article.href), article);
      const group = articlesByTranslationKey.get(article.data.translationKey) ?? [];
      group.push(article);
      articlesByTranslationKey.set(article.data.translationKey, group);
    }

    const projectsByHref = new Map<string, MediaProject>();
    for (const project of projects) {
      projectsByHref.set(ensureTrailingSlashPath(project.href), project);
    }

    const authorsByHref = new Map<string, AuthorEntry>();
    for (const author of authors) {
      authorsByHref.set(ensureTrailingSlashPath(`/authors/${author.slug}/`), author);
    }

    return {
      cacheKey: key,
      articlesByHref,
      articlesByTranslationKey,
      projectsByHref,
      authorsByHref,
      authorMap,
    };
  })();

  return cachedIndexPromise;
}

function resolveAuthorInputs(
  authorIds: readonly string[],
  authorMap: ReadonlyMap<string, AuthorEntry>,
): SeoAuthorInput[] {
  return authorIds.map((authorId) => {
    const found = authorMap.get(authorId);
    if (found) {
      return {
        name: found.name,
        slug: found.slug,
        role: found.role,
        bio: found.bio,
        isOrganization: found.isOrganization,
        links: found.links,
      };
    }
    return {
      name: authorId === 'zissoai-editorial' ? 'ZissoAI 編集部' : authorId,
      slug: authorId,
      isOrganization: authorId === 'zissoai-editorial',
    };
  });
}

/**
 * Automatically derives verified structured data and route metadata from built collections
 * so callers using the backwards-compatible `BaseLayout` / `ArticleLayout` props still emit
 * accurate Organization, WebSite, Article/TechArticle/BlogPosting, BreadcrumbList,
 * SoftwareApplication (for verified prototype+ software), and Person/Organization JSON-LD.
 */
export async function resolveAutoRouteSeo(
  canonicalPath: string,
  language: SupportedLanguage = 'ja',
): Promise<AutoRouteSeoContext> {
  const normalizedPath = ensureTrailingSlashPath(canonicalPath);

  if (normalizedPath === '/' || normalizedPath === '/en/') {
    const routeLang: SupportedLanguage = normalizedPath === '/en/' ? 'en' : language;
    return {
      language: routeLang,
      alternateLocales: [],
      jsonLdItems: [
        buildOrganizationJsonLd(),
        buildWebSiteJsonLd({ includeSearchAction: true, language: routeLang }),
      ],
    };
  }

  const isArticleRoute =
    normalizedPath.startsWith('/articles/') || normalizedPath.startsWith('/en/articles/');
  const isProjectRoute =
    normalizedPath.startsWith('/projects/') || normalizedPath.startsWith('/en/projects/');
  const isAuthorRoute = normalizedPath.startsWith('/authors/');

  if (!isArticleRoute && !isProjectRoute && !isAuthorRoute) {
    return {
      alternateLocales: [],
      jsonLdItems: [],
    };
  }

  const index = await getBuildSeoIndex();

  if (isArticleRoute) {
    const article = index.articlesByHref.get(normalizedPath);
    if (article) {
      const { data } = article;
      const authors = resolveAuthorInputs(data.authors, index.authorMap);
      const canonicalUrl = data.canonicalOverride ?? resolveAbsoluteMediaUrl(article.href);

      const parentHub = HUB_BREADCRUMB_BY_TYPE[data.type];
      const breadcrumbs: SeoBreadcrumbItem[] = [
        { label: 'ホーム', href: '/' },
        { label: '記事一覧', href: '/articles/' },
        ...(parentHub ? [{ label: parentHub.label, href: parentHub.href }] : []),
        { label: data.title },
      ];

      const translations = index.articlesByTranslationKey.get(data.translationKey) ?? [];
      const distinctLangs = new Set(translations.map((entry) => entry.data.language));
      const alternateLocales: AlternateLocaleLink[] =
        distinctLangs.size > 1
          ? translations.map((entry) => ({
              hrefLang: entry.data.language,
              href: resolveAbsoluteMediaUrl(entry.href),
            }))
          : [];

      const jsonLdItems: JsonLdObject[] = [
        buildArticleJsonLd({
          title: data.title,
          description: data.description,
          url: canonicalUrl,
          type: data.type,
          language: data.language,
          publishedAt: data.publishedAt,
          updatedAt: data.updatedAt,
          authors,
          imageUrl: data.cover,
          keywords: data.topics,
        }),
      ];

      const breadcrumbLd = buildBreadcrumbListJsonLd(breadcrumbs);
      if (breadcrumbLd) {
        jsonLdItems.push(breadcrumbLd);
      }

      return {
        canonicalOverride: data.canonicalOverride,
        language: data.language,
        publishedAt: data.publishedAt,
        updatedAt: data.updatedAt,
        ogImage: data.cover,
        ogImageAlt: data.coverAlt,
        alternateLocales,
        jsonLdItems,
      };
    }
  }

  if (isProjectRoute) {
    const project = index.projectsByHref.get(normalizedPath);
    if (project) {
      const { data } = project;
      const jsonLdItems: JsonLdObject[] = [];
      const breadcrumbLd = buildBreadcrumbListJsonLd([
        { label: 'ホーム', href: '/' },
        { label: 'Projects', href: '/projects/' },
        { label: data.name },
      ]);
      if (breadcrumbLd) {
        jsonLdItems.push(breadcrumbLd);
      }

      if (SOFTWARE_ELIGIBLE_STATUSES.has(data.lifecycleStatus)) {
        const sameAs: string[] = [];
        if (data.demoUrl) {
          sameAs.push(data.demoUrl);
        }
        jsonLdItems.push(
          buildSoftwareApplicationJsonLd({
            name: data.name,
            description: data.summary,
            url: project.href,
            codeRepository: data.repositoryUrl,
            sameAs,
            language: data.language,
          }),
        );
      }

      return {
        language: data.language,
        alternateLocales: [],
        jsonLdItems,
      };
    }
  }

  if (isAuthorRoute) {
    const author = index.authorsByHref.get(normalizedPath);
    if (author) {
      const jsonLdItems: JsonLdObject[] = [
        buildAuthorJsonLd({
          name: author.name,
          slug: author.slug,
          role: author.role,
          bio: author.bio,
          isOrganization: author.isOrganization,
          links: author.links,
        }),
      ];
      const breadcrumbLd = buildBreadcrumbListJsonLd([
        { label: 'ホーム', href: '/' },
        { label: '記事一覧', href: '/articles/' },
        { label: author.name },
      ]);
      if (breadcrumbLd) {
        jsonLdItems.push(breadcrumbLd);
      }
      return {
        alternateLocales: [],
        jsonLdItems,
      };
    }
  }

  return {
    alternateLocales: [],
    jsonLdItems: [],
  };
}
