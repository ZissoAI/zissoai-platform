import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import {
  CONTENT_TYPES,
  HANDBOOK_DOC_TYPES,
  IMPLEMENTATION_FIELD_IDS,
  IMPLEMENTATION_LEVELS,
  TECHNICAL_TOPIC_IDS,
} from '@zissoai/content-schema';
import { buildPublicContentManifest } from './generate-content-manifest';

export const SCALE_FIXTURES_REL_DIR = '.tmp-scale-fixtures';
export const DEFAULT_ARTICLE_COUNT = 1000;
export const DEFAULT_DOC_COUNT = 5000;
const ARTICLES_PER_PAGE = 12;

const HANDBOOK_SECTIONS = [
  'getting-started',
  'ai-implementation',
  'agentic-engineering',
  'engineering',
  'security-privacy',
  'operations',
  'editorial',
  'decisions',
] as const;

export interface ScaleFixtureCliOptions {
  readonly articles: number;
  readonly docs: number;
  readonly clean: boolean;
  readonly benchmark: boolean;
  readonly help: boolean;
}

export interface MemorySnapshotMb {
  readonly rssMb: number;
  readonly heapTotalMb: number;
  readonly heapUsedMb: number;
  readonly externalMb: number;
}

export interface ScaleGenerationSummary {
  readonly outputDir: string;
  readonly articlesGenerated: number;
  readonly docsGenerated: number;
  readonly totalBytesWritten: number;
  readonly generationMs: number;
  readonly estimatedPaginationPages: number;
  readonly memoryAfterGeneration: MemorySnapshotMb;
  readonly manifestBenchmark?: {
    readonly durationMs: number;
    readonly manifestArticles: number;
    readonly manifestHandbookDocs: number;
    readonly manifestProjects: number;
    readonly serializedBytes: number;
    readonly memoryAfterManifest: MemorySnapshotMb;
  };
}

function toMb(bytes: number): number {
  return Math.round((bytes / (1024 * 1024)) * 100) / 100;
}

function captureMemoryMb(): MemorySnapshotMb {
  const usage = process.memoryUsage();
  return {
    rssMb: toMb(usage.rss),
    heapTotalMb: toMb(usage.heapTotal),
    heapUsedMb: toMb(usage.heapUsed),
    externalMb: toMb(usage.external),
  };
}

function parseNonNegativeInt(rawValue: string, flagName: string): number {
  if (!/^\d+$/.test(rawValue)) {
    throw new Error(`[scale-fixtures] Invalid integer for ${flagName}: "${rawValue}"`);
  }
  const parsed = Number.parseInt(rawValue, 10);
  if (!Number.isSafeInteger(parsed) || parsed < 0) {
    throw new Error(`[scale-fixtures] Out-of-range integer for ${flagName}: "${rawValue}"`);
  }
  return parsed;
}

export function parseCliArgs(argv: readonly string[]): ScaleFixtureCliOptions {
  let articles = DEFAULT_ARTICLE_COUNT;
  let docs = DEFAULT_DOC_COUNT;
  let clean = false;
  let benchmark = true;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? '';
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--clean') {
      clean = true;
    } else if (arg === '--benchmark') {
      benchmark = true;
    } else if (arg === '--no-benchmark') {
      benchmark = false;
    } else if (arg.startsWith('--articles=')) {
      articles = parseNonNegativeInt(arg.slice('--articles='.length), '--articles');
    } else if (arg === '--articles') {
      const next = argv[i + 1];
      if (!next) throw new Error('[scale-fixtures] Missing value for --articles');
      articles = parseNonNegativeInt(next, '--articles');
      i += 1;
    } else if (arg.startsWith('--docs=')) {
      docs = parseNonNegativeInt(arg.slice('--docs='.length), '--docs');
    } else if (arg === '--docs') {
      const next = argv[i + 1];
      if (!next) throw new Error('[scale-fixtures] Missing value for --docs');
      docs = parseNonNegativeInt(next, '--docs');
      i += 1;
    } else {
      throw new Error(`[scale-fixtures] Unknown argument: ${arg}`);
    }
  }

  return { articles, docs, clean, benchmark, help };
}

/**
 * Guarantees all generated scale fixtures stay strictly inside `<workspaceRoot>/.tmp-scale-fixtures`
 * and never touch `apps/*\/src/content/`.
 */
export function resolveIsolatedScaleDir(workspaceRoot: string): string {
  const root = resolve(workspaceRoot);
  const target = resolve(root, SCALE_FIXTURES_REL_DIR);
  const expectedPrefix = `${root}${sep}`;
  if (!target.startsWith(expectedPrefix) || target !== resolve(root, '.tmp-scale-fixtures')) {
    throw new Error(`[scale-fixtures] Refusing to write outside isolated directory: ${target}`);
  }
  return target;
}

export function cleanScaleFixtures(workspaceRoot: string): {
  readonly outputDir: string;
  readonly removed: boolean;
} {
  const outputDir = resolveIsolatedScaleDir(workspaceRoot);
  if (!existsSync(outputDir)) {
    return { outputDir, removed: false };
  }
  rmSync(outputDir, { recursive: true, force: true });
  return { outputDir, removed: true };
}

function padIndex(index: number): string {
  return String(index).padStart(4, '0');
}

function buildArticleDocument(
  index: number,
  docCount: number,
): {
  readonly relPath: string;
  readonly content: string;
} {
  const padded = padIndex(index);
  const id = `scale-article-${padded}`;
  const type = CONTENT_TYPES[index % CONTENT_TYPES.length] ?? 'case-study';
  const topicA = TECHNICAL_TOPIC_IDS[index % TECHNICAL_TOPIC_IDS.length] ?? 'ai-agents';
  const topicB = TECHNICAL_TOPIC_IDS[(index + 5) % TECHNICAL_TOPIC_IDS.length] ?? 'pwa';
  const field = IMPLEMENTATION_FIELD_IDS[index % IMPLEMENTATION_FIELD_IDS.length] ?? 'business';
  const level = IMPLEMENTATION_LEVELS[index % IMPLEMENTATION_LEVELS.length] ?? 'society';

  const dayOffset = index % 365;
  const publishedDate = new Date(Date.UTC(2026, 0, 1 + dayOffset)).toISOString();

  const handbookRefs: string[] = [];
  if (docCount > 0) {
    const docNum = (index % docCount) + 1;
    const section = HANDBOOK_SECTIONS[(docNum - 1) % HANDBOOK_SECTIONS.length] ?? 'engineering';
    handbookRefs.push(`${section}/scale-doc-${padIndex(docNum)}`);
  }

  const topicsYaml = topicA === topicB ? `  - ${topicA}` : `  - ${topicA}\n  - ${topicB}`;
  const refsYaml =
    handbookRefs.length > 0
      ? `handbookRefs:\n${handbookRefs.map((ref) => `  - ${ref}`).join('\n')}`
      : 'handbookRefs: []';

  const content = `---
id: ${id}
title: "【スケール検証 ${padded}】AI実装・ローカルAI・エージェント運用ベンチマーク記録"
description: "1,000記事・5,000文書規模のビルド・マニフェスト・ページネーション検証用の合成記事 #${padded}（本番公開対象外）。"
slug: ${id}
type: ${type}
topics:
${topicsYaml}
fields:
  - ${field}
implementationLevel: ${level}
authors:
  - zissoai-editorial
status: published
publishedAt: "${publishedDate}"
updatedAt: "${publishedDate}"
reviewedAt: "${publishedDate}"
featured: ${index <= 3 ? 'true' : 'false'}
language: ja
translationKey: ${id}
projectIds:
  - sports-ai
${refsYaml}
sources: []
aiAssistance:
  used: true
  description: "スケーラビリティ検証ハーネス（scripts/generate-scale-fixtures.ts）により自動生成された非本番フィクスチャ。"
reviewStatus: approved
dataClassification: public
---

## 概要（スケール検証 #${padded}）

この文書は \`MASTER_SPEC 16\` に基づくスケーラビリティ検証用の合成記事です。**AI実装**、**ローカルAI**、**エージェント**、**セキュリティ**、**PWA**、**Astro** 構成におけるビルド時間・メモリ消費・ページネーション負荷を計測します。

### 検証パラメータ

- 記事インデックス: \`${id}\`
- 技術トピック: \`${topicA}\`
- 実装段階: \`${level}\`
`;

  return {
    relPath: `articles/${id}.md`,
    content,
  };
}

function buildHandbookDocument(
  index: number,
  articleCount: number,
): {
  readonly relPath: string;
  readonly content: string;
} {
  const padded = padIndex(index);
  const section = HANDBOOK_SECTIONS[(index - 1) % HANDBOOK_SECTIONS.length] ?? 'engineering';
  const docId = `${section}/scale-doc-${padded}`;
  const docType = HANDBOOK_DOC_TYPES[index % HANDBOOK_DOC_TYPES.length] ?? 'reference';

  const relatedArticlesYaml =
    articleCount > 0
      ? `relatedArticles:\n  - scale-article-${padIndex(((index - 1) % articleCount) + 1)}`
      : 'relatedArticles: []';

  const content = `---
title: "【スケール検証 ${padded}】${section} 運用標準ベンチマーク文書"
description: "5,000文書規模のStarlightハンドブック・マニフェスト検証用の合成文書 #${padded}（本番公開対象外）。"
docId: ${docId}
draft: false
status: active
publicApproved: true
owner: engineering
documentType: ${docType}
reviewIntervalDays: 180
reviewedAt: "2026-12-01"
${relatedArticlesYaml}
relatedDocuments: []
relatedProjects:
  - sports-ai
dataClassification: public
---

## 標準項目 #${padded}

**ハンドブック** スケール検証用の合成文書（\`${docId}\`）です。**人工知能**・**AI実装**・**セキュリティ** に関する大規模ナレッジベースの生成時間とメモリ使用量を検証します。
`;

  return {
    relPath: `handbook/${docId}.md`,
    content,
  };
}

function runIsolatedManifestBenchmark(
  workspaceRoot: string,
): NonNullable<ScaleGenerationSummary['manifestBenchmark']> {
  const prevOverlayFlag = process.env.ZISSO_TEST_OVERLAY;
  const prevOverlayDir = process.env.CONTENT_FIXTURE_OVERLAY_DIR;

  try {
    process.env.ZISSO_TEST_OVERLAY = '1';
    process.env.CONTENT_FIXTURE_OVERLAY_DIR = SCALE_FIXTURES_REL_DIR;

    const start = performance.now();
    const { manifest } = buildPublicContentManifest(workspaceRoot);
    const serialized = JSON.stringify(manifest);
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    return {
      durationMs,
      manifestArticles: manifest.articles.length,
      manifestHandbookDocs: manifest.handbookDocs.length,
      manifestProjects: manifest.projects.length,
      serializedBytes: Buffer.byteLength(serialized, 'utf-8'),
      memoryAfterManifest: captureMemoryMb(),
    };
  } finally {
    if (prevOverlayFlag === undefined) {
      delete process.env.ZISSO_TEST_OVERLAY;
    } else {
      process.env.ZISSO_TEST_OVERLAY = prevOverlayFlag;
    }

    if (prevOverlayDir === undefined) {
      delete process.env.CONTENT_FIXTURE_OVERLAY_DIR;
    } else {
      process.env.CONTENT_FIXTURE_OVERLAY_DIR = prevOverlayDir;
    }
  }
}

export function generateScaleFixtures(
  workspaceRoot: string,
  options: { readonly articles: number; readonly docs: number; readonly benchmark: boolean },
): ScaleGenerationSummary {
  const outputDir = resolveIsolatedScaleDir(workspaceRoot);

  // Start from a clean isolated directory so previous runs never bleed into benchmarks.
  if (existsSync(outputDir)) {
    rmSync(outputDir, { recursive: true, force: true });
  }
  mkdirSync(resolve(outputDir, 'articles'), { recursive: true });
  mkdirSync(resolve(outputDir, 'handbook'), { recursive: true });

  const genStart = performance.now();
  let totalBytesWritten = 0;

  for (let i = 1; i <= options.articles; i += 1) {
    const doc = buildArticleDocument(i, options.docs);
    const fullPath = resolve(outputDir, doc.relPath);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, doc.content, 'utf-8');
    totalBytesWritten += Buffer.byteLength(doc.content, 'utf-8');
  }

  for (let i = 1; i <= options.docs; i += 1) {
    const doc = buildHandbookDocument(i, options.articles);
    const fullPath = resolve(outputDir, doc.relPath);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, doc.content, 'utf-8');
    totalBytesWritten += Buffer.byteLength(doc.content, 'utf-8');
  }

  const generationMs = Math.round((performance.now() - genStart) * 100) / 100;
  const memoryAfterGeneration = captureMemoryMb();

  const summary: ScaleGenerationSummary = {
    outputDir,
    articlesGenerated: options.articles,
    docsGenerated: options.docs,
    totalBytesWritten,
    generationMs,
    estimatedPaginationPages: Math.ceil(options.articles / ARTICLES_PER_PAGE),
    memoryAfterGeneration,
    ...(options.benchmark
      ? { manifestBenchmark: runIsolatedManifestBenchmark(workspaceRoot) }
      : {}),
  };

  return summary;
}

function printHelp(): void {
  console.log(`Usage: tsx scripts/generate-scale-fixtures.ts [options]

Isolated scalability fixture & benchmark harness (MASTER_SPEC 16).
Strictly writes inside gitignored "${SCALE_FIXTURES_REL_DIR}/" and NEVER modifies apps/*/src/content/.

Options:
  --articles=<N>   Number of synthetic articles to generate (default: ${DEFAULT_ARTICLE_COUNT})
  --docs=<N>       Number of synthetic handbook docs to generate (default: ${DEFAULT_DOC_COUNT})
  --benchmark      Run in-memory content manifest benchmark & memory snapshot (default: on)
  --no-benchmark   Skip the manifest benchmark step
  --clean          Remove "${SCALE_FIXTURES_REL_DIR}/" and exit
  -h, --help       Show this help message
`);
}

function runCli(): void {
  const workspaceRoot = resolve(import.meta.dirname, '..');
  const options = parseCliArgs(process.argv.slice(2));

  if (options.help) {
    printHelp();
    return;
  }

  if (options.clean) {
    const result = cleanScaleFixtures(workspaceRoot);
    console.log(
      result.removed
        ? `[scale-fixtures] Cleaned isolated directory: ${result.outputDir}`
        : `[scale-fixtures] Nothing to clean (already absent): ${result.outputDir}`,
    );
    return;
  }

  const summary = generateScaleFixtures(workspaceRoot, {
    articles: options.articles,
    docs: options.docs,
    benchmark: options.benchmark,
  });

  console.log(
    `[scale-fixtures] Generated ${summary.articlesGenerated} articles + ${summary.docsGenerated} handbook docs in ${summary.outputDir}`,
  );
  console.log(
    `[scale-fixtures] Disk: ${(summary.totalBytesWritten / 1024).toFixed(1)} KB | Generation: ${summary.generationMs} ms | Est. archive pages (${ARTICLES_PER_PAGE}/page): ${summary.estimatedPaginationPages}`,
  );
  console.log(
    `[scale-fixtures] Memory after generation: rss=${summary.memoryAfterGeneration.rssMb} MB, heapUsed=${summary.memoryAfterGeneration.heapUsedMb} MB, heapTotal=${summary.memoryAfterGeneration.heapTotalMb} MB`,
  );

  if (summary.manifestBenchmark) {
    const mb = summary.manifestBenchmark;
    console.log(
      `[scale-fixtures] Manifest benchmark: ${mb.durationMs} ms (articles=${mb.manifestArticles}, handbookDocs=${mb.manifestHandbookDocs}, projects=${mb.manifestProjects}, json=${(mb.serializedBytes / 1024).toFixed(1)} KB)`,
    );
    console.log(
      `[scale-fixtures] Memory after manifest: rss=${mb.memoryAfterManifest.rssMb} MB, heapUsed=${mb.memoryAfterManifest.heapUsedMb} MB, heapTotal=${mb.memoryAfterManifest.heapTotalMb} MB`,
    );
  }
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runCli();
}
