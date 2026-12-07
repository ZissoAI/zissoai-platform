import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { env } from 'node:process';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import { SITE_CONFIG, getHandbookOrigin } from '@zissoai/site-config';

const docsRoot = resolve(import.meta.dirname, 'src/content/docs');
const overlayDirEnv = env.CONTENT_FIXTURE_OVERLAY_DIR;
if (overlayDirEnv && env.ZISSO_TEST_OVERLAY !== '1') {
  throw new Error('CONTENT_FIXTURE_OVERLAY_DIR is forbidden unless ZISSO_TEST_OVERLAY=1');
}
const overlayHandbookRoot =
  env.ZISSO_TEST_OVERLAY === '1' && overlayDirEnv
    ? resolve(import.meta.dirname, '../..', overlayDirEnv, 'handbook')
    : null;

/**
 * Canonical 18-section Handbook IA order (docs/architecture/information-architecture.md Sec 3.1).
 * Sections are included in the public Starlight sidebar ONLY when they contain at least one
 * publishable (non-draft, approved) document (MASTER_SPEC Sec 10).
 */
const HANDBOOK_SIDEBAR_SECTIONS = [
  { directory: 'getting-started', label: 'はじめに', labelEn: 'Getting Started' },
  { directory: 'company', label: '理念と組織', labelEn: 'Company' },
  { directory: 'ai-implementation', label: 'AI実装方法論', labelEn: 'AI Implementation' },
  {
    directory: 'agentic-engineering',
    label: 'Agentic Engineering',
    labelEn: 'Agentic Engineering',
  },
  { directory: 'engineering', label: 'エンジニアリング', labelEn: 'Engineering' },
  { directory: 'product', label: 'プロダクト', labelEn: 'Product' },
  { directory: 'design', label: 'デザイン', labelEn: 'Design' },
  { directory: 'research', label: 'リサーチ', labelEn: 'Research' },
  { directory: 'editorial', label: '編集方針', labelEn: 'Editorial' },
  {
    directory: 'security-privacy',
    label: 'セキュリティ・プライバシー',
    labelEn: 'Security & Privacy',
  },
  { directory: 'operations', label: 'オペレーション', labelEn: 'Operations' },
  { directory: 'business', label: 'ビジネス', labelEn: 'Business' },
  { directory: 'community', label: 'コミュニティ', labelEn: 'Community' },
  { directory: 'education', label: '教育', labelEn: 'Education' },
  { directory: 'social-implementation', label: '社会実装', labelEn: 'Social Implementation' },
  { directory: 'governance', label: 'ガバナンス', labelEn: 'Governance' },
  { directory: 'decisions', label: '意思決定記録', labelEn: 'Decisions' },
  { directory: 'changelog', label: '更新履歴', labelEn: 'Changelog' },
];

/**
 * Checks whether a Markdown/MDX document's frontmatter satisfies the Handbook publication
 * boundary (`isPublishableHandbookDoc` contract in ADR-0006 / MASTER_SPEC 11.3).
 */
function isPublishableDocFile(filePath) {
  const raw = readFileSync(filePath, 'utf-8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return false;

  const frontmatter = match[1];
  const draftMatch = frontmatter.match(/^draft:\s*(true|false)(?:\s+#.*)?\s*$/m);
  if (draftMatch?.[1] === 'true') return false;

  const statusMatch = frontmatter.match(/^status:\s*['"]?([a-z-]+)['"]?(?:\s+#.*)?\s*$/m);
  const status = statusMatch?.[1] ?? 'draft';
  if (status === 'draft') return false;

  if (status === 'proposed') {
    const approvedMatch = frontmatter.match(/^publicApproved:\s*(true|false)(?:\s+#.*)?\s*$/m);
    return approvedMatch?.[1] === 'true';
  }

  return status === 'active' || status === 'deprecated' || status === 'archived';
}

function hasPublishableDocs(dirPath) {
  if (!existsSync(dirPath)) return false;
  const entries = readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);
    if (entry.isDirectory()) {
      if (hasPublishableDocs(fullPath)) return true;
    } else if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      if (isPublishableDocFile(fullPath)) return true;
    }
  }
  return false;
}

const activeSidebar = HANDBOOK_SIDEBAR_SECTIONS.filter(
  (section) =>
    hasPublishableDocs(resolve(docsRoot, section.directory)) ||
    (overlayHandbookRoot !== null &&
      hasPublishableDocs(resolve(overlayHandbookRoot, section.directory))),
).map((section) => ({
  label: section.label,
  translations: { en: section.labelEn },
  items: [{ autogenerate: { directory: section.directory } }],
}));

const sidebarItems = [
  {
    label: 'ハンドブック概要',
    translations: { en: 'Handbook Overview' },
    link: '/',
  },
  ...activeSidebar,
];

const locales = {
  root: {
    label: '日本語',
    lang: 'ja',
  },
  ...(hasPublishableDocs(resolve(docsRoot, 'en'))
    ? {
        en: {
          label: 'English',
          lang: 'en',
        },
      }
    : {}),
};

const editLinkBaseUrl =
  env.PUBLIC_HANDBOOK_EDIT_BASE_URL || SITE_CONFIG.repository.handbookEditBaseUrl;

export default defineConfig({
  site: getHandbookOrigin(),
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  integrations: [
    starlight({
      title: 'ZissoAI Handbook',
      description:
        'ZissoAIの理念・AI実装方法論・Agentic Engineering・エンジニアリング標準・セキュリティ・編集方針を公開するハンドブック',
      defaultLocale: 'root',
      locales,
      lastUpdated: true,
      pagination: true,
      pagefind: true,
      credits: false,
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 3,
      },
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: SITE_CONFIG.repository.repoUrl,
        },
      ],
      ...(editLinkBaseUrl ? { editLink: { baseUrl: editLinkBaseUrl } } : {}),
      sidebar: sidebarItems,
      components: {
        SiteTitle: './src/components/starlight/SiteTitle.astro',
        Header: './src/components/starlight/Header.astro',
        MobileMenuFooter: './src/components/starlight/MobileMenuFooter.astro',
        MarkdownContent: './src/components/starlight/MarkdownContent.astro',
        Footer: './src/components/starlight/Footer.astro',
      },
      customCss: ['./src/styles/custom.css'],
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      sourcemap: false,
    },
  },
  server: {
    port: 4322,
  },
});
