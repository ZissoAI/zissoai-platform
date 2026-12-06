import { describe, expect, it } from 'vitest';
import {
  announcementSchema,
  articleFrontmatterSchema,
  authorSchema,
  contentManifestSchema,
  DOC_ID_REGEX,
  handbookExtensionSchema,
  ID_REGEX,
  projectSchema,
  taxonomyItemSchema,
} from '@zissoai/content-schema';

function createValidArticleInput(overrides: Record<string, unknown> = {}) {
  return {
    id: 'ai-implementation-guide',
    title: 'AI実装の実践ガイド',
    description: '現場で使えるAI実装の検証手順と設計ポイントを解説します。',
    slug: 'ai-implementation-guide',
    type: 'case-study',
    topics: ['ai-agents', 'web-development'],
    fields: ['business'],
    implementationLevel: 'society',
    authors: ['zissoai-editorial'],
    translationKey: 'ai-implementation-guide',
    aiAssistance: {
      used: true,
      description: '構成整理の補助に使用し、人間が最終検証しました。',
    },
    ...overrides,
  };
}

function createValidProjectInput(overrides: Record<string, unknown> = {}) {
  return {
    id: 'sports-ai',
    slug: 'sports-ai',
    name: 'Sports AI',
    summary: '地域スポーツ現場の練習支援ツール群',
    problem: '現場でオフライン利用できる軽量な支援ツールが不足している。',
    targetUsers: ['地域スポーツクラブの指導者・選手'],
    topics: ['sports-ai', 'pwa'],
    lifecycleStatus: 'prototype',
    implementationLevel: 'society',
    ...overrides,
  };
}

describe('@zissoai/content-schema validation contracts', () => {
  describe('ID_REGEX and DOC_ID_REGEX', () => {
    it('accepts valid kebab-case IDs and rejects invalid characters', () => {
      expect(ID_REGEX.test('sports-ai')).toBe(true);
      expect(ID_REGEX.test('case-study-2026')).toBe(true);

      const invalidIds = [
        '',
        'UpperCase',
        'has_underscore',
        'has space',
        'nested/path',
        'dot.name',
        '日本語',
        ' leading',
      ];
      for (const candidate of invalidIds) {
        expect(ID_REGEX.test(candidate), `expected ID_REGEX to reject "${candidate}"`).toBe(false);
      }
    });

    it('accepts multi-segment handbook doc IDs and rejects unsafe or non-kebab patterns', () => {
      expect(DOC_ID_REGEX.test('index')).toBe(true);
      expect(DOC_ID_REGEX.test('engineering/web-development/pwa')).toBe(true);
      expect(DOC_ID_REGEX.test('security-privacy/data-classification')).toBe(true);

      const invalidDocIds = [
        '',
        'Engineering/PWA',
        'engineering/web_dev',
        '../escape',
        'engineering/doc.md',
        'engineering/has space',
      ];
      for (const candidate of invalidDocIds) {
        expect(DOC_ID_REGEX.test(candidate), `expected DOC_ID_REGEX to reject "${candidate}"`).toBe(
          false,
        );
      }
    });
  });

  describe('articleFrontmatterSchema', () => {
    it('applies secure draft-first defaults for minimal valid input', () => {
      const parsed = articleFrontmatterSchema.parse(createValidArticleInput());

      expect(parsed.status).toBe('draft');
      expect(parsed.publishedAt).toBeNull();
      expect(parsed.updatedAt).toBeNull();
      expect(parsed.reviewedAt).toBeNull();
      expect(parsed.featured).toBe(false);
      expect(parsed.language).toBe('ja');
      expect(parsed.projectIds).toEqual([]);
      expect(parsed.handbookRefs).toEqual([]);
      expect(parsed.sources).toEqual([]);
      expect(parsed.reviewStatus).toBe('unreviewed');
      expect(parsed.correctionHistory).toEqual([]);
      expect(parsed.dataClassification).toBe('public');
    });

    it('accepts complete published article frontmatter with dates, refs, and sources', () => {
      const parsed = articleFrontmatterSchema.parse(
        createValidArticleInput({
          status: 'published',
          publishedAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-05T00:00:00.000Z',
          reviewedAt: '2026-12-05T00:00:00.000Z',
          featured: true,
          projectIds: ['sports-ai'],
          handbookRefs: ['engineering/web-development/pwa', 'agentic-engineering/principles'],
          sources: [
            {
              title: 'Astro Documentation',
              url: 'https://docs.astro.build/',
              verifiedAt: '2026-12-06',
            },
          ],
          reviewStatus: 'approved',
          evidenceLevel: 'primary-implementation',
          correctionHistory: [
            {
              date: '2026-12-06',
              summary: '誤字を修正しました。',
            },
          ],
        }),
      );

      expect(parsed.status).toBe('published');
      expect(parsed.publishedAt).toBeInstanceOf(Date);
      expect(parsed.handbookRefs).toEqual([
        'engineering/web-development/pwa',
        'agentic-engineering/principles',
      ]);
      expect(parsed.correctionHistory).toHaveLength(1);
    });

    it('rejects invalid IDs, topic/field bounds, and non-public dataClassification', () => {
      expect(() =>
        articleFrontmatterSchema.parse(createValidArticleInput({ id: 'Invalid_ID' })),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(createValidArticleInput({ slug: 'nested/slug' })),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(createValidArticleInput({ topics: [] })),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(
          createValidArticleInput({
            topics: ['a', 'b', 'c', 'd', 'e', 'f'],
          }),
        ),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(
          createValidArticleInput({
            fields: ['personal', 'business', 'education', 'sports'],
          }),
        ),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(
          createValidArticleInput({
            handbookRefs: ['Invalid/Upper'],
          }),
        ),
      ).toThrow();
      expect(() =>
        articleFrontmatterSchema.parse(
          createValidArticleInput({
            dataClassification: 'confidential',
          }),
        ),
      ).toThrow();
    });
  });

  describe('projectSchema', () => {
    it('applies draft visibility and null optional URL defaults', () => {
      const parsed = projectSchema.parse(createValidProjectInput());

      expect(parsed.visibility).toBe('draft');
      expect(parsed.repositoryUrl).toBeNull();
      expect(parsed.demoUrl).toBeNull();
      expect(parsed.relatedArticles).toEqual([]);
      expect(parsed.handbookRefs).toEqual([]);
      expect(parsed.roadmap).toEqual([]);
      expect(parsed.changelog).toEqual([]);
      expect(parsed.language).toBe('ja');
    });

    it('rejects invalid IDs, lifecycle statuses, and malformed URLs', () => {
      expect(() => projectSchema.parse(createValidProjectInput({ id: 'Bad_Id' }))).toThrow();
      expect(() =>
        projectSchema.parse(createValidProjectInput({ lifecycleStatus: 'ga-launched' })),
      ).toThrow();
      expect(() =>
        projectSchema.parse(createValidProjectInput({ repositoryUrl: 'not-a-url' })),
      ).toThrow();
      expect(() => projectSchema.parse(createValidProjectInput({ targetUsers: [] }))).toThrow();
    });
  });

  describe('handbookExtensionSchema', () => {
    it('defaults status to draft, publicApproved to false, and reviewIntervalDays to 180', () => {
      const parsed = handbookExtensionSchema.parse({});

      expect(parsed.status).toBe('draft');
      expect(parsed.publicApproved).toBe(false);
      expect(parsed.owner).toBe('editorial');
      expect(parsed.documentType).toBe('overview');
      expect(parsed.reviewIntervalDays).toBe(180);
      expect(parsed.reviewedAt).toBeNull();
      expect(parsed.relatedArticles).toEqual([]);
      expect(parsed.relatedDocuments).toEqual([]);
      expect(parsed.relatedProjects).toEqual([]);
      expect(parsed.dataClassification).toBe('public');
    });

    it('rejects invalid docId, non-positive reviewIntervalDays, and non-public classification', () => {
      expect(() => handbookExtensionSchema.parse({ docId: 'Bad/Doc_Id' })).toThrow();
      expect(() => handbookExtensionSchema.parse({ reviewIntervalDays: 0 })).toThrow();
      expect(() => handbookExtensionSchema.parse({ reviewIntervalDays: -30 })).toThrow();
      expect(() => handbookExtensionSchema.parse({ dataClassification: 'internal' })).toThrow();
      expect(() =>
        handbookExtensionSchema.parse({ relatedArticles: ['Invalid/Article'] }),
      ).toThrow();
    });
  });

  describe('contentManifestSchema', () => {
    const validManifest = {
      schemaVersion: '1.0.0' as const,
      generatedAt: '2026-12-06T00:00:00.000Z',
      articles: [
        {
          id: 'seed-case-workout-pwa',
          slug: 'seed-case-workout-pwa',
          url: '/articles/seed-case-workout-pwa/',
          title: 'ワークアウトタイマーPWA検証',
          description: '検証用記事',
          type: 'case-study' as const,
          topics: ['pwa', 'sports-ai'],
          fields: ['sports'],
          implementationLevel: 'society' as const,
          language: 'ja' as const,
          publishedAt: '2026-12-01T00:00:00.000Z',
          projectIds: ['sports-ai'],
          handbookRefs: ['engineering/web-development/pwa'],
        },
      ],
      handbookDocs: [
        {
          id: 'engineering/web-development/pwa',
          url: '/engineering/web-development/pwa/',
          title: 'PWA ガイドライン',
          description: 'PWA設計基準',
          status: 'active' as const,
          documentType: 'guideline' as const,
          language: 'ja' as const,
          relatedArticles: ['seed-case-workout-pwa'],
          relatedDocuments: [],
          relatedProjects: ['sports-ai'],
        },
      ],
      projects: [
        {
          id: 'sports-ai',
          slug: 'sports-ai',
          url: '/projects/sports-ai/',
          name: 'Sports AI',
          summary: 'スポーツAI支援',
          lifecycleStatus: 'prototype' as const,
          topics: ['sports-ai'],
          handbookRefs: ['engineering/web-development/pwa'],
        },
      ],
    };

    it('accepts a valid public-only content manifest', () => {
      const parsed = contentManifestSchema.parse(validManifest);
      expect(parsed.schemaVersion).toBe('1.0.0');
      expect(parsed.articles).toHaveLength(1);
      expect(parsed.handbookDocs).toHaveLength(1);
      expect(parsed.projects).toHaveLength(1);
    });

    it('rejects draft handbook docs and mismatched schemaVersion', () => {
      expect(() =>
        contentManifestSchema.parse({
          ...validManifest,
          schemaVersion: '2.0.0',
        }),
      ).toThrow();

      expect(() =>
        contentManifestSchema.parse({
          ...validManifest,
          handbookDocs: [
            {
              ...validManifest.handbookDocs[0],
              status: 'draft',
            },
          ],
        }),
      ).toThrow();
    });
  });

  describe('supporting registry schemas', () => {
    it('validates author, taxonomy, and announcement schemas with ID regex enforcement', () => {
      expect(
        authorSchema.parse({
          id: 'zissoai-editorial',
          slug: 'zissoai-editorial',
          name: 'ZissoAI 編集部',
          role: 'Editorial',
          bio: 'AI実装の検証と編集を担当します。',
        }).isOrganization,
      ).toBe(false);

      expect(
        taxonomyItemSchema.parse({
          id: 'local-ai',
          slug: 'local-ai',
          labelJa: 'ローカルAI',
          labelEn: 'Local AI',
          descriptionJa: '端末内で動作するAI実装',
          descriptionEn: 'On-device AI implementations',
        }).id,
      ).toBe('local-ai');

      expect(
        announcementSchema.parse({
          id: 'site-launch-notice',
          title: 'お知らせ',
          message: '公開準備中です。',
        }).status,
      ).toBe('draft');

      expect(() =>
        taxonomyItemSchema.parse({
          id: 'Bad_Topic',
          slug: 'bad-topic',
          labelJa: 'x',
          labelEn: 'x',
          descriptionJa: 'x',
          descriptionEn: 'x',
        }),
      ).toThrow();
    });
  });
});
