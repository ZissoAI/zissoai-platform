import { afterEach, describe, expect, it } from 'vitest';
import {
  ensureTrailingSlashPath,
  getHandbookOrigin,
  getMediaOrigin,
  resolveHandbookUrl,
  resolveMediaUrl,
  SITE_CONFIG,
} from '@zissoai/site-config';

const ORIGINAL_MEDIA_URL = process.env.PUBLIC_MEDIA_URL;
const ORIGINAL_HANDBOOK_URL = process.env.PUBLIC_HANDBOOK_URL;

afterEach(() => {
  if (ORIGINAL_MEDIA_URL === undefined) {
    delete process.env.PUBLIC_MEDIA_URL;
  } else {
    process.env.PUBLIC_MEDIA_URL = ORIGINAL_MEDIA_URL;
  }

  if (ORIGINAL_HANDBOOK_URL === undefined) {
    delete process.env.PUBLIC_HANDBOOK_URL;
  } else {
    process.env.PUBLIC_HANDBOOK_URL = ORIGINAL_HANDBOOK_URL;
  }
});

describe('@zissoai/site-config contracts', () => {
  it('resolves default Media and Handbook URLs with consistent trailing slashes', () => {
    delete process.env.PUBLIC_MEDIA_URL;
    delete process.env.PUBLIC_HANDBOOK_URL;

    expect(getMediaOrigin()).toBe('https://zissoai.com');
    expect(getHandbookOrigin()).toBe('https://handbook.zissoai.com');
    expect(resolveMediaUrl()).toBe('https://zissoai.com/');
    expect(resolveMediaUrl('/articles/ai-guide')).toBe('https://zissoai.com/articles/ai-guide/');
    expect(resolveMediaUrl('search')).toBe('https://zissoai.com/search/');
    expect(resolveHandbookUrl()).toBe('https://handbook.zissoai.com/');
    expect(resolveHandbookUrl('/engineering/web-development/pwa')).toBe(
      'https://handbook.zissoai.com/engineering/web-development/pwa/',
    );
  });

  it('respects PUBLIC_MEDIA_URL and PUBLIC_HANDBOOK_URL environment overrides', () => {
    process.env.PUBLIC_MEDIA_URL = 'http://127.0.0.1:4331///';
    process.env.PUBLIC_HANDBOOK_URL = 'http://127.0.0.1:4332/';

    expect(getMediaOrigin()).toBe('http://127.0.0.1:4331');
    expect(getHandbookOrigin()).toBe('http://127.0.0.1:4332');
    expect(resolveMediaUrl('/projects/sports-ai')).toBe(
      'http://127.0.0.1:4331/projects/sports-ai/',
    );
    expect(resolveHandbookUrl('/getting-started/handbook-first')).toBe(
      'http://127.0.0.1:4332/getting-started/handbook-first/',
    );
  });

  it('normalizes trailing slashes while preserving file extensions, queries, and hashes', () => {
    expect(ensureTrailingSlashPath('/')).toBe('/');
    expect(ensureTrailingSlashPath('articles')).toBe('/articles/');
    expect(ensureTrailingSlashPath('/articles/')).toBe('/articles/');
    expect(ensureTrailingSlashPath('/rss.xml')).toBe('/rss.xml');
    expect(ensureTrailingSlashPath('/content-manifest.json')).toBe('/content-manifest.json');
    expect(ensureTrailingSlashPath('/search?q=PWA')).toBe('/search/?q=PWA');
    expect(ensureTrailingSlashPath('/articles/demo#section-1')).toBe('/articles/demo/#section-1');
  });

  it('enforces honest governance defaults: zero unverified social links and analytics disabled', () => {
    expect(SITE_CONFIG.brandName).toBe('ZissoAI');
    expect(SITE_CONFIG.defaultLocale).toBe('ja');
    expect(SITE_CONFIG.domains.ownershipVerified).toBe(false);
    expect(SITE_CONFIG.brandMessages.status).toBe('provisional');

    // Verified official GitHub repository & social links only (zero unverified SNS links)
    expect(SITE_CONFIG.repository.orgUrl).toBe('https://github.com/zissoai');
    expect(SITE_CONFIG.repository.repoUrl).toBe('https://github.com/zissoai/zissoai-platform');
    expect(SITE_CONFIG.repository.handbookEditBaseUrl).toBe(
      'https://github.com/zissoai/zissoai-platform/edit/main/apps/handbook/',
    );
    expect(SITE_CONFIG.socialLinks).toEqual([
      {
        label: 'GitHub',
        href: 'https://github.com/zissoai/zissoai-platform',
        verified: true,
      },
    ]);
    for (const link of SITE_CONFIG.socialLinks) {
      expect(link.verified).toBe(true);
    }

    // Privacy-by-default: zero default third-party analytics
    expect(SITE_CONFIG.analytics.enabled).toBe(false);
    expect(SITE_CONFIG.analytics.provider).toBeNull();
  });
});
