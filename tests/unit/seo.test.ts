import { describe, expect, it } from 'vitest';
import {
  buildArticleJsonLd,
  buildAuthorJsonLd,
  buildBreadcrumbListJsonLd,
  buildOrganizationJsonLd,
  buildPersonJsonLd,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
  resolveAbsoluteMediaUrl,
  resolveArticleSchemaType,
  serializeJsonLd,
  toOgLocale,
} from '../../apps/media/src/lib/seo';

describe('apps/media SEO & JSON-LD builders', () => {
  it('resolves absolute media URLs with trailing slash normalization', () => {
    expect(resolveAbsoluteMediaUrl('/articles/test-slug')).toBe(
      'https://zissoai.com/articles/test-slug/',
    );
    expect(resolveAbsoluteMediaUrl('https://example.com/custom')).toBe(
      'https://example.com/custom',
    );
    expect(toOgLocale('ja')).toBe('ja_JP');
    expect(toOgLocale('en')).toBe('en_US');
  });

  it('builds Organization JSON-LD without fabricated social links', () => {
    const org = buildOrganizationJsonLd();

    expect(org['@context']).toBe('https://schema.org');
    expect(org['@type']).toBe('Organization');
    expect(org.name).toBe('ZissoAI');
    expect(org.url).toBe('https://zissoai.com/');
    // No unverified social links configured -> sameAs must be omitted
    expect('sameAs' in org).toBe(false);
  });

  it('builds WebSite JSON-LD with optional SearchAction', () => {
    const withSearch = buildWebSiteJsonLd();
    expect(withSearch['@type']).toBe('WebSite');
    expect(withSearch.inLanguage).toBe('ja');
    expect(withSearch.potentialAction).toEqual({
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://zissoai.com/search/?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    });

    const withoutSearch = buildWebSiteJsonLd({ includeSearchAction: false, language: 'en' });
    expect(withoutSearch.inLanguage).toBe('en');
    expect('potentialAction' in withoutSearch).toBe(false);
  });

  it('maps content types to Article, TechArticle, and BlogPosting accurately', () => {
    expect(resolveArticleSchemaType('case-study')).toBe('TechArticle');
    expect(resolveArticleSchemaType('tutorial')).toBe('TechArticle');
    expect(resolveArticleSchemaType('research')).toBe('TechArticle');
    expect(resolveArticleSchemaType('experiment')).toBe('TechArticle');
    expect(resolveArticleSchemaType('opinion')).toBe('BlogPosting');
    expect(resolveArticleSchemaType('interview')).toBe('BlogPosting');
    expect(resolveArticleSchemaType('announcement')).toBe('BlogPosting');
    expect(resolveArticleSchemaType('insight')).toBe('Article');
    expect(resolveArticleSchemaType('news')).toBe('Article');
    expect(resolveArticleSchemaType(undefined)).toBe('Article');
  });

  it('builds TechArticle JSON-LD without fabricating omitted optional fields', () => {
    const minimal = buildArticleJsonLd({
      title: 'ワークアウトPWA事例',
      description: 'オフライン対応PWAの検証記録',
      url: '/articles/seed-case-workout-pwa',
      type: 'case-study',
    });

    expect(minimal['@type']).toBe('TechArticle');
    expect(minimal.url).toBe('https://zissoai.com/articles/seed-case-workout-pwa/');
    expect('author' in minimal).toBe(false);
    expect('datePublished' in minimal).toBe(false);
    expect('dateModified' in minimal).toBe(false);
    expect('image' in minimal).toBe(false);
    expect('keywords' in minimal).toBe(false);
    expect('aggregateRating' in minimal).toBe(false);
    expect('offers' in minimal).toBe(false);

    const rich = buildArticleJsonLd({
      title: 'ワークアウトPWA事例',
      description: 'オフライン対応PWAの検証記録',
      url: '/articles/seed-case-workout-pwa/',
      type: 'case-study',
      language: 'ja',
      publishedAt: new Date('2026-12-01T00:00:00.000Z'),
      updatedAt: new Date('2026-12-05T00:00:00.000Z'),
      authors: [
        {
          name: 'ZissoAI 編集部',
          slug: 'zissoai-editorial',
          isOrganization: true,
        },
      ],
      imageUrl: '/images/workout-pwa.webp',
      keywords: ['PWA', 'AI実装'],
    });

    expect(rich.datePublished).toBe('2026-12-01T00:00:00.000Z');
    expect(rich.dateModified).toBe('2026-12-05T00:00:00.000Z');
    expect(rich.author).toEqual({
      '@type': 'Organization',
      name: 'ZissoAI 編集部',
      url: 'https://zissoai.com/authors/zissoai-editorial/',
    });
    expect(rich.image).toBe('https://zissoai.com/images/workout-pwa.webp');
    expect(rich.keywords).toEqual(['PWA', 'AI実装']);
  });

  it('builds BreadcrumbList JSON-LD and returns null when empty', () => {
    expect(buildBreadcrumbListJsonLd([])).toBeNull();

    const breadcrumbs = buildBreadcrumbListJsonLd([
      { label: 'ホーム', href: '/' },
      { label: '記事一覧', href: '/articles' },
      { label: '現在ページ' },
    ]);

    expect(breadcrumbs).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'ホーム', item: 'https://zissoai.com/' },
        {
          '@type': 'ListItem',
          position: 2,
          name: '記事一覧',
          item: 'https://zissoai.com/articles/',
        },
        { '@type': 'ListItem', position: 3, name: '現在ページ' },
      ],
    });
  });

  it('builds Person vs Organization author JSON-LD accurately', () => {
    const person = buildAuthorJsonLd({
      name: '実装エンジニア',
      slug: 'engineer-a',
      role: 'Engineer',
      bio: 'AI実装担当',
      isOrganization: false,
    });
    expect(person['@type']).toBe('Person');
    expect(person.jobTitle).toBe('Engineer');

    const org = buildAuthorJsonLd({
      name: 'ZissoAI 編集部',
      slug: 'zissoai-editorial',
      role: 'Editorial',
      bio: '編集部',
      isOrganization: true,
    });
    expect(org['@type']).toBe('Organization');
    expect('jobTitle' in org).toBe(false);

    const directPerson = buildPersonJsonLd({
      name: 'Tester',
      links: [{ label: 'GitHub', url: 'https://github.com/ZissoAI' }],
    });
    expect(directPerson.sameAs).toEqual(['https://github.com/ZissoAI']);
  });

  it('builds SoftwareApplication JSON-LD with deduplicated sameAs and zero fabricated pricing/ratings', () => {
    const app = buildSoftwareApplicationJsonLd({
      name: 'Sports AI',
      description: '地域スポーツ向け支援プロトタイプ',
      url: '/projects/sports-ai',
      applicationCategory: 'SportsApplication',
      codeRepository: 'https://github.com/ZissoAI/shinagawa-marines-workout',
      sameAs: [
        'https://github.com/ZissoAI/shinagawa-marines-workout',
        'https://zissoai.com/projects/sports-ai/',
      ],
      language: 'ja',
    });

    expect(app['@type']).toBe('SoftwareApplication');
    expect(app.url).toBe('https://zissoai.com/projects/sports-ai/');
    expect(app.sameAs).toEqual([
      'https://github.com/ZissoAI/shinagawa-marines-workout',
      'https://zissoai.com/projects/sports-ai/',
    ]);
    expect('offers' in app).toBe(false);
    expect('price' in app).toBe(false);
    expect('aggregateRating' in app).toBe(false);
  });

  it('escapes HTML-significant and line-separator characters in serializeJsonLd', () => {
    const payload = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '</script><script>alert("xss")</script> & \u2028\u2029',
    };

    const serialized = serializeJsonLd(payload);

    expect(serialized).not.toContain('</script>');
    expect(serialized).not.toContain('<');
    expect(serialized).not.toContain('>');
    expect(serialized).not.toContain('&');
    expect(serialized).not.toContain('\u2028');
    expect(serialized).not.toContain('\u2029');
    expect(serialized).toContain('\\u003c/script\\u003e');
    expect(serialized).toContain('\\u0026');
    expect(JSON.parse(serialized)).toEqual(payload);
  });
});
