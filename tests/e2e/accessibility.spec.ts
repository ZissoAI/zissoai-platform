import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { HANDBOOK_ORIGIN, MEDIA_ORIGIN } from './static-server';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] as const;
const THEMES = ['light', 'dark'] as const;

const AUDIT_TARGETS = [
  { name: 'Media Home', url: `${MEDIA_ORIGIN}/`, app: 'media' as const },
  {
    name: 'Media Article Detail',
    url: `${MEDIA_ORIGIN}/articles/seed-case-workout-pwa/`,
    app: 'media' as const,
  },
  { name: 'Media Search', url: `${MEDIA_ORIGIN}/search/`, app: 'media' as const },
  {
    name: 'Media Project Detail',
    url: `${MEDIA_ORIGIN}/projects/sports-ai/`,
    app: 'media' as const,
  },
  { name: 'Handbook Landing', url: `${HANDBOOK_ORIGIN}/`, app: 'handbook' as const },
  {
    name: 'Handbook Doc',
    url: `${HANDBOOK_ORIGIN}/engineering/web-development/pwa/`,
    app: 'handbook' as const,
  },
] as const;

test.describe('Automated WCAG 2.2 AA accessibility audit (@axe-core/playwright)', () => {
  for (const theme of THEMES) {
    for (const target of AUDIT_TARGETS) {
      test(`${target.name} (${theme} mode) has 0 critical/serious axe violations`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.addInitScript((selectedTheme: 'light' | 'dark') => {
          try {
            window.localStorage.setItem('zisso-theme', selectedTheme);
            window.localStorage.setItem('starlight-theme', selectedTheme);
          } catch {
            // Ignore storage errors if blocked.
          }
        }, theme);

        const response = await page.goto(target.url, { waitUntil: 'networkidle' });
        expect(response?.status(), `HTTP status for ${target.name}`).toBe(200);

        const activeTheme = await page.evaluate(() => document.documentElement.dataset.theme);
        expect(activeTheme, `Expected active data-theme="${theme}" on ${target.name}`).toBe(theme);

        const axeResults = await new AxeBuilder({ page }).withTags([...WCAG_TAGS]).analyze();

        const severeViolations = axeResults.violations.filter(
          (violation) => violation.impact === 'critical' || violation.impact === 'serious',
        );

        const formattedViolations = severeViolations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          helpUrl: violation.helpUrl,
          nodes: violation.nodes.map((node) => ({
            target: node.target,
            failureSummary: node.failureSummary,
          })),
        }));

        expect(
          formattedViolations,
          `Critical/serious axe violations on ${target.name} (${theme} mode)`,
        ).toEqual([]);
      });
    }
  }
});
