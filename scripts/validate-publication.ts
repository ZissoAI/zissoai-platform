import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { contentManifestSchema } from '@zissoai/content-schema';
import { isPublishableArticle, isPublishableHandbookDoc } from '@zissoai/shared-utils';
import {
  resolveOverlayDir,
  scanArticlesFromDir,
  scanHandbookDocsFromDir,
} from './generate-content-manifest';
import { SCRIPT_HASH_PLACEHOLDER } from './generate-csp-headers';

const SENTINEL_TOKENS = [
  'ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK',
  'seed-draft-sentinel',
  'draft-sentinel',
] as const;

const VERIFICATION_SEED_PUBLISHED_SLUGS = [
  'seed-case-workout-pwa',
  'seed-insight-astro-handbook',
  'seed-research-local-ai-security',
] as const;

const OVERLAY_FIXTURE_REL_PATH = 'tests/fixtures/verification-seed';

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
  '.xml',
  '.txt',
  '.md',
  '.mdx',
  '.css',
  '.svg',
  '.map',
]);

const PAGEFIND_BINARY_EXTENSIONS = new Set([
  '.pf_fragment',
  '.pf_index',
  '.pf_filter',
  '.pf_meta',
  '.pagefind',
]);

interface UnpublishableInventory {
  readonly draftArticleSlugs: readonly string[];
  readonly unapprovedHandbookIds: readonly string[];
}

interface ScanFailure {
  readonly file: string;
  readonly reason: string;
}

interface CompiledTokenMatcher {
  readonly token: string;
  readonly regex: RegExp;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function compileSlugMatchers(slugs: readonly string[]): CompiledTokenMatcher[] {
  return slugs.map((slug) => ({
    token: slug,
    regex: new RegExp(`(?<![a-z0-9-])${escapeRegExp(slug)}(?![a-z0-9-])`),
  }));
}

function compileHandbookDocMatchers(docIds: readonly string[]): CompiledTokenMatcher[] {
  return docIds.map((docId) => {
    const escaped = escapeRegExp(docId);
    if (docId.includes('/')) {
      // Multi-segment IDs (e.g., "engineering/principles") use strict path boundaries so
      // distinct IDs like "agentic-engineering/principles" do not false-positive.
      return {
        token: docId,
        regex: new RegExp(`(?<![a-z0-9-/])${escaped}(?![a-z0-9-/])`),
      };
    }
    // Single-segment section root IDs (e.g., "decisions", "changelog") match route/JSON
    // references rather than ordinary prose words appearing in section overview cards.
    return {
      token: docId,
      regex: new RegExp(
        `(?:(?<![a-z0-9-])/${escaped}/(?![a-z0-9-])|"(?:url|id|docId)"\\s*:\\s*"/?${escaped}/?")`,
      ),
    };
  });
}

function walkAllFiles(dirPath: string): string[] {
  if (!existsSync(dirPath)) return [];
  const results: string[] = [];

  const walk = (currentDir: string): void => {
    const entries = readdirSync(currentDir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      const fullPath = resolve(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        results.push(fullPath);
      }
    }
  };

  walk(dirPath);
  return results;
}

function isGzipBuffer(buf: Buffer): boolean {
  return buf.length >= 2 && buf[0] === 0x1f && buf[1] === 0x8b;
}

function readSearchableText(filePath: string): {
  readonly text: string;
  readonly isPagefindGzip: boolean;
} {
  const ext = extname(filePath).toLowerCase();
  const baseName = filePath.split('/').pop() ?? '';
  const raw = readFileSync(filePath);

  if (PAGEFIND_BINARY_EXTENSIONS.has(ext) && isGzipBuffer(raw)) {
    const decompressed = gunzipSync(raw).toString('utf-8');
    // Pagefind inserts U+200B zero-width spaces for Japanese token segmentation.
    const normalized = decompressed.replaceAll('\u200b', '');
    return {
      text: `${decompressed}\n${normalized}`,
      isPagefindGzip: true,
    };
  }

  if (TEXT_EXTENSIONS.has(ext) || baseName === '_headers' || baseName === '_redirects') {
    return {
      text: raw.toString('utf-8'),
      isPagefindGzip: false,
    };
  }

  return {
    text: raw.toString('utf-8'),
    isPagefindGzip: false,
  };
}

function discoverUnpublishableInventory(
  workspaceRoot: string,
  overlayDir: string | null,
): UnpublishableInventory {
  const baseArticles = scanArticlesFromDir(
    resolve(workspaceRoot, 'apps/media/src/content/articles'),
    'base',
  );
  const overlayArticles = overlayDir
    ? scanArticlesFromDir(resolve(overlayDir, 'articles'), 'overlay')
    : [];

  const effectiveArticles = new Map<string, { slug: string; publishable: boolean }>();
  for (const article of [...baseArticles, ...overlayArticles]) {
    effectiveArticles.set(article.data.id, {
      slug: article.data.slug,
      publishable: isPublishableArticle(article.data),
    });
  }

  const draftArticleSlugs = Array.from(effectiveArticles.values())
    .filter((entry) => !entry.publishable)
    .map((entry) => entry.slug)
    .sort((a, b) => a.localeCompare(b));

  const baseDocs = scanHandbookDocsFromDir(
    resolve(workspaceRoot, 'apps/handbook/src/content/docs'),
    'base',
  );
  const overlayDocs = overlayDir
    ? scanHandbookDocsFromDir(resolve(overlayDir, 'handbook'), 'overlay')
    : [];

  const effectiveDocs = new Map<string, { id: string; publishable: boolean }>();
  for (const doc of [...baseDocs, ...overlayDocs]) {
    effectiveDocs.set(doc.id, {
      id: doc.id,
      publishable: isPublishableHandbookDoc({
        status: doc.data.status,
        publicApproved: doc.data.publicApproved,
        draft: doc.draft,
      }),
    });
  }

  const unapprovedHandbookIds = Array.from(effectiveDocs.values())
    .filter((entry) => !entry.publishable)
    .map((entry) => entry.id)
    .sort((a, b) => a.localeCompare(b));

  return { draftArticleSlugs, unapprovedHandbookIds };
}

function verifyHeadersFile(workspaceRoot: string, app: 'media' | 'handbook'): ScanFailure[] {
  const failures: ScanFailure[] = [];
  const headersPath = resolve(workspaceRoot, `apps/${app}/dist/_headers`);
  const relPath = relative(workspaceRoot, headersPath);

  if (!existsSync(headersPath)) {
    failures.push({ file: relPath, reason: 'Missing built dist/_headers file' });
    return failures;
  }

  const content = readFileSync(headersPath, 'utf-8');
  if (content.includes(SCRIPT_HASH_PLACEHOLDER)) {
    failures.push({
      file: relPath,
      reason: `Unresolved ${SCRIPT_HASH_PLACEHOLDER} placeholder found in built _headers`,
    });
  }

  const cspLine = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.toLowerCase().startsWith('content-security-policy:'));

  if (!cspLine) {
    failures.push({ file: relPath, reason: 'Missing Content-Security-Policy header' });
    return failures;
  }

  const scriptSrcMatch = /script-src\s+([^;]+)/i.exec(cspLine);
  const scriptSrc = scriptSrcMatch?.[1] ?? '';

  if (!/'sha256-[A-Za-z0-9+/=]+'/.test(scriptSrc)) {
    failures.push({
      file: relPath,
      reason: 'CSP script-src does not contain resolved sha256- inline script hashes',
    });
  }

  if (scriptSrc.includes("'unsafe-inline'")) {
    failures.push({
      file: relPath,
      reason: "CSP script-src must not contain 'unsafe-inline'",
    });
  }

  return failures;
}

function verifyPagefindFragments(
  workspaceRoot: string,
  app: 'media' | 'handbook',
  options: {
    readonly sentinels: readonly string[];
    readonly draftSlugMatchers: readonly CompiledTokenMatcher[];
    readonly unapprovedDocUrls: ReadonlySet<string>;
    readonly unapprovedDocMatchers: readonly CompiledTokenMatcher[];
    readonly expectedUrls: readonly string[];
  },
): { failures: ScanFailure[]; fragmentCount: number } {
  const failures: ScanFailure[] = [];
  const fragmentDir = resolve(workspaceRoot, `apps/${app}/dist/pagefind/fragment`);

  if (!existsSync(fragmentDir)) {
    failures.push({
      file: relative(workspaceRoot, fragmentDir),
      reason: 'Missing Pagefind fragment directory in dist/pagefind/fragment',
    });
    return { failures, fragmentCount: 0 };
  }

  const fragmentFiles = walkAllFiles(fragmentDir).filter((f) => f.endsWith('.pf_fragment'));
  const indexedUrls = new Set<string>();

  for (const fragPath of fragmentFiles) {
    const relPath = relative(workspaceRoot, fragPath);
    const buf = readFileSync(fragPath);
    if (!isGzipBuffer(buf)) continue;

    const decompressed = gunzipSync(buf).toString('utf-8');
    const jsonStart = decompressed.indexOf('{');
    if (jsonStart === -1) continue;

    const parsed = JSON.parse(decompressed.slice(jsonStart)) as {
      url?: string;
      content?: string;
      meta?: Record<string, string>;
    };

    const url = typeof parsed.url === 'string' ? parsed.url : '';
    if (url) {
      indexedUrls.add(url);
      if (options.unapprovedDocUrls.has(url)) {
        failures.push({
          file: relPath,
          reason: `Unapproved handbook URL "${url}" is indexed in Pagefind`,
        });
      }
    }

    const searchable = [
      url,
      (parsed.content ?? '').replaceAll('\u200b', ''),
      JSON.stringify(parsed.meta ?? {}),
    ].join('\n');

    for (const token of options.sentinels) {
      if (searchable.includes(token)) {
        failures.push({
          file: relPath,
          reason: `Forbidden sentinel token "${token}" found in Pagefind fragment (${url})`,
        });
      }
    }

    for (const matcher of options.draftSlugMatchers) {
      if (matcher.regex.test(searchable)) {
        failures.push({
          file: relPath,
          reason: `Forbidden draft article slug "${matcher.token}" found in Pagefind fragment (${url})`,
        });
      }
    }

    for (const matcher of options.unapprovedDocMatchers) {
      if (matcher.regex.test(searchable)) {
        failures.push({
          file: relPath,
          reason: `Unapproved handbook docId "${matcher.token}" found in Pagefind fragment (${url})`,
        });
      }
    }
  }

  for (const expectedUrl of options.expectedUrls) {
    if (!indexedUrls.has(expectedUrl)) {
      failures.push({
        file: relative(workspaceRoot, fragmentDir),
        reason: `Expected published verification URL "${expectedUrl}" not found in Pagefind fragments`,
      });
    }
  }

  return { failures, fragmentCount: fragmentFiles.length };
}

interface AuditSummary {
  readonly label: string;
  readonly filesScanned: number;
  readonly pagefindFilesScanned: number;
  readonly mediaFragments: number;
  readonly handbookFragments: number;
  readonly draftArticlesChecked: number;
  readonly unapprovedDocsChecked: number;
  readonly failures: readonly ScanFailure[];
}

function auditBuildOutputs(
  workspaceRoot: string,
  options: {
    readonly label: string;
    readonly overlayDir: string | null;
    readonly expectCleanStandardBuild: boolean;
  },
): AuditSummary {
  const failures: ScanFailure[] = [];
  const inventory = discoverUnpublishableInventory(workspaceRoot, options.overlayDir);
  const draftSlugMatchers = compileSlugMatchers(inventory.draftArticleSlugs);
  const unapprovedDocMatchers = compileHandbookDocMatchers(inventory.unapprovedHandbookIds);
  const draftSlugSet = new Set(inventory.draftArticleSlugs);
  const unapprovedDocSet = new Set(inventory.unapprovedHandbookIds);
  const unapprovedDocUrlSet = new Set(inventory.unapprovedHandbookIds.map((id) => `/${id}/`));

  const mediaDist = resolve(workspaceRoot, 'apps/media/dist');
  const handbookDist = resolve(workspaceRoot, 'apps/handbook/dist');
  const manifestPath = resolve(workspaceRoot, '.cache/content-manifest.json');

  for (const requiredPath of [mediaDist, handbookDist, manifestPath]) {
    if (!existsSync(requiredPath)) {
      failures.push({
        file: relative(workspaceRoot, requiredPath),
        reason: 'Required build artifact missing; run `pnpm build` first.',
      });
    }
  }

  if (failures.length > 0) {
    return {
      label: options.label,
      filesScanned: 0,
      pagefindFilesScanned: 0,
      mediaFragments: 0,
      handbookFragments: 0,
      draftArticlesChecked: inventory.draftArticleSlugs.length,
      unapprovedDocsChecked: inventory.unapprovedHandbookIds.length,
      failures,
    };
  }

  // 1. Verify resolved CSP SHA-256 headers in both apps
  failures.push(...verifyHeadersFile(workspaceRoot, 'media'));
  failures.push(...verifyHeadersFile(workspaceRoot, 'handbook'));

  // 2. Verify no draft route files were generated
  for (const slug of inventory.draftArticleSlugs) {
    const leakedRoute = resolve(mediaDist, `articles/${slug}/index.html`);
    if (existsSync(leakedRoute)) {
      failures.push({
        file: relative(workspaceRoot, leakedRoute),
        reason: `Draft article route was emitted for slug "${slug}"`,
      });
    }
  }

  for (const docId of inventory.unapprovedHandbookIds) {
    const leakedRoute = resolve(handbookDist, `${docId}/index.html`);
    if (existsSync(leakedRoute)) {
      failures.push({
        file: relative(workspaceRoot, leakedRoute),
        reason: `Unapproved handbook route was emitted for docId "${docId}"`,
      });
    }
  }

  // 3. Validate & scan .cache/content-manifest.json (both structured schema & raw text)
  let filesScanned = 0;
  let pagefindFilesScanned = 0;

  const manifestText = readFileSync(manifestPath, 'utf-8');
  filesScanned += 1;

  for (const token of [
    ...SENTINEL_TOKENS,
    ...(options.expectCleanStandardBuild ? VERIFICATION_SEED_PUBLISHED_SLUGS : []),
  ]) {
    if (manifestText.includes(token)) {
      failures.push({
        file: '.cache/content-manifest.json',
        reason: `Forbidden token "${token}" leaked into content manifest`,
      });
    }
  }

  const parsedManifest = contentManifestSchema.parse(JSON.parse(manifestText));
  for (const article of parsedManifest.articles) {
    if (draftSlugSet.has(article.slug)) {
      failures.push({
        file: '.cache/content-manifest.json',
        reason: `Draft article slug "${article.slug}" present in manifest.articles`,
      });
    }
    for (const ref of article.handbookRefs) {
      if (unapprovedDocSet.has(ref)) {
        failures.push({
          file: '.cache/content-manifest.json',
          reason: `Unapproved handbook doc "${ref}" present in article "${article.id}" handbookRefs`,
        });
      }
    }
  }

  for (const doc of parsedManifest.handbookDocs) {
    if (unapprovedDocSet.has(doc.id)) {
      failures.push({
        file: '.cache/content-manifest.json',
        reason: `Unapproved handbook doc "${doc.id}" present in manifest.handbookDocs`,
      });
    }
    for (const relDoc of doc.relatedDocuments) {
      if (unapprovedDocSet.has(relDoc)) {
        failures.push({
          file: '.cache/content-manifest.json',
          reason: `Unapproved handbook doc "${relDoc}" present in doc "${doc.id}" relatedDocuments`,
        });
      }
    }
  }

  for (const project of parsedManifest.projects) {
    for (const ref of project.handbookRefs) {
      if (unapprovedDocSet.has(ref)) {
        failures.push({
          file: '.cache/content-manifest.json',
          reason: `Unapproved handbook doc "${ref}" present in project "${project.id}" handbookRefs`,
        });
      }
    }
  }

  // 4. Scan EVERY file in apps/media/dist
  const mediaFiles = walkAllFiles(mediaDist);
  const mediaExactForbidden = [
    ...SENTINEL_TOKENS,
    'docs/orchestration/',
    ...(options.expectCleanStandardBuild ? VERIFICATION_SEED_PUBLISHED_SLUGS : []),
  ];

  for (const filePath of mediaFiles) {
    const relPath = relative(workspaceRoot, filePath);
    filesScanned += 1;

    if (filePath.endsWith('.map')) {
      failures.push({
        file: relPath,
        reason: 'Source map (.map) is forbidden in production dist/',
      });
      continue;
    }

    const { text, isPagefindGzip } = readSearchableText(filePath);
    if (isPagefindGzip) pagefindFilesScanned += 1;

    for (const token of mediaExactForbidden) {
      if (text.includes(token)) {
        failures.push({
          file: relPath,
          reason: `Forbidden sentinel/internal token "${token}" found in Media build output`,
        });
      }
    }

    for (const matcher of draftSlugMatchers) {
      if (matcher.regex.test(text)) {
        failures.push({
          file: relPath,
          reason: `Forbidden draft article slug "${matcher.token}" found in Media build output`,
        });
      }
    }

    // Structured feeds/manifests in Media must not contain unapproved handbook doc IDs
    const isMediaStructuredFeed =
      relPath.endsWith('content-manifest.json') ||
      relPath.endsWith('llms.txt') ||
      relPath.endsWith('rss.xml') ||
      relPath.includes('/sitemap');

    if (isMediaStructuredFeed) {
      for (const matcher of unapprovedDocMatchers) {
        if (matcher.regex.test(text)) {
          failures.push({
            file: relPath,
            reason: `Unapproved handbook docId "${matcher.token}" leaked into Media structured feed`,
          });
        }
      }
    }
  }

  // 5. Scan EVERY file in apps/handbook/dist
  const handbookFiles = walkAllFiles(handbookDist);
  const handbookExactForbidden = [
    ...SENTINEL_TOKENS,
    'docs/orchestration/',
    ...(options.expectCleanStandardBuild ? VERIFICATION_SEED_PUBLISHED_SLUGS : []),
  ];

  for (const filePath of handbookFiles) {
    const relPath = relative(workspaceRoot, filePath);
    filesScanned += 1;

    if (filePath.endsWith('.map')) {
      failures.push({
        file: relPath,
        reason: 'Source map (.map) is forbidden in production dist/',
      });
      continue;
    }

    const { text, isPagefindGzip } = readSearchableText(filePath);
    if (isPagefindGzip) pagefindFilesScanned += 1;

    for (const token of handbookExactForbidden) {
      if (text.includes(token)) {
        failures.push({
          file: relPath,
          reason: `Forbidden sentinel/internal token "${token}" found in Handbook build output`,
        });
      }
    }

    for (const matcher of draftSlugMatchers) {
      if (matcher.regex.test(text)) {
        failures.push({
          file: relPath,
          reason: `Forbidden draft article slug "${matcher.token}" found in Handbook build output`,
        });
      }
    }

    for (const matcher of unapprovedDocMatchers) {
      if (matcher.regex.test(text)) {
        failures.push({
          file: relPath,
          reason: `Unapproved handbook docId "${matcher.token}" found in Handbook build output`,
        });
      }
    }
  }

  // 6. Verify Pagefind indexed fragments directly (both sites)
  const mediaPagefind = verifyPagefindFragments(workspaceRoot, 'media', {
    sentinels: SENTINEL_TOKENS,
    draftSlugMatchers,
    unapprovedDocUrls: new Set(),
    unapprovedDocMatchers: [],
    expectedUrls: options.overlayDir ? ['/articles/seed-case-workout-pwa/'] : [],
  });
  failures.push(...mediaPagefind.failures);

  const handbookPagefind = verifyPagefindFragments(workspaceRoot, 'handbook', {
    sentinels: SENTINEL_TOKENS,
    draftSlugMatchers,
    unapprovedDocUrls: unapprovedDocUrlSet,
    unapprovedDocMatchers,
    expectedUrls: options.overlayDir ? ['/engineering/web-development/pwa/'] : [],
  });
  failures.push(...handbookPagefind.failures);

  return {
    label: options.label,
    filesScanned,
    pagefindFilesScanned,
    mediaFragments: mediaPagefind.fragmentCount,
    handbookFragments: handbookPagefind.fragmentCount,
    draftArticlesChecked: inventory.draftArticleSlugs.length,
    unapprovedDocsChecked: inventory.unapprovedHandbookIds.length,
    failures,
  };
}

function verifyOverlayGuardEnforcement(workspaceRoot: string): void {
  const prevOverlayDir = process.env.CONTENT_FIXTURE_OVERLAY_DIR;
  const prevTestOverlay = process.env.ZISSO_TEST_OVERLAY;

  let rejected = false;
  try {
    process.env.CONTENT_FIXTURE_OVERLAY_DIR = OVERLAY_FIXTURE_REL_PATH;
    delete process.env.ZISSO_TEST_OVERLAY;
    resolveOverlayDir(workspaceRoot);
  } catch {
    rejected = true;
  } finally {
    if (prevOverlayDir === undefined) {
      delete process.env.CONTENT_FIXTURE_OVERLAY_DIR;
    } else {
      process.env.CONTENT_FIXTURE_OVERLAY_DIR = prevOverlayDir;
    }
    if (prevTestOverlay === undefined) {
      delete process.env.ZISSO_TEST_OVERLAY;
    } else {
      process.env.ZISSO_TEST_OVERLAY = prevTestOverlay;
    }
  }

  if (!rejected) {
    throw new Error(
      '[validate:publication] ERROR: resolveOverlayDir failed to reject unguarded CONTENT_FIXTURE_OVERLAY_DIR.',
    );
  }
}

function runPnpmBuild(
  workspaceRoot: string,
  envOverrides: Record<string, string | undefined>,
): void {
  const childEnv: NodeJS.ProcessEnv = { ...process.env };
  for (const [key, value] of Object.entries(envOverrides)) {
    if (value === undefined) {
      delete childEnv[key];
    } else {
      childEnv[key] = value;
    }
  }

  const result = spawnSync('pnpm', ['build'], {
    cwd: workspaceRoot,
    env: childEnv,
    stdio: 'pipe',
    encoding: 'utf-8',
  });

  if (result.status !== 0) {
    const combined = [result.stdout, result.stderr].filter(Boolean).join('\n');
    throw new Error(
      `[validate:publication] pnpm build failed (exit ${String(result.status)}):\n${combined}`,
    );
  }
}

function printSummary(summary: AuditSummary): void {
  console.log(
    `[validate:publication] ${summary.label}: scanned ${summary.filesScanned} files (${summary.pagefindFilesScanned} decompressed Pagefind binaries, fragments media=${summary.mediaFragments} handbook=${summary.handbookFragments}), checked ${summary.draftArticlesChecked} draft article(s) + ${summary.unapprovedDocsChecked} unapproved handbook doc(s) + ${SENTINEL_TOKENS.length} sentinel token(s) -> ${summary.failures.length} violation(s).`,
  );
}

function runCli(): void {
  const workspaceRoot = resolve(import.meta.dirname, '..');
  const args = new Set(process.argv.slice(2));
  const currentOnly = args.has('--current-only') || args.has('--skip-overlay');

  // Guard 1: Refuse unguarded overlay environment variables
  if (process.env.CONTENT_FIXTURE_OVERLAY_DIR && process.env.ZISSO_TEST_OVERLAY !== '1') {
    console.error(
      '[validate:publication] ERROR: CONTENT_FIXTURE_OVERLAY_DIR is forbidden unless ZISSO_TEST_OVERLAY=1.',
    );
    process.exit(1);
  }

  // Guard 2: Actively verify overlay guard rejects unguarded invocations
  verifyOverlayGuardEnforcement(workspaceRoot);
  console.log('[validate:publication] Overlay safety guard verified.');

  const allFailures: ScanFailure[] = [];

  if (currentOnly) {
    const activeOverlayDir = resolveOverlayDir(workspaceRoot);
    const currentSummary = auditBuildOutputs(workspaceRoot, {
      label: activeOverlayDir ? 'Current overlay build' : 'Current standard build',
      overlayDir: activeOverlayDir,
      expectCleanStandardBuild: activeOverlayDir === null,
    });
    printSummary(currentSummary);
    allFailures.push(...currentSummary.failures);
  } else {
    // Phase A: Audit standard production build outputs
    const standardSummary = auditBuildOutputs(workspaceRoot, {
      label: 'Standard build',
      overlayDir: null,
      expectCleanStandardBuild: true,
    });
    printSummary(standardSummary);
    allFailures.push(...standardSummary.failures);

    // Phase B: Run verification-seed overlay build (includes ZISSO_DRAFT_SENTINEL_DO_NOT_LEAK draft fixtures)
    // and always restore clean standard production build state in `finally`.
    const overlayDir = resolve(workspaceRoot, OVERLAY_FIXTURE_REL_PATH);
    if (!existsSync(overlayDir)) {
      allFailures.push({
        file: OVERLAY_FIXTURE_REL_PATH,
        reason: 'Missing verification-seed fixture directory for sentinel test',
      });
    } else {
      try {
        console.log(
          `[validate:publication] Running overlay sentinel build (${OVERLAY_FIXTURE_REL_PATH})...`,
        );
        runPnpmBuild(workspaceRoot, {
          ZISSO_TEST_OVERLAY: '1',
          CONTENT_FIXTURE_OVERLAY_DIR: OVERLAY_FIXTURE_REL_PATH,
        });

        const overlaySummary = auditBuildOutputs(workspaceRoot, {
          label: 'Overlay sentinel build',
          overlayDir,
          expectCleanStandardBuild: false,
        });
        printSummary(overlaySummary);
        allFailures.push(...overlaySummary.failures);
      } finally {
        console.log('[validate:publication] Restoring clean standard build state...');
        runPnpmBuild(workspaceRoot, {
          ZISSO_TEST_OVERLAY: undefined,
          CONTENT_FIXTURE_OVERLAY_DIR: undefined,
        });

        const postRestoreSummary = auditBuildOutputs(workspaceRoot, {
          label: 'Post-restore standard build',
          overlayDir: null,
          expectCleanStandardBuild: true,
        });
        printSummary(postRestoreSummary);
        allFailures.push(...postRestoreSummary.failures);
      }
    }
  }

  if (allFailures.length > 0) {
    console.error(`[validate:publication] FAILED with ${allFailures.length} violation(s):`);
    for (const failure of allFailures) {
      console.error(`  - ${failure.file}: ${failure.reason}`);
    }
    process.exit(1);
  }

  console.log(
    '[validate:publication] PASS: 0 draft/sentinel leakages, 0 source maps, resolved SHA-256 CSP headers, clean standard build state verified.',
  );
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runCli();
}
