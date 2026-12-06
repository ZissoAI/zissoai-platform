import { describe, expect, it } from 'vitest';
import {
  calculateReadingTime,
  ensureTrailingSlashPath,
  isHandbookDocStale,
  isPublishableArticle,
  isPublishableHandbookDoc,
} from '@zissoai/shared-utils';

describe('@zissoai/shared-utils publication & helper contracts', () => {
  it('excludes draft/review/undated articles from production publishing', () => {
    expect(isPublishableArticle({ status: 'draft', publishedAt: new Date() })).toBe(false);
    expect(isPublishableArticle({ status: 'review', publishedAt: new Date() })).toBe(false);
    expect(isPublishableArticle({ status: 'published', publishedAt: null })).toBe(false);
    expect(isPublishableArticle({ status: 'published', publishedAt: new Date('2026-12-06') })).toBe(
      true,
    );
  });

  it('requires publicApproved=true for proposed handbook docs and excludes draft', () => {
    expect(isPublishableHandbookDoc({ status: 'draft', publicApproved: true })).toBe(false);
    expect(isPublishableHandbookDoc({ status: 'proposed', publicApproved: false })).toBe(false);
    expect(isPublishableHandbookDoc({ status: 'proposed', publicApproved: true })).toBe(true);
    expect(isPublishableHandbookDoc({ status: 'active', publicApproved: false })).toBe(true);
    expect(isPublishableHandbookDoc({ status: 'active', publicApproved: true, draft: true })).toBe(
      false,
    );
  });

  it('normalizes trailing slashes consistently while preserving file extensions', () => {
    expect(ensureTrailingSlashPath('/articles/test')).toBe('/articles/test/');
    expect(ensureTrailingSlashPath('/')).toBe('/');
    expect(ensureTrailingSlashPath('/rss.xml')).toBe('/rss.xml');
    expect(ensureTrailingSlashPath('/topics/ai?page=2')).toBe('/topics/ai/?page=2');
  });

  it('calculates reading time for mixed Japanese and English text', () => {
    expect(calculateReadingTime('短いテスト記事です。')).toBe(1);
    expect(calculateReadingTime('あ'.repeat(1200))).toBe(3);
  });

  it('detects stale handbook documents based on reviewIntervalDays', () => {
    const now = new Date('2026-12-06T00:00:00Z');
    expect(isHandbookDocStale({ reviewedAt: null, reviewIntervalDays: 180 }, now)).toBe(true);
    expect(
      isHandbookDocStale(
        { reviewedAt: new Date('2026-11-01T00:00:00Z'), reviewIntervalDays: 180 },
        now,
      ),
    ).toBe(false);
    expect(
      isHandbookDocStale(
        { reviewedAt: new Date('2025-01-01T00:00:00Z'), reviewIntervalDays: 180 },
        now,
      ),
    ).toBe(true);
  });
});
