import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';
import {
  articleFrontmatterSchema,
  authorSchema,
  projectSchema,
  taxonomyItemSchema,
  type AnnouncementEntry,
  type ArticleFrontmatter,
  type AuthorEntry,
  type ContentType,
  type ImplementationLevel,
  type ManifestHandbookDoc,
  type ProjectEntry,
  type ProjectLifecycleStatus,
  type SupportedLanguage,
  type TaxonomyItem,
} from '@zissoai/content-schema';
import {
  calculateReadingTime,
  ensureTrailingSlashPath,
  isPublishableArticle,
  isPublishableProject,
} from '@zissoai/shared-utils';

export interface ArticleHeading {
  readonly depth: number;
  readonly slug: string;
  readonly text: string;
}

export interface MediaArticle {
  readonly id: string;
  readonly slug: string;
  readonly data: ArticleFrontmatter;
  readonly body: string;
  readonly readingTimeMinutes: number;
  readonly href: string;
  readonly source: 'collection' | 'overlay';
  readonly collectionEntry?: CollectionEntry<'articles'>;
  readonly renderedOverlayHtml?: string;
  readonly overlayHeadings?: readonly ArticleHeading[];
}

export interface MediaProject {
  readonly id: string;
  readonly slug: string;
  readonly data: ProjectEntry;
  readonly href: string;
  readonly source: 'collection' | 'overlay';
}

export interface TaxonomyWithCount {
  readonly item: TaxonomyItem;
  readonly count: number;
  readonly href: string;
}

const CONTENT_TYPE_LABELS_JA: Record<ContentType, string> = {
  news: 'ニュース',
  insight: '技術解説・考察',
  'case-study': '実装事例',
  tutorial: '実装手順',
  research: '研究・論文解説',
  experiment: '実験・検証',
  interview: 'インタビュー',
  opinion: '論考',
  review: '製品・サービス評価',
  announcement: 'お知らせ',
};

const IMPLEMENTATION_LEVEL_LABELS_JA: Record<ImplementationLevel, string> = {
  life: 'Level 1: AI for Life',
  society: 'Level 2: AI for Society',
  humanity: 'Level 3: AI for Humanity',
};

const PROJECT_STATUS_LABELS_JA: Record<ProjectLifecycleStatus, string> = {
  concept: 'Concept（構想）',
  research: 'Research（研究）',
  prototype: 'Prototype（試作）',
  alpha: 'Alpha（アルファ版）',
  beta: 'Beta（ベータ版）',
  production: 'Production（本番運用）',
  archived: 'Archived（アーカイブ）',
};

const EVIDENCE_LEVEL_LABELS_JA: Record<NonNullable<ArticleFrontmatter['evidenceLevel']>, string> = {
  'primary-implementation': '一次実装検証',
  experiment: '実験・検証',
  'literature-review': '文献・一次資料調査',
  opinion: '考察・論考',
};

const HANDBOOK_STATUS_LABELS_JA: Record<ManifestHandbookDoc['status'], string> = {
  proposed: '提案中（Proposed）',
  active: '有効（Active）',
  deprecated: '非推奨（Deprecated）',
  archived: 'アーカイブ（Archived）',
};

const PROJECT_STATUS_PRIORITY: Record<ProjectLifecycleStatus, number> = {
  production: 0,
  beta: 1,
  alpha: 2,
  prototype: 3,
  research: 4,
  concept: 5,
  archived: 6,
};

export function getContentTypeLabelJa(type: ContentType): string {
  return CONTENT_TYPE_LABELS_JA[type];
}

export function getImplementationLevelLabelJa(level: ImplementationLevel): string {
  return IMPLEMENTATION_LEVEL_LABELS_JA[level];
}

export function getProjectStatusLabelJa(status: ProjectLifecycleStatus): string {
  return PROJECT_STATUS_LABELS_JA[status];
}

export function getEvidenceLevelLabelJa(
  level: NonNullable<ArticleFrontmatter['evidenceLevel']>,
): string {
  return EVIDENCE_LEVEL_LABELS_JA[level];
}

export function getHandbookStatusLabelJa(status: ManifestHandbookDoc['status']): string {
  return HANDBOOK_STATUS_LABELS_JA[status];
}

/**
 * Resolves the isolated verification fixture overlay directory ONLY when
 * both `ZISSO_TEST_OVERLAY === '1'` and `CONTENT_FIXTURE_OVERLAY_DIR` are set.
 * Throws if `CONTENT_FIXTURE_OVERLAY_DIR` is passed without `ZISSO_TEST_OVERLAY=1`.
 */
export function resolveVerificationOverlayDir(): string | null {
  const rawDir = process.env.CONTENT_FIXTURE_OVERLAY_DIR?.trim();
  const overlayFlag = process.env.ZISSO_TEST_OVERLAY;

  if (rawDir && overlayFlag !== '1') {
    throw new Error(
      '[media/content] CONTENT_FIXTURE_OVERLAY_DIR is forbidden unless ZISSO_TEST_OVERLAY=1 is set.',
    );
  }
  if (!rawDir || overlayFlag !== '1') {
    return null;
  }

  const workspaceRoot = resolve(import.meta.dirname, '../../../..');
  const candidates = [
    resolve(workspaceRoot, rawDir),
    resolve(process.cwd(), rawDir),
    resolve(process.cwd(), '../..', rawDir),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `[media/content] Verification overlay directory not found for CONTENT_FIXTURE_OVERLAY_DIR="${rawDir}".`,
  );
}

// ---------------------------------------------------------------------------
// Minimal zero-dependency YAML frontmatter & Markdown renderer for overlay seed
// ---------------------------------------------------------------------------

interface YamlLine {
  readonly indent: number;
  readonly content: string;
}

function unescapeDoubleQuoted(inner: string): string {
  let out = '';
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (ch === '\\' && i + 1 < inner.length) {
      const next = inner[i + 1];
      i += 1;
      switch (next) {
        case 'n':
          out += '\n';
          break;
        case 'r':
          out += '\r';
          break;
        case 't':
          out += '\t';
          break;
        case '"':
          out += '"';
          break;
        case '\\':
          out += '\\';
          break;
        case '/':
          out += '/';
          break;
        default:
          out += `\\${next}`;
          break;
      }
    } else {
      out += ch;
    }
  }
  return out;
}

function stripInlineComment(value: string): string {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    if (ch === "'" && !inDouble) {
      if (inSingle && value[i + 1] === "'") {
        i += 1;
        continue;
      }
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      if (inDouble && value[i - 1] === '\\') continue;
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(value[i - 1] ?? '')) {
        return value.slice(0, i).trimEnd();
      }
    }
  }
  return value.trimEnd();
}

function findMappingColonIndex(text: string): number {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "'" && !inDouble) {
      if (inSingle && text[i + 1] === "'") {
        i += 1;
        continue;
      }
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      if (inDouble && text[i - 1] === '\\') continue;
      inDouble = !inDouble;
    } else if (ch === ':' && !inSingle && !inDouble) {
      const next = text[i + 1];
      if (next === undefined || next === ' ' || next === '\t') {
        return i;
      }
    }
  }
  return -1;
}

function unquoteKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return unescapeDoubleQuoted(trimmed.slice(1, -1));
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let bracketDepth = 0;
  let braceDepth = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === "'" && !inDouble) {
      if (inSingle && text[i + 1] === "'") {
        current += "''";
        i += 1;
        continue;
      }
      inSingle = !inSingle;
      current += ch;
    } else if (ch === '"' && !inSingle) {
      if (inDouble && text[i - 1] === '\\') {
        current += ch;
        continue;
      }
      inDouble = !inDouble;
      current += ch;
    } else if (!inSingle && !inDouble) {
      if (ch === '[') bracketDepth += 1;
      else if (ch === ']') bracketDepth -= 1;
      else if (ch === '{') braceDepth += 1;
      else if (ch === '}') braceDepth -= 1;

      if (ch === ',' && bracketDepth === 0 && braceDepth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
      current += ch;
    } else {
      current += ch;
    }
  }

  if (current.trim().length > 0) {
    parts.push(current.trim());
  }
  return parts;
}

function parseYamlScalar(rawValue: string): unknown {
  const cleaned = stripInlineComment(rawValue).trim();
  if (cleaned === '' || cleaned === 'null' || cleaned === '~') return null;
  if (cleaned === 'true') return true;
  if (cleaned === 'false') return false;
  if (cleaned === '[]') return [];
  if (cleaned === '{}') return {};

  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    const inner = cleaned.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelCommas(inner).map((item) => parseYamlScalar(item));
  }

  if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
    const inner = cleaned.slice(1, -1).trim();
    const obj: Record<string, unknown> = {};
    if (!inner) return obj;
    for (const pair of splitTopLevelCommas(inner)) {
      const colonIdx = findMappingColonIndex(pair);
      if (colonIdx !== -1) {
        const key = unquoteKey(pair.slice(0, colonIdx));
        const val = parseYamlScalar(pair.slice(colonIdx + 1));
        obj[key] = val;
      }
    }
    return obj;
  }

  if (cleaned.length >= 2 && cleaned.startsWith('"') && cleaned.endsWith('"')) {
    return unescapeDoubleQuoted(cleaned.slice(1, -1));
  }
  if (cleaned.length >= 2 && cleaned.startsWith("'") && cleaned.endsWith("'")) {
    return cleaned.slice(1, -1).replace(/''/g, "'");
  }
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(cleaned)) {
    return Number(cleaned);
  }
  return cleaned;
}

function parseYamlBlock(
  lines: readonly YamlLine[],
  startIndex: number,
  expectedIndent: number,
): { readonly value: unknown; readonly nextIndex: number } {
  const firstLine = lines[startIndex];
  if (!firstLine) {
    return { value: null, nextIndex: startIndex };
  }

  const isSequence = firstLine.content === '-' || firstLine.content.startsWith('- ');
  if (isSequence) {
    const result: unknown[] = [];
    let index = startIndex;

    while (index < lines.length) {
      const line = lines[index];
      if (!line || line.indent < expectedIndent) break;
      if (line.indent > expectedIndent) break;
      if (line.content !== '-' && !line.content.startsWith('- ')) break;

      const afterDash = line.content.slice(1).trim();
      index += 1;

      if (!afterDash) {
        const nextLine = lines[index];
        if (nextLine && nextLine.indent > expectedIndent) {
          const parsed = parseYamlBlock(lines, index, nextLine.indent);
          result.push(parsed.value);
          index = parsed.nextIndex;
        } else {
          result.push(null);
        }
        continue;
      }

      const inlineColon = findMappingColonIndex(afterDash);
      if (inlineColon !== -1) {
        const itemObj: Record<string, unknown> = {};
        const key = unquoteKey(afterDash.slice(0, inlineColon));
        const rawVal = afterDash.slice(inlineColon + 1).trim();
        if (rawVal) {
          itemObj[key] = parseYamlScalar(rawVal);
        } else {
          const nested = lines[index];
          if (nested && nested.indent > expectedIndent) {
            const parsedNested = parseYamlBlock(lines, index, nested.indent);
            itemObj[key] = parsedNested.value;
            index = parsedNested.nextIndex;
          } else {
            itemObj[key] = null;
          }
        }

        const nextLine = lines[index];
        if (nextLine && nextLine.indent > expectedIndent) {
          const rest = parseYamlBlock(lines, index, nextLine.indent);
          if (rest.value && typeof rest.value === 'object' && !Array.isArray(rest.value)) {
            Object.assign(itemObj, rest.value as Record<string, unknown>);
          }
          index = rest.nextIndex;
        }
        result.push(itemObj);
      } else {
        result.push(parseYamlScalar(afterDash));
      }
    }

    return { value: result, nextIndex: index };
  }

  const obj: Record<string, unknown> = {};
  let index = startIndex;

  while (index < lines.length) {
    const line = lines[index];
    if (!line || line.indent < expectedIndent) break;
    if (line.indent > expectedIndent) break;
    if (line.content === '-' || line.content.startsWith('- ')) break;

    const colonIdx = findMappingColonIndex(line.content);
    if (colonIdx === -1) {
      index += 1;
      continue;
    }

    const key = unquoteKey(line.content.slice(0, colonIdx));
    const rawVal = line.content.slice(colonIdx + 1).trim();
    index += 1;

    if (rawVal.length > 0) {
      obj[key] = parseYamlScalar(rawVal);
    } else {
      const nextLine = lines[index];
      if (nextLine && nextLine.indent > expectedIndent) {
        const parsed = parseYamlBlock(lines, index, nextLine.indent);
        obj[key] = parsed.value;
        index = parsed.nextIndex;
      } else if (
        nextLine &&
        nextLine.indent === expectedIndent &&
        (nextLine.content === '-' || nextLine.content.startsWith('- '))
      ) {
        const parsed = parseYamlBlock(lines, index, expectedIndent);
        obj[key] = parsed.value;
        index = parsed.nextIndex;
      } else {
        obj[key] = null;
      }
    }
  }

  return { value: obj, nextIndex: index };
}

function parseFrontmatterDocument(rawContent: string): {
  readonly data: Record<string, unknown>;
  readonly body: string;
} {
  const normalized = rawContent.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);
  if (!match) {
    return { data: {}, body: normalized };
  }

  const yamlSource = match[1] ?? '';
  const body = match[2] ?? '';

  const lines: YamlLine[] = [];
  for (const rawLine of yamlSource.split('\n')) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const indent = rawLine.length - rawLine.trimStart().length;
    lines.push({ indent, content: trimmed });
  }

  if (lines.length === 0) {
    return { data: {}, body };
  }

  const first = lines[0];
  const parsed = parseYamlBlock(lines, 0, first ? first.indent : 0);
  const data =
    parsed.value && typeof parsed.value === 'object' && !Array.isArray(parsed.value)
      ? (parsed.value as Record<string, unknown>)
      : {};

  return { data, body };
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeLinkHref(href: string): boolean {
  const trimmed = href.trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#')
  );
}

function renderInlineMarkdown(text: string): string {
  const codeTokens: string[] = [];
  const withPlaceholders = text.replace(/`([^`]+)`/g, (_match, code: string) => {
    const tokenIndex = codeTokens.length;
    codeTokens.push(`<code>${escapeHtml(code)}</code>`);
    return `@@ZISSO_INLINE_CODE_${tokenIndex}@@`;
  });

  let html = escapeHtml(withPlaceholders);

  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, label: string, url: string) => {
    if (!isSafeLinkHref(url)) return label;
    const isExternal = /^https?:\/\//i.test(url);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
    return `<a href="${escapeHtml(url)}"${attrs}>${label}</a>`;
  });

  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');

  html = html.replace(/@@ZISSO_INLINE_CODE_(\d+)@@/g, (_match, idxStr: string) => {
    const idx = Number(idxStr);
    return codeTokens[idx] ?? '';
  });

  return html;
}

function createHeadingSlug(text: string, seenSlugs: Map<string, number>): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const normalizedBase = base || 'section';
  const count = seenSlugs.get(normalizedBase) ?? 0;
  seenSlugs.set(normalizedBase, count + 1);
  return count === 0 ? normalizedBase : `${normalizedBase}-${count}`;
}

function splitMarkdownTableRow(rowLine: string): string[] {
  const trimmed = rowLine.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = splitMarkdownTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function renderOverlayMarkdown(markdown: string): {
  readonly html: string;
  readonly headings: readonly ArticleHeading[];
} {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: string[] = [];
  const headings: ArticleHeading[] = [];
  const seenSlugs = new Map<string, number>();

  let i = 0;
  while (i < lines.length) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = /^```([a-zA-Z0-9_-]*)\s*$/.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1] ?? '';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? '').trim().startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i += 1;
      }
      if (i < lines.length) i += 1;
      const langClass = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      blocks.push(
        `<pre tabindex="0"><code${langClass}>${escapeHtml(codeLines.join('\n'))}</code></pre>`,
      );
      continue;
    }

    // Headings
    const headingMatch = /^(#{2,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const hashes = headingMatch[1] ?? '##';
      const rawText = (headingMatch[2] ?? '').trim();
      const depth = hashes.length;
      const slug = createHeadingSlug(rawText, seenSlugs);
      headings.push({ depth, slug, text: rawText.replace(/[`*_]/g, '') });
      blocks.push(
        `<h${depth} id="${escapeHtml(slug)}">${renderInlineMarkdown(rawText)}</h${depth}>`,
      );
      i += 1;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push('<hr />');
      i += 1;
      continue;
    }

    // GFM Table
    const nextLine = lines[i + 1] ?? '';
    if (trimmed.includes('|') && isTableSeparatorLine(nextLine)) {
      const headers = splitMarkdownTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length) {
        const rowLine = (lines[i] ?? '').trim();
        if (!rowLine || !rowLine.includes('|')) break;
        rows.push(splitMarkdownTableRow(rowLine));
        i += 1;
      }
      const thead = `<thead><tr>${headers
        .map((h) => `<th scope="col">${renderInlineMarkdown(h)}</th>`)
        .join('')}</tr></thead>`;
      const tbody = `<tbody>${rows
        .map(
          (row) =>
            `<tr>${headers
              .map((_h, idx) => `<td>${renderInlineMarkdown(row[idx] ?? '')}</td>`)
              .join('')}</tr>`,
        )
        .join('')}</tbody>`;
      blocks.push(
        `<div class="zisso-table-wrap" tabindex="0"><table>${thead}${tbody}</table></div>`,
      );
      continue;
    }

    // Blockquote / GFM callout
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const firstQuote = quoteLines[0] ?? '';
      const alertMatch = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i.exec(firstQuote);
      if (alertMatch) {
        const alertType = (alertMatch[1] ?? 'NOTE').toUpperCase();
        const alertBody = quoteLines
          .slice(1)
          .filter((l) => l.length > 0)
          .map((l) => `<p>${renderInlineMarkdown(l)}</p>`)
          .join('');
        blocks.push(
          `<aside class="zisso-prose-callout" data-callout="${escapeHtml(alertType.toLowerCase())}"><strong>${escapeHtml(alertType)}</strong>${alertBody}</aside>`,
        );
      } else {
        const quoteBody = quoteLines
          .filter((l) => l.length > 0)
          .map((l) => `<p>${renderInlineMarkdown(l)}</p>`)
          .join('');
        blocks.push(`<blockquote>${quoteBody}</blockquote>`);
      }
      continue;
    }

    // Unordered list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*+]\s+/.test((lines[i] ?? '').trim())) {
        items.push((lines[i] ?? '').trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      blocks.push(
        `<ul>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</ul>`,
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test((lines[i] ?? '').trim())) {
        items.push((lines[i] ?? '').trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        `<ol>${items.map((item) => `<li>${renderInlineMarkdown(item)}</li>`).join('')}</ol>`,
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (i < lines.length) {
      const current = (lines[i] ?? '').trim();
      if (
        !current ||
        current.startsWith('#') ||
        current.startsWith('```') ||
        current.startsWith('>') ||
        /^[-*+]\s+/.test(current) ||
        /^\d+\.\s+/.test(current) ||
        /^(-{3,}|\*{3,}|_{3,})$/.test(current)
      ) {
        break;
      }
      if (current.includes('|') && isTableSeparatorLine(lines[i + 1] ?? '')) {
        break;
      }
      paraLines.push(current);
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(`<p>${renderInlineMarkdown(paraLines.join(' '))}</p>`);
    }
  }

  return { html: blocks.join('\n'), headings };
}

function collectFilesRecursive(dir: string, allowedExts: readonly string[]): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = resolve(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath, allowedExts));
    } else if (entry.isFile() && allowedExts.includes(extname(entry.name).toLowerCase())) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function loadOverlayArticles(overlayDir: string): MediaArticle[] {
  const articlesDir = resolve(overlayDir, 'articles');
  const files = collectFilesRecursive(articlesDir, ['.md', '.mdx']);
  const loaded: MediaArticle[] = [];

  for (const filePath of files) {
    const raw = readFileSync(filePath, 'utf-8');
    const { data: rawData, body } = parseFrontmatterDocument(raw);
    const data = articleFrontmatterSchema.parse(rawData);
    if (!isPublishableArticle(data)) continue;

    const prefix = data.language === 'en' ? '/en' : '';
    const rendered = renderOverlayMarkdown(body);
    loaded.push({
      id: data.id,
      slug: data.slug,
      data,
      body,
      readingTimeMinutes: calculateReadingTime(body),
      href: ensureTrailingSlashPath(`${prefix}/articles/${data.slug}/`),
      source: 'overlay',
      renderedOverlayHtml: rendered.html,
      overlayHeadings: rendered.headings,
    });
  }

  return loaded;
}

function loadOverlayProjects(overlayDir: string): MediaProject[] {
  const projectsDir = resolve(overlayDir, 'projects');
  const files = collectFilesRecursive(projectsDir, ['.json']);
  const loaded: MediaProject[] = [];

  for (const filePath of files) {
    const raw: unknown = JSON.parse(readFileSync(filePath, 'utf-8'));
    const data = projectSchema.parse(raw);
    if (!isPublishableProject(data)) continue;

    const prefix = data.language === 'en' ? '/en' : '';
    loaded.push({
      id: data.id,
      slug: data.slug,
      data,
      href: ensureTrailingSlashPath(`${prefix}/projects/${data.slug}/`),
      source: 'overlay',
    });
  }

  return loaded;
}

function loadOverlayJsonEntries<T>(
  overlayDir: string,
  subdir: string,
  parser: (raw: unknown) => T,
): T[] {
  const targetDir = resolve(overlayDir, subdir);
  const files = collectFilesRecursive(targetDir, ['.json']);
  return files.map((filePath) => parser(JSON.parse(readFileSync(filePath, 'utf-8')) as unknown));
}

// ---------------------------------------------------------------------------
// Public Content Query API
// ---------------------------------------------------------------------------

export async function getPublishableArticles(options?: {
  readonly language?: SupportedLanguage;
}): Promise<MediaArticle[]> {
  const collectionEntries = await getCollection('articles');
  const articleMap = new Map<string, MediaArticle>();

  for (const entry of collectionEntries) {
    if (!isPublishableArticle(entry.data)) continue;
    const prefix = entry.data.language === 'en' ? '/en' : '';
    const body = entry.body ?? '';
    articleMap.set(entry.data.id, {
      id: entry.data.id,
      slug: entry.data.slug,
      data: entry.data,
      body,
      readingTimeMinutes: calculateReadingTime(body),
      href: ensureTrailingSlashPath(`${prefix}/articles/${entry.data.slug}/`),
      source: 'collection',
      collectionEntry: entry,
    });
  }

  const overlayDir = resolveVerificationOverlayDir();
  if (overlayDir) {
    for (const overlayArticle of loadOverlayArticles(overlayDir)) {
      articleMap.set(overlayArticle.id, overlayArticle);
    }
  }

  let articles = Array.from(articleMap.values());
  if (options?.language) {
    articles = articles.filter((a) => a.data.language === options.language);
  }

  return articles.sort((a, b) => {
    const aTime = a.data.publishedAt?.getTime() ?? 0;
    const bTime = b.data.publishedAt?.getTime() ?? 0;
    if (bTime !== aTime) return bTime - aTime;
    return a.id.localeCompare(b.id);
  });
}

export async function getFeaturedArticles(limit = 5): Promise<MediaArticle[]> {
  const articles = await getPublishableArticles({ language: 'ja' });
  return articles.filter((article) => article.data.featured).slice(0, limit);
}

export async function getArticlesByTypes(types: readonly ContentType[]): Promise<MediaArticle[]> {
  const typeSet = new Set<ContentType>(types);
  const articles = await getPublishableArticles({ language: 'ja' });
  return articles.filter((article) => typeSet.has(article.data.type));
}

export async function getArticlesByTopic(topicId: string): Promise<MediaArticle[]> {
  const articles = await getPublishableArticles({ language: 'ja' });
  return articles.filter((article) => article.data.topics.includes(topicId));
}

export async function getArticlesByField(fieldId: string): Promise<MediaArticle[]> {
  const articles = await getPublishableArticles({ language: 'ja' });
  return articles.filter((article) => article.data.fields.includes(fieldId));
}

export async function getArticlesByAuthor(authorId: string): Promise<MediaArticle[]> {
  const articles = await getPublishableArticles({ language: 'ja' });
  return articles.filter((article) => article.data.authors.includes(authorId));
}

export function getRelatedArticles(
  current: MediaArticle,
  allArticles: readonly MediaArticle[],
  limit = 3,
): MediaArticle[] {
  const topicSet = new Set(current.data.topics);
  const fieldSet = new Set(current.data.fields);
  const projectSet = new Set(current.data.projectIds);

  return allArticles
    .filter(
      (candidate) =>
        candidate.id !== current.id && candidate.data.language === current.data.language,
    )
    .map((candidate) => {
      let score = 0;
      for (const projectId of candidate.data.projectIds) {
        if (projectSet.has(projectId)) score += 4;
      }
      for (const topic of candidate.data.topics) {
        if (topicSet.has(topic)) score += 2;
      }
      for (const field of candidate.data.fields) {
        if (fieldSet.has(field)) score += 1;
      }
      if (candidate.data.implementationLevel === current.data.implementationLevel) {
        score += 1;
      }
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const aTime = a.candidate.data.publishedAt?.getTime() ?? 0;
      const bTime = b.candidate.data.publishedAt?.getTime() ?? 0;
      return bTime - aTime;
    })
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}

export async function getPublishableProjects(options?: {
  readonly language?: SupportedLanguage;
}): Promise<MediaProject[]> {
  const collectionEntries = await getCollection('projects');
  const projectMap = new Map<string, MediaProject>();

  for (const entry of collectionEntries) {
    if (!isPublishableProject(entry.data)) continue;
    const prefix = entry.data.language === 'en' ? '/en' : '';
    projectMap.set(entry.data.id, {
      id: entry.data.id,
      slug: entry.data.slug,
      data: entry.data,
      href: ensureTrailingSlashPath(`${prefix}/projects/${entry.data.slug}/`),
      source: 'collection',
    });
  }

  const overlayDir = resolveVerificationOverlayDir();
  if (overlayDir) {
    for (const overlayProject of loadOverlayProjects(overlayDir)) {
      projectMap.set(overlayProject.id, overlayProject);
    }
  }

  let projects = Array.from(projectMap.values());
  if (options?.language) {
    projects = projects.filter((p) => p.data.language === options.language);
  }

  return projects.sort((a, b) => {
    const priorityDiff =
      PROJECT_STATUS_PRIORITY[a.data.lifecycleStatus] -
      PROJECT_STATUS_PRIORITY[b.data.lifecycleStatus];
    if (priorityDiff !== 0) return priorityDiff;
    return a.data.name.localeCompare(b.data.name, 'ja');
  });
}

function createFallbackTaxonomy(id: string): TaxonomyItem {
  const label = id
    .split('-')
    .map((part) => (part.length <= 3 ? part.toUpperCase() : part[0]?.toUpperCase() + part.slice(1)))
    .join(' ');
  return {
    id,
    slug: id,
    labelJa: label,
    labelEn: label,
    descriptionJa: `${label}に関する記事一覧です。`,
    descriptionEn: `Articles related to ${label}.`,
  };
}

export async function getTopicMap(): Promise<Map<string, TaxonomyItem>> {
  const entries = await getCollection('topics');
  const map = new Map<string, TaxonomyItem>();
  for (const entry of entries) {
    map.set(entry.data.id, entry.data);
  }
  const overlayDir = resolveVerificationOverlayDir();
  if (overlayDir) {
    for (const item of loadOverlayJsonEntries(overlayDir, 'topics', (raw) =>
      taxonomyItemSchema.parse(raw),
    )) {
      map.set(item.id, item);
    }
  }
  return map;
}

export async function getFieldMap(): Promise<Map<string, TaxonomyItem>> {
  const entries = await getCollection('fields');
  const map = new Map<string, TaxonomyItem>();
  for (const entry of entries) {
    map.set(entry.data.id, entry.data);
  }
  const overlayDir = resolveVerificationOverlayDir();
  if (overlayDir) {
    for (const item of loadOverlayJsonEntries(overlayDir, 'fields', (raw) =>
      taxonomyItemSchema.parse(raw),
    )) {
      map.set(item.id, item);
    }
  }
  return map;
}

export async function getTopicsWithCounts(): Promise<TaxonomyWithCount[]> {
  const [topicMap, articles] = await Promise.all([
    getTopicMap(),
    getPublishableArticles({ language: 'ja' }),
  ]);

  const counts = new Map<string, number>();
  for (const article of articles) {
    for (const topicId of article.data.topics) {
      counts.set(topicId, (counts.get(topicId) ?? 0) + 1);
      if (!topicMap.has(topicId)) {
        topicMap.set(topicId, createFallbackTaxonomy(topicId));
      }
    }
  }

  return Array.from(topicMap.values())
    .map((item) => ({
      item,
      count: counts.get(item.id) ?? 0,
      href: ensureTrailingSlashPath(`/topics/${item.slug}/`),
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.item.labelJa.localeCompare(b.item.labelJa, 'ja');
    });
}

export async function getFieldsWithCounts(): Promise<TaxonomyWithCount[]> {
  const [fieldMap, articles] = await Promise.all([
    getFieldMap(),
    getPublishableArticles({ language: 'ja' }),
  ]);

  const counts = new Map<string, number>();
  for (const article of articles) {
    for (const fieldId of article.data.fields) {
      counts.set(fieldId, (counts.get(fieldId) ?? 0) + 1);
      if (!fieldMap.has(fieldId)) {
        fieldMap.set(fieldId, createFallbackTaxonomy(fieldId));
      }
    }
  }

  return Array.from(fieldMap.values())
    .map((item) => ({
      item,
      count: counts.get(item.id) ?? 0,
      href: ensureTrailingSlashPath(`/fields/${item.slug}/`),
    }))
    .sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.item.labelJa.localeCompare(b.item.labelJa, 'ja');
    });
}

export async function getAuthorMap(): Promise<Map<string, AuthorEntry>> {
  const entries = await getCollection('authors');
  const map = new Map<string, AuthorEntry>();
  for (const entry of entries) {
    map.set(entry.data.id, entry.data);
  }
  const overlayDir = resolveVerificationOverlayDir();
  if (overlayDir) {
    for (const item of loadOverlayJsonEntries(overlayDir, 'authors', (raw) =>
      authorSchema.parse(raw),
    )) {
      map.set(item.id, item);
    }
  }
  return map;
}

export async function getAuthors(): Promise<AuthorEntry[]> {
  const [authorMap, articles] = await Promise.all([
    getAuthorMap(),
    getPublishableArticles({ language: 'ja' }),
  ]);

  for (const article of articles) {
    for (const authorId of article.data.authors) {
      if (!authorMap.has(authorId)) {
        authorMap.set(authorId, {
          id: authorId,
          slug: authorId,
          name: authorId === 'zissoai-editorial' ? 'ZissoAI 編集部' : authorId,
          role: 'Editorial',
          bio: 'ZissoAIの編集およびAI実装の検証・記録を担当しています。',
          isOrganization: authorId === 'zissoai-editorial',
          links: [],
        });
      }
    }
  }

  return Array.from(authorMap.values()).sort((a, b) => a.name.localeCompare(b.name, 'ja'));
}

export async function getActiveAnnouncements(): Promise<AnnouncementEntry[]> {
  const entries = await getCollection('announcements');
  const now = Date.now();
  return entries
    .map((entry) => entry.data)
    .filter((item) => {
      if (item.status !== 'published' || !item.publishedAt) return false;
      if (item.expiresAt && item.expiresAt.getTime() < now) return false;
      return true;
    })
    .sort((a, b) => (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
}
