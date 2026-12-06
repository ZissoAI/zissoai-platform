import type { ContentType, SupportedLanguage } from '@zissoai/content-schema';
import { formatIsoDate } from '@zissoai/shared-utils';
import { SITE_CONFIG, ensureTrailingSlashPath, resolveMediaUrl } from '@zissoai/site-config';

export type JsonLdObject = Record<string, unknown>;

export interface AlternateLocaleLink {
  readonly hrefLang: string;
  readonly href: string;
}

export interface SeoBreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface SeoAuthorInput {
  readonly name: string;
  readonly slug?: string;
  readonly role?: string;
  readonly bio?: string;
  readonly isOrganization?: boolean;
  readonly links?: readonly { readonly label: string; readonly url: string }[];
}

export interface SeoArticleInput {
  readonly title: string;
  readonly description: string;
  readonly url: string;
  readonly type?: ContentType;
  readonly language?: SupportedLanguage;
  readonly publishedAt?: Date | string | null;
  readonly updatedAt?: Date | string | null;
  readonly authors?: readonly SeoAuthorInput[];
  readonly imageUrl?: string;
  readonly keywords?: readonly string[];
}

export interface SeoSoftwareApplicationInput {
  readonly name: string;
  readonly description: string;
  readonly url: string;
  readonly applicationCategory?: string;
  readonly operatingSystem?: string;
  readonly softwareVersion?: string;
  readonly codeRepository?: string | null;
  readonly sameAs?: readonly string[];
  readonly language?: SupportedLanguage;
}

/**
 * Resolves a path or absolute HTTP(S) URL against the Media origin,
 * preserving trailing-slash canonical rules for site paths.
 */
export function resolveAbsoluteMediaUrl(pathOrUrl: string): string {
  const trimmed = pathOrUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return resolveMediaUrl(ensureTrailingSlashPath(trimmed));
}

export function toOgLocale(language: SupportedLanguage = SITE_CONFIG.defaultLocale): string {
  return language === 'en' ? 'en_US' : 'ja_JP';
}

export function resolveArticleSchemaType(
  type?: ContentType,
): 'Article' | 'TechArticle' | 'BlogPosting' {
  switch (type) {
    case 'case-study':
    case 'tutorial':
    case 'research':
    case 'experiment':
      return 'TechArticle';
    case 'opinion':
    case 'interview':
    case 'announcement':
      return 'BlogPosting';
    default:
      return 'Article';
  }
}

/**
 * Builds Organization JSON-LD using strictly verified fields from SITE_CONFIG.
 * Omits `sameAs` when no verified social links are configured.
 */
export function buildOrganizationJsonLd(): JsonLdObject {
  const organization: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.brandName,
    url: resolveMediaUrl('/'),
    description: SITE_CONFIG.brandMessages.mainJa,
  };

  const verifiedSocialUrls = SITE_CONFIG.socialLinks
    .filter((link) => link.verified && link.href.trim().length > 0)
    .map((link) => link.href);

  if (verifiedSocialUrls.length > 0) {
    organization.sameAs = verifiedSocialUrls;
  }

  return organization;
}

/**
 * Builds WebSite JSON-LD for ZissoAI Owned Media.
 * Includes a SearchAction targeting `/search/?q={search_term_string}` when enabled.
 */
export function buildWebSiteJsonLd(options?: {
  readonly includeSearchAction?: boolean;
  readonly language?: SupportedLanguage;
}): JsonLdObject {
  const includeSearchAction = options?.includeSearchAction ?? true;
  const language = options?.language ?? SITE_CONFIG.defaultLocale;

  const website: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_CONFIG.brandName,
    url: resolveMediaUrl('/'),
    inLanguage: language,
    description: SITE_CONFIG.brandMessages.mainJa,
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: resolveMediaUrl('/'),
    },
  };

  if (includeSearchAction) {
    website.potentialAction = {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${resolveMediaUrl('/search/')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    };
  }

  return website;
}

function toAuthorReference(author: SeoAuthorInput): JsonLdObject {
  const ref: JsonLdObject = {
    '@type': author.isOrganization ? 'Organization' : 'Person',
    name: author.name,
  };
  if (author.slug) {
    ref.url = resolveMediaUrl(`/authors/${author.slug}/`);
  }
  return ref;
}

/**
 * Builds Article / TechArticle / BlogPosting JSON-LD using strictly present fields.
 * Never fabricates authors, dates, images, ratings, or offers.
 */
export function buildArticleJsonLd(input: SeoArticleInput): JsonLdObject {
  const canonicalUrl = resolveAbsoluteMediaUrl(input.url);
  const article: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': resolveArticleSchemaType(input.type),
    headline: input.title,
    description: input.description,
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: resolveMediaUrl('/'),
    },
  };

  if (input.language) {
    article.inLanguage = input.language;
  }

  const publishedIso = formatIsoDate(input.publishedAt);
  if (publishedIso) {
    article.datePublished = publishedIso;
  }

  const updatedIso = formatIsoDate(input.updatedAt);
  if (updatedIso) {
    article.dateModified = updatedIso;
  }

  if (input.authors && input.authors.length > 0) {
    const mapped = input.authors.map(toAuthorReference);
    article.author = mapped.length === 1 ? mapped[0] : mapped;
  }

  if (input.imageUrl && input.imageUrl.trim().length > 0) {
    article.image = resolveAbsoluteMediaUrl(input.imageUrl);
  }

  if (input.keywords && input.keywords.length > 0) {
    article.keywords = [...input.keywords];
  }

  return article;
}

/**
 * Builds BreadcrumbList JSON-LD from breadcrumb items.
 * Returns null if the breadcrumb list is empty.
 */
export function buildBreadcrumbListJsonLd(
  items: readonly SeoBreadcrumbItem[],
): JsonLdObject | null {
  if (items.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => {
      const entry: JsonLdObject = {
        '@type': 'ListItem',
        position: index + 1,
        name: item.label,
      };
      if (item.href && item.href.trim().length > 0) {
        entry.item = resolveAbsoluteMediaUrl(item.href);
      }
      return entry;
    }),
  };
}

/**
 * Builds Person JSON-LD for an individual author profile.
 */
export function buildPersonJsonLd(author: SeoAuthorInput): JsonLdObject {
  const person: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.name,
  };

  if (author.slug) {
    person.url = resolveMediaUrl(`/authors/${author.slug}/`);
  }
  if (author.role) {
    person.jobTitle = author.role;
  }
  if (author.bio) {
    person.description = author.bio;
  }

  const sameAs = (author.links ?? []).map((link) => link.url).filter((url) => url.length > 0);
  if (sameAs.length > 0) {
    person.sameAs = sameAs;
  }

  return person;
}

/**
 * Builds Organization or Person JSON-LD truthfully according to `author.isOrganization`.
 */
export function buildAuthorJsonLd(author: SeoAuthorInput): JsonLdObject {
  if (!author.isOrganization) {
    return buildPersonJsonLd(author);
  }

  const org: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: author.name,
  };

  if (author.slug) {
    org.url = resolveMediaUrl(`/authors/${author.slug}/`);
  }
  if (author.bio) {
    org.description = author.bio;
  }

  const sameAs = (author.links ?? []).map((link) => link.url).filter((url) => url.length > 0);
  if (sameAs.length > 0) {
    org.sameAs = sameAs;
  }

  return org;
}

/**
 * Builds SoftwareApplication JSON-LD for verified software projects.
 * Strictly omits offers, prices, and aggregate ratings unless verified (never fabricated).
 */
export function buildSoftwareApplicationJsonLd(input: SeoSoftwareApplicationInput): JsonLdObject {
  const app: JsonLdObject = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: input.name,
    description: input.description,
    url: resolveAbsoluteMediaUrl(input.url),
  };

  if (input.applicationCategory) {
    app.applicationCategory = input.applicationCategory;
  }
  if (input.operatingSystem) {
    app.operatingSystem = input.operatingSystem;
  }
  if (input.softwareVersion) {
    app.softwareVersion = input.softwareVersion;
  }
  if (input.language) {
    app.inLanguage = input.language;
  }

  const sameAsUrls = new Set<string>();
  if (input.codeRepository && input.codeRepository.trim().length > 0) {
    sameAsUrls.add(input.codeRepository.trim());
  }
  for (const url of input.sameAs ?? []) {
    if (url.trim().length > 0) {
      sameAsUrls.add(url.trim());
    }
  }
  if (sameAsUrls.size > 0) {
    app.sameAs = Array.from(sameAsUrls);
  }

  return app;
}

/**
 * Serializes JSON-LD safely for embedding inside `<script type="application/ld+json">`.
 * Escapes HTML-significant characters so content can never break out of the script element.
 */
export function serializeJsonLd(data: JsonLdObject | readonly JsonLdObject[]): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
