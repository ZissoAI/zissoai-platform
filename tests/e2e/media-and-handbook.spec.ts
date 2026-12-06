import { expect, test, type Page, type Response } from '@playwright/test';
import { HANDBOOK_ORIGIN, MEDIA_ORIGIN } from './static-server';

interface CspViolationRecord {
  readonly blockedURI: string;
  readonly violatedDirective: string;
  readonly effectiveDirective: string;
}

interface PageTelemetry {
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
  readonly failedResponses: string[];
  readonly failedRequests: string[];
  readonly getCspViolations: () => Promise<CspViolationRecord[]>;
}

const REQUIRED_VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
] as const;

const REQUIRED_JAPANESE_SEARCH_QUERIES = [
  '人工知能',
  'AI実装',
  'ローカルAI',
  'エージェント',
  'セキュリティ',
  'ワークアウト',
  'PWA',
  'Astro',
  'ハンドブック',
  '品川マリンズ',
] as const;

const DRAFT_SENTINEL_QUERY = 'ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK';

async function attachTelemetry(
  page: Page,
  options?: { readonly allow404Path?: string },
): Promise<PageTelemetry> {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedResponses: string[] = [];
  const failedRequests: string[] = [];

  await page.addInitScript(() => {
    const violations: Array<{
      blockedURI: string;
      violatedDirective: string;
      effectiveDirective: string;
    }> = [];
    (window as unknown as Record<string, unknown>).__zissoCspViolations = violations;
    document.addEventListener('securitypolicyviolation', (event) => {
      violations.push({
        blockedURI: event.blockedURI,
        violatedDirective: event.violatedDirective,
        effectiveDirective: event.effectiveDirective,
      });
    });
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (
        options?.allow404Path &&
        text.includes('Failed to load resource: the server responded with a status of 404')
      ) {
        return;
      }
      consoleErrors.push(text);
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push(err.message);
  });

  page.on('response', (response) => {
    if (response.status() >= 400) {
      const parsed = new URL(response.url());
      if (
        options?.allow404Path &&
        response.status() === 404 &&
        parsed.pathname === options.allow404Path
      ) {
        return;
      }
      failedResponses.push(`${response.status()} ${response.url()}`);
    }
  });

  page.on('requestfailed', (request) => {
    failedRequests.push(`${request.url()} (${request.failure()?.errorText ?? 'unknown'})`);
  });

  return {
    consoleErrors,
    pageErrors,
    failedResponses,
    failedRequests,
    getCspViolations: async () =>
      page.evaluate(() => {
        const list = (window as unknown as Record<string, unknown>).__zissoCspViolations;
        return Array.isArray(list) ? (list as CspViolationRecord[]) : [];
      }),
  };
}

function assertStrictSecurityHeaders(response: Response | null, routeLabel: string): void {
  expect(response, `Expected HTTP response for ${routeLabel}`).not.toBeNull();
  const headers = response!.headers();
  const csp = headers['content-security-policy'];

  expect(csp, `Missing Content-Security-Policy header on ${routeLabel}`).toBeTruthy();
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("'wasm-unsafe-eval'");
  expect(csp).toContain("'sha256-");

  const scriptSrcMatch = /script-src\s+([^;]+)/i.exec(csp ?? '');
  expect(scriptSrcMatch, `Missing script-src directive in CSP on ${routeLabel}`).not.toBeNull();
  expect(scriptSrcMatch?.[1]).not.toContain("'unsafe-inline'");

  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-frame-options']).toBe('DENY');
}

async function assertCleanTelemetry(telemetry: PageTelemetry, label: string): Promise<void> {
  const cspViolations = await telemetry.getCspViolations();
  expect(cspViolations, `CSP violations on ${label}`).toEqual([]);
  expect(telemetry.consoleErrors, `Console errors on ${label}`).toEqual([]);
  expect(telemetry.pageErrors, `Page errors on ${label}`).toEqual([]);
  expect(telemetry.failedResponses, `Failed HTTP responses on ${label}`).toEqual([]);
  expect(telemetry.failedRequests, `Failed network requests on ${label}`).toEqual([]);
}

test.describe('Core routes, CSP headers, and error-free rendering', () => {
  const routesToVerify = [
    { name: 'Media Home', url: `${MEDIA_ORIGIN}/` },
    { name: 'Media Articles', url: `${MEDIA_ORIGIN}/articles/` },
    { name: 'Media Seed Article', url: `${MEDIA_ORIGIN}/articles/seed-case-workout-pwa/` },
    { name: 'Media Project Detail', url: `${MEDIA_ORIGIN}/projects/sports-ai/` },
    { name: 'Media Search', url: `${MEDIA_ORIGIN}/search/` },
    { name: 'Handbook Landing', url: `${HANDBOOK_ORIGIN}/` },
    { name: 'Handbook PWA Doc', url: `${HANDBOOK_ORIGIN}/engineering/web-development/pwa/` },
  ] as const;

  for (const route of routesToVerify) {
    test(`${route.name} loads cleanly with real CSP headers and zero errors`, async ({ page }) => {
      const telemetry = await attachTelemetry(page);
      const response = await page.goto(route.url, { waitUntil: 'networkidle' });

      expect(response?.status()).toBe(200);
      assertStrictSecurityHeaders(response, route.name);
      await expect(page.locator('main')).toBeVisible();
      await assertCleanTelemetry(telemetry, route.name);
    });
  }

  test('Media 404 route returns HTTP 404 with custom 404 page and strict CSP', async ({ page }) => {
    const telemetry = await attachTelemetry(page, { allow404Path: '/404-nonexistent/' });
    const response = await page.goto(`${MEDIA_ORIGIN}/404-nonexistent/`, {
      waitUntil: 'networkidle',
    });

    expect(response?.status()).toBe(404);
    assertStrictSecurityHeaders(response, 'Media 404');
    await expect(page.getByRole('heading', { name: 'ページが見つかりません' })).toBeVisible();
    await assertCleanTelemetry(telemetry, 'Media 404');
  });
});

test.describe('5-viewport responsive overflow verification (MASTER_SPEC 28.2)', () => {
  const responsiveTargets = [
    { name: 'Media Home', url: `${MEDIA_ORIGIN}/` },
    {
      name: 'Media Seed Article (390px stress)',
      url: `${MEDIA_ORIGIN}/articles/seed-case-workout-pwa/`,
    },
    { name: 'Media Project Detail', url: `${MEDIA_ORIGIN}/projects/sports-ai/` },
    { name: 'Media Search', url: `${MEDIA_ORIGIN}/search/` },
    { name: 'Handbook Landing', url: `${HANDBOOK_ORIGIN}/` },
    { name: 'Handbook PWA Doc', url: `${HANDBOOK_ORIGIN}/engineering/web-development/pwa/` },
  ] as const;

  for (const viewport of REQUIRED_VIEWPORTS) {
    test(`zero horizontal overflow at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const telemetry = await attachTelemetry(page);

      for (const target of responsiveTargets) {
        const response = await page.goto(target.url, { waitUntil: 'networkidle' });
        expect(response?.status(), `HTTP status for ${target.name}`).toBe(200);

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));

        expect(
          metrics.scrollWidth,
          `Horizontal overflow on ${target.name} at ${viewport.width}px: scrollWidth=${metrics.scrollWidth} > innerWidth=${metrics.innerWidth}`,
        ).toBeLessThanOrEqual(metrics.innerWidth);
      }

      await assertCleanTelemetry(telemetry, `viewport ${viewport.width}px`);
    });
  }
});

test.describe('Interactive UX, navigation, and bidirectional Media <-> Handbook links', () => {
  test('Media theme toggle switches light/dark and persists in localStorage', async ({ page }) => {
    const telemetry = await attachTelemetry(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto(`${MEDIA_ORIGIN}/`, { waitUntil: 'networkidle' });

    const initialTheme = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(initialTheme).toBe('light');

    const toggle = page.locator('[data-zisso-theme-toggle]').first();
    await toggle.click();

    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('dark');
    const storedDark = await page.evaluate(() => window.localStorage.getItem('zisso-theme'));
    expect(storedDark).toBe('dark');

    await page.reload({ waitUntil: 'networkidle' });
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe('dark');

    await toggle.click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('light');

    await assertCleanTelemetry(telemetry, 'Media theme toggle');
  });

  test('Mobile navigation drawer opens and closes cleanly at 390px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const telemetry = await attachTelemetry(page);
    await page.goto(`${MEDIA_ORIGIN}/`, { waitUntil: 'networkidle' });

    const trigger = page.locator('[data-zisso-mobile-menu-trigger]');
    const drawer = page.locator('dialog[data-zisso-mobile-drawer]');
    const closeBtn = page.locator('[data-zisso-drawer-close]');

    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await trigger.click();
    await expect(drawer).toHaveAttribute('open', '');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(closeBtn).toBeVisible();

    await closeBtn.click();
    await expect(drawer).not.toHaveAttribute('open', '');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await assertCleanTelemetry(telemetry, 'Mobile drawer 390px');
  });

  test('Skip Link is keyboard-focusable and targets #main-content', async ({ page }) => {
    const telemetry = await attachTelemetry(page);
    await page.goto(`${MEDIA_ORIGIN}/`, { waitUntil: 'networkidle' });

    const skipLink = page.locator('a.zisso-skip-link');
    await expect(skipLink).toHaveAttribute('href', '#main-content');

    await page.keyboard.press('Tab');
    await expect(skipLink).toBeFocused();
    await expect(page.locator('#main-content')).toBeVisible();

    await assertCleanTelemetry(telemetry, 'Skip link focus');
  });

  test('Bidirectional links connect Media article and Handbook document via public manifest', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);

    // Media -> Handbook
    await page.goto(`${MEDIA_ORIGIN}/articles/seed-case-workout-pwa/`, {
      waitUntil: 'networkidle',
    });
    const mediaRelatedSection = page.locator('section[aria-labelledby="related-handbook-heading"]');
    await expect(mediaRelatedSection).toBeVisible();
    const handbookLink = mediaRelatedSection.locator(
      'a[href$="/engineering/web-development/pwa/"]',
    );
    await expect(handbookLink).toHaveCount(1);

    // Handbook -> Media
    await page.goto(`${HANDBOOK_ORIGIN}/engineering/web-development/pwa/`, {
      waitUntil: 'networkidle',
    });
    const handbookRelatedAside = page.locator('aside.zisso-related-section');
    await expect(handbookRelatedAside).toBeVisible();
    const mediaArticleLink = handbookRelatedAside.locator(
      'a[href$="/articles/seed-case-workout-pwa/"]',
    );
    await expect(mediaArticleLink).toHaveCount(1);

    await assertCleanTelemetry(telemetry, 'Bidirectional Media <-> Handbook links');
  });
});

test.describe('Japanese Pagefind search and draft sentinel exclusion (MASTER_SPEC 14.4)', () => {
  test('returns >= 1 result for all 10 required Japanese queries and 0 for draft sentinel', async ({
    page,
  }) => {
    const telemetry = await attachTelemetry(page);
    await page.goto(`${MEDIA_ORIGIN}/search/`, { waitUntil: 'networkidle' });

    const searchInput = page.locator('[data-search-input]');
    const submitBtn = page.locator('[data-search-form] button[type="submit"]');
    const statusEl = page.locator('[data-search-status]');
    const fallbackEl = page.locator('[data-search-fallback]');
    const resultItems = page.locator('[data-search-results] > li');

    await expect(fallbackEl).toBeHidden();
    await expect(statusEl).not.toContainText('準備しています');

    for (const query of REQUIRED_JAPANESE_SEARCH_QUERIES) {
      await searchInput.fill(query);
      await submitBtn.click();

      await expect(statusEl, `Expected Pagefind search status for query "${query}"`).toContainText(
        `「${query}」の検索結果：`,
      );

      await expect
        .poll(() => resultItems.count(), {
          message: `Expected >= 1 search result for Japanese query "${query}"`,
        })
        .toBeGreaterThanOrEqual(1);
    }

    // Negative sentinel assertion: unpublished drafts must NEVER appear in Pagefind results.
    // Use quoted exact phrase (avoiding Pagefind underscore split on "ZISSO" -> "ZissoAI")
    // plus unique sentinel sub-token "SENTINEL".
    for (const negativeQuery of [`"${DRAFT_SENTINEL_QUERY}"`, 'SENTINEL']) {
      await searchInput.fill(negativeQuery);
      await submitBtn.click();
      await expect(statusEl).toContainText('見つかりませんでした');
      await expect(resultItems).toHaveCount(0);
    }

    await assertCleanTelemetry(telemetry, 'Japanese Pagefind search');
  });
});
