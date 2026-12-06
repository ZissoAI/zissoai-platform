import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  articleFrontmatterSchema,
  contentManifestSchema,
  handbookExtensionSchema,
  projectSchema,
  type ArticleFrontmatter,
  type ContentManifest,
  type HandbookExtension,
  type ManifestArticle,
  type ManifestHandbookDoc,
  type ManifestProject,
  type ProjectEntry,
} from '@zissoai/content-schema';
import {
  ensureTrailingSlashPath,
  isPublishableArticle,
  isPublishableHandbookDoc,
  isPublishableProject,
} from '@zissoai/shared-utils';

export interface ParsedFrontmatterResult {
  readonly data: Record<string, unknown>;
  readonly body: string;
}

interface YamlLine {
  readonly lineNo: number;
  readonly indent: number;
  readonly content: string;
  readonly raw: string;
}

/**
 * Strips a trailing unquoted `# ...` comment from a YAML scalar line.
 */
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
      if (inDouble && value[i - 1] === '\\') {
        continue;
      }
      inDouble = !inDouble;
    } else if (ch === '#' && !inSingle && !inDouble) {
      if (i === 0 || /\s/.test(value[i - 1] ?? '')) {
        return value.slice(0, i).trimEnd();
      }
    }
  }
  return value.trimEnd();
}

/**
 * Finds the index of the key/value separator `:` outside quotes.
 * Returns -1 if the line does not represent a mapping key-value entry.
 */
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
      if (inDouble && text[i - 1] === '\\') {
        continue;
      }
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

  const tail = current.trim();
  if (tail.length > 0) {
    parts.push(tail);
  }
  return parts;
}

export function parseYamlScalar(rawValue: string): unknown {
  const cleaned = stripInlineComment(rawValue).trim();
  if (cleaned === '' || cleaned === 'null' || cleaned === '~') {
    return null;
  }
  if (cleaned === 'true') return true;
  if (cleaned === 'false') return false;

  if (cleaned.startsWith('[') && cleaned.endsWith(']')) {
    const inner = cleaned.slice(1, -1).trim();
    if (inner === '') return [];
    return splitTopLevelCommas(inner).map((item) => parseYamlScalar(item));
  }

  if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
    const inner = cleaned.slice(1, -1).trim();
    if (inner === '') return {};
    const obj: Record<string, unknown> = {};
    for (const pair of splitTopLevelCommas(inner)) {
      const colonIdx = findMappingColonIndex(pair);
      if (colonIdx === -1) {
        throw new Error(`Invalid inline YAML mapping entry: ${pair}`);
      }
      const k = unquoteKey(pair.slice(0, colonIdx));
      const v = pair.slice(colonIdx + 1).trim();
      obj[k] = parseYamlScalar(v);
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

/**
 * Zero-dependency YAML subset parser covering standard Markdown/MDX & Starlight frontmatter
 * (mappings, nested objects, block/flow sequences, sequences of objects, scalars, block scalars).
 */
export function parseYaml(rawYaml: string, sourceLabel = 'frontmatter'): Record<string, unknown> {
  const rawLines = rawYaml.replace(/\r\n/g, '\n').split('\n');
  const lines: YamlLine[] = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const raw = rawLines[i] ?? '';
    const leadingSpacesMatch = raw.match(/^( *)/);
    const indent = leadingSpacesMatch?.[1]?.length ?? 0;
    const afterSpaces = raw.slice(indent);
    if (afterSpaces.startsWith('\t')) {
      throw new Error(`[yaml] Tab indentation is not supported in ${sourceLabel}:${i + 1}`);
    }
    const content = afterSpaces.trimEnd();
    if (content === '' || content.startsWith('#')) {
      continue;
    }
    lines.push({ lineNo: i + 1, indent, content, raw });
  }

  if (lines.length === 0) {
    return {};
  }

  const parseBlockScalar = (
    startIdx: number,
    parentIndent: number,
    indicator: string,
  ): { value: string; nextIdx: number } => {
    const folded = indicator.startsWith('>');
    const chomp = indicator.endsWith('-') ? 'strip' : indicator.endsWith('+') ? 'keep' : 'clip';

    const headerLine = lines[startIdx - 1];
    if (!headerLine) {
      return { value: '', nextIdx: startIdx };
    }

    const startRawIdx = headerLine.lineNo; // 1-based lineNo is index of the next raw line
    const collected: string[] = [];
    let minIndent = Number.POSITIVE_INFINITY;
    let rawCursor = startRawIdx;

    while (rawCursor < rawLines.length) {
      const rawLine = rawLines[rawCursor] ?? '';
      if (rawLine.trim() === '') {
        collected.push('');
        rawCursor += 1;
        continue;
      }
      const lineIndent = rawLine.match(/^( *)/)?.[1]?.length ?? 0;
      if (lineIndent <= parentIndent) {
        break;
      }
      if (lineIndent < minIndent) {
        minIndent = lineIndent;
      }
      collected.push(rawLine);
      rawCursor += 1;
    }

    const baseIndent = Number.isFinite(minIndent) ? minIndent : parentIndent + 2;
    const stripped = collected.map((l) => (l === '' ? '' : l.slice(baseIndent)));

    let text = folded
      ? stripped
          .join('\n')
          .replace(/([^\n])\n([^\n])/g, '$1 $2')
          .replace(/\n\n+/g, '\n')
      : stripped.join('\n');

    if (chomp === 'strip') {
      text = text.replace(/\n+$/, '');
    } else if (chomp === 'clip') {
      text = text.replace(/\n+$/, '');
    }

    let nextIdx = startIdx;
    while (nextIdx < lines.length) {
      const candidate = lines[nextIdx];
      if (!candidate || candidate.lineNo > rawCursor) break;
      nextIdx += 1;
    }

    return { value: text, nextIdx };
  };

  const parseSequence = (
    startIdx: number,
    seqIndent: number,
  ): { value: unknown[]; nextIdx: number } => {
    const items: unknown[] = [];
    let idx = startIdx;

    while (idx < lines.length) {
      const line = lines[idx];
      if (!line || line.indent < seqIndent) break;
      if (line.indent > seqIndent) {
        throw new Error(
          `[yaml] Unexpected indentation in sequence at ${sourceLabel}:${line.lineNo}`,
        );
      }
      if (!(line.content === '-' || line.content.startsWith('- '))) {
        break;
      }

      const afterDash = line.content === '-' ? '' : line.content.slice(2).trimStart();
      const itemContentIndent = line.indent + 2;

      if (afterDash === '') {
        idx += 1;
        const nextLine = lines[idx];
        if (!nextLine || nextLine.indent <= seqIndent) {
          items.push(null);
          continue;
        }
        if (nextLine.content === '-' || nextLine.content.startsWith('- ')) {
          const nested = parseSequence(idx, nextLine.indent);
          items.push(nested.value);
          idx = nested.nextIdx;
        } else {
          const nested = parseMapping(idx, nextLine.indent);
          items.push(nested.value);
          idx = nested.nextIdx;
        }
        continue;
      }

      const colonIdx = findMappingColonIndex(afterDash);
      if (colonIdx !== -1) {
        const itemObj: Record<string, unknown> = {};
        const firstKey = unquoteKey(afterDash.slice(0, colonIdx));
        const firstRawVal = afterDash.slice(colonIdx + 1).trim();
        idx += 1;

        if (firstRawVal === '') {
          const nextLine = lines[idx];
          if (nextLine && nextLine.indent > itemContentIndent) {
            if (nextLine.content === '-' || nextLine.content.startsWith('- ')) {
              const nested = parseSequence(idx, nextLine.indent);
              itemObj[firstKey] = nested.value;
              idx = nested.nextIdx;
            } else {
              const nested = parseMapping(idx, nextLine.indent);
              itemObj[firstKey] = nested.value;
              idx = nested.nextIdx;
            }
          } else {
            itemObj[firstKey] = null;
          }
        } else if (/^[|>][+-]?$/.test(firstRawVal)) {
          const block = parseBlockScalar(idx, itemContentIndent, firstRawVal);
          itemObj[firstKey] = block.value;
          idx = block.nextIdx;
        } else {
          itemObj[firstKey] = parseYamlScalar(firstRawVal);
        }

        const continuation = lines[idx];
        if (continuation && continuation.indent >= itemContentIndent) {
          const rest = parseMapping(idx, continuation.indent);
          Object.assign(itemObj, rest.value);
          idx = rest.nextIdx;
        }

        items.push(itemObj);
        continue;
      }

      if (/^[|>][+-]?$/.test(afterDash)) {
        idx += 1;
        const block = parseBlockScalar(idx, seqIndent, afterDash);
        items.push(block.value);
        idx = block.nextIdx;
        continue;
      }

      items.push(parseYamlScalar(afterDash));
      idx += 1;
    }

    return { value: items, nextIdx: idx };
  };

  const parseMapping = (
    startIdx: number,
    mapIndent: number,
  ): { value: Record<string, unknown>; nextIdx: number } => {
    const obj: Record<string, unknown> = {};
    let idx = startIdx;

    while (idx < lines.length) {
      const line = lines[idx];
      if (!line || line.indent < mapIndent) break;
      if (line.indent > mapIndent) {
        throw new Error(
          `[yaml] Unexpected indentation in mapping at ${sourceLabel}:${line.lineNo}`,
        );
      }
      if (line.content === '-' || line.content.startsWith('- ')) {
        break;
      }

      const colonIdx = findMappingColonIndex(line.content);
      if (colonIdx === -1) {
        throw new Error(
          `[yaml] Expected "key: value" mapping entry at ${sourceLabel}:${line.lineNo}: ${line.content}`,
        );
      }

      const key = unquoteKey(line.content.slice(0, colonIdx));
      const rawVal = line.content.slice(colonIdx + 1).trim();
      idx += 1;

      if (rawVal === '') {
        const nextLine = lines[idx];
        if (!nextLine) {
          obj[key] = null;
          continue;
        }
        if (nextLine.indent > mapIndent) {
          if (nextLine.content === '-' || nextLine.content.startsWith('- ')) {
            const nested = parseSequence(idx, nextLine.indent);
            obj[key] = nested.value;
            idx = nested.nextIdx;
          } else {
            const nested = parseMapping(idx, nextLine.indent);
            obj[key] = nested.value;
            idx = nested.nextIdx;
          }
        } else if (
          nextLine.indent === mapIndent &&
          (nextLine.content === '-' || nextLine.content.startsWith('- '))
        ) {
          const nested = parseSequence(idx, nextLine.indent);
          obj[key] = nested.value;
          idx = nested.nextIdx;
        } else {
          obj[key] = null;
        }
        continue;
      }

      if (/^[|>][+-]?$/.test(rawVal)) {
        const block = parseBlockScalar(idx, mapIndent, rawVal);
        obj[key] = block.value;
        idx = block.nextIdx;
        continue;
      }

      obj[key] = parseYamlScalar(rawVal);
    }

    return { value: obj, nextIdx: idx };
  };

  const firstLine = lines[0];
  if (!firstLine) return {};
  const result = parseMapping(0, firstLine.indent);
  return result.value;
}

/**
 * Extracts and parses YAML frontmatter from a Markdown/MDX document string.
 */
export function parseFrontmatter(
  rawDocument: string,
  sourceLabel = 'document',
): ParsedFrontmatterResult {
  const normalized = rawDocument.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  if ((lines[0] ?? '').trim() !== '---') {
    throw new Error(`[frontmatter] Missing opening "---" delimiter in ${sourceLabel}`);
  }

  let closingIdx = -1;
  for (let i = 1; i < lines.length; i += 1) {
    const trimmed = (lines[i] ?? '').trim();
    if (trimmed === '---' || trimmed === '...') {
      closingIdx = i;
      break;
    }
  }

  if (closingIdx === -1) {
    throw new Error(`[frontmatter] Missing closing "---" delimiter in ${sourceLabel}`);
  }

  const frontmatterRaw = lines.slice(1, closingIdx).join('\n');
  const body = lines.slice(closingIdx + 1).join('\n');
  const data = parseYaml(frontmatterRaw, sourceLabel);
  return { data, body };
}

export function collectFilesRecursive(dirPath: string, extensions: ReadonlySet<string>): string[] {
  if (!existsSync(dirPath)) return [];
  const results: string[] = [];

  const walk = (currentDir: string): void => {
    const entries = readdirSync(currentDir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const fullPath = resolve(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && extensions.has(extname(entry.name).toLowerCase())) {
        results.push(fullPath);
      }
    }
  };

  walk(dirPath);
  return results;
}

export function deriveHandbookDocMeta(
  relativeFilePath: string,
  frontmatterDocId?: string,
): { id: string; url: string; language: 'ja' | 'en' } {
  const normalizedRel = relativeFilePath.replace(/\\/g, '/');
  const noExt = normalizedRel.replace(/\.(mdx|md)$/i, '');
  const language: 'ja' | 'en' = noExt === 'en' || noExt.startsWith('en/') ? 'en' : 'ja';

  let derivedId: string;
  let url: string;

  if (noExt === 'index') {
    derivedId = 'index';
    url = '/';
  } else if (noExt === 'en/index') {
    derivedId = 'en/index';
    url = '/en/';
  } else if (noExt.endsWith('/index')) {
    const dirSlug = noExt.slice(0, -'/index'.length);
    derivedId = dirSlug;
    url = ensureTrailingSlashPath(`/${dirSlug}/`);
  } else {
    derivedId = noExt;
    url = ensureTrailingSlashPath(`/${noExt}/`);
  }

  return {
    id: frontmatterDocId ?? derivedId,
    url,
    language,
  };
}

export interface ScannedArticle {
  readonly filePath: string;
  readonly source: 'base' | 'overlay';
  readonly data: ArticleFrontmatter;
  readonly body: string;
}

export interface ScannedHandbookDoc {
  readonly filePath: string;
  readonly relativePath: string;
  readonly source: 'base' | 'overlay';
  readonly id: string;
  readonly url: string;
  readonly language: 'ja' | 'en';
  readonly title: string;
  readonly description: string;
  readonly draft: boolean;
  readonly data: HandbookExtension;
  readonly body: string;
}

export interface ScannedProject {
  readonly filePath: string;
  readonly source: 'base' | 'overlay';
  readonly data: ProjectEntry;
}

export function resolveOverlayDir(workspaceRoot: string): string | null {
  const overlayEnv = process.env.CONTENT_FIXTURE_OVERLAY_DIR?.trim();
  const overlayEnabled = process.env.ZISSO_TEST_OVERLAY === '1';

  if (overlayEnv && !overlayEnabled) {
    throw new Error(
      '[manifest] ERROR: CONTENT_FIXTURE_OVERLAY_DIR is set without ZISSO_TEST_OVERLAY=1. Verification fixture overlays are strictly forbidden outside test runs.',
    );
  }

  if (!overlayEnabled || !overlayEnv) {
    return null;
  }

  const resolvedOverlayDir = resolve(workspaceRoot, overlayEnv);
  if (!existsSync(resolvedOverlayDir)) {
    throw new Error(
      `[manifest] ERROR: CONTENT_FIXTURE_OVERLAY_DIR does not exist: ${resolvedOverlayDir}`,
    );
  }

  return resolvedOverlayDir;
}

const MARKDOWN_EXTS = new Set(['.md', '.mdx']);
const PROJECT_EXTS = new Set(['.json', '.md', '.mdx']);

export function parseArticleFile(filePath: string, source: 'base' | 'overlay'): ScannedArticle {
  const raw = readFileSync(filePath, 'utf-8');
  const { data, body } = parseFrontmatter(raw, filePath);
  const parsed = articleFrontmatterSchema.parse(data);
  return { filePath, source, data: parsed, body };
}

export function scanArticlesFromDir(dirPath: string, source: 'base' | 'overlay'): ScannedArticle[] {
  const files = collectFilesRecursive(dirPath, MARKDOWN_EXTS);
  return files.map((filePath) => parseArticleFile(filePath, source));
}

export function parseHandbookDocFile(
  filePath: string,
  baseDir: string,
  source: 'base' | 'overlay',
): ScannedHandbookDoc {
  const raw = readFileSync(filePath, 'utf-8');
  const { data: rawData, body } = parseFrontmatter(raw, filePath);
  const parsed = handbookExtensionSchema.parse(rawData);
  const relPath = relative(baseDir, filePath).replace(/\\/g, '/');
  const meta = deriveHandbookDocMeta(relPath, parsed.docId);

  const rawTitle = rawData.title;
  if (typeof rawTitle !== 'string' || rawTitle.trim().length === 0) {
    throw new Error(`[handbook] Missing required non-empty "title" frontmatter in ${filePath}`);
  }
  const rawDescription = rawData.description;
  const description = typeof rawDescription === 'string' ? rawDescription : '';
  const draft = rawData.draft === true;

  return {
    filePath,
    relativePath: relPath,
    source,
    id: meta.id,
    url: meta.url,
    language: meta.language,
    title: rawTitle,
    description,
    draft,
    data: parsed,
    body,
  };
}

export function scanHandbookDocsFromDir(
  dirPath: string,
  source: 'base' | 'overlay',
): ScannedHandbookDoc[] {
  const files = collectFilesRecursive(dirPath, MARKDOWN_EXTS);
  return files.map((filePath) => parseHandbookDocFile(filePath, dirPath, source));
}

export function parseProjectFile(filePath: string, source: 'base' | 'overlay'): ScannedProject {
  const raw = readFileSync(filePath, 'utf-8');
  const rawData: unknown =
    extname(filePath).toLowerCase() === '.json'
      ? JSON.parse(raw)
      : parseFrontmatter(raw, filePath).data;
  const parsed = projectSchema.parse(rawData);
  return { filePath, source, data: parsed };
}

export function scanProjectsFromDir(dirPath: string, source: 'base' | 'overlay'): ScannedProject[] {
  const files = collectFilesRecursive(dirPath, PROJECT_EXTS);
  return files.map((filePath) => parseProjectFile(filePath, source));
}

export function buildPublicContentManifest(workspaceRoot: string): {
  manifest: ContentManifest;
  overlayDir: string | null;
} {
  const overlayDir = resolveOverlayDir(workspaceRoot);

  const baseArticles = scanArticlesFromDir(
    resolve(workspaceRoot, 'apps/media/src/content/articles'),
    'base',
  );
  const overlayArticles = overlayDir
    ? scanArticlesFromDir(resolve(overlayDir, 'articles'), 'overlay')
    : [];

  const baseDocs = scanHandbookDocsFromDir(
    resolve(workspaceRoot, 'apps/handbook/src/content/docs'),
    'base',
  );
  const overlayDocs = overlayDir
    ? scanHandbookDocsFromDir(resolve(overlayDir, 'handbook'), 'overlay')
    : [];

  const baseProjects = scanProjectsFromDir(
    resolve(workspaceRoot, 'apps/media/src/content/projects'),
    'base',
  );
  const overlayProjects = overlayDir
    ? scanProjectsFromDir(resolve(overlayDir, 'projects'), 'overlay')
    : [];

  // Merge by canonical ID (overlay overrides base when IDs collide in test overlay mode)
  const articleMap = new Map<string, ScannedArticle>();
  for (const item of [...baseArticles, ...overlayArticles]) {
    if (isPublishableArticle(item.data)) {
      articleMap.set(item.data.id, item);
    }
  }

  const docMap = new Map<string, ScannedHandbookDoc>();
  for (const item of [...baseDocs, ...overlayDocs]) {
    if (
      isPublishableHandbookDoc({
        status: item.data.status,
        publicApproved: item.data.publicApproved,
        draft: item.draft,
      })
    ) {
      docMap.set(item.id, item);
    }
  }

  const projectMap = new Map<string, ScannedProject>();
  for (const item of [...baseProjects, ...overlayProjects]) {
    if (isPublishableProject(item.data)) {
      projectMap.set(item.data.id, item);
    }
  }

  const pubArticleIds = new Set(articleMap.keys());
  const pubDocIds = new Set(docMap.keys());
  const pubProjectIds = new Set(projectMap.keys());

  const articles: ManifestArticle[] = Array.from(articleMap.values())
    .map((entry) => {
      const a = entry.data;
      const publishedAt = a.publishedAt;
      if (!publishedAt) {
        throw new Error(`[manifest] Publishable article "${a.id}" missing publishedAt`);
      }
      const prefix = a.language === 'en' ? '/en' : '';
      return {
        id: a.id,
        slug: a.slug,
        url: ensureTrailingSlashPath(`${prefix}/articles/${a.slug}/`),
        title: a.title,
        description: a.description,
        type: a.type,
        topics: [...a.topics],
        fields: [...a.fields],
        implementationLevel: a.implementationLevel,
        language: a.language,
        publishedAt: publishedAt.toISOString(),
        projectIds: a.projectIds.filter((pid) => pubProjectIds.has(pid)),
        handbookRefs: a.handbookRefs.filter((ref) => pubDocIds.has(ref)),
      };
    })
    .sort((a, b) => {
      const dateDiff = b.publishedAt.localeCompare(a.publishedAt);
      return dateDiff !== 0 ? dateDiff : a.id.localeCompare(b.id);
    });

  const handbookDocs: ManifestHandbookDoc[] = Array.from(docMap.values())
    .map((entry) => {
      const status = entry.data.status;
      if (status === 'draft') {
        throw new Error(`[manifest] Draft handbook doc "${entry.id}" cannot enter manifest`);
      }
      return {
        id: entry.id,
        url: entry.url,
        title: entry.title,
        description: entry.description,
        status,
        documentType: entry.data.documentType,
        language: entry.language,
        relatedArticles: entry.data.relatedArticles.filter((aid) => pubArticleIds.has(aid)),
        relatedDocuments: entry.data.relatedDocuments.filter((did) => pubDocIds.has(did)),
        relatedProjects: entry.data.relatedProjects.filter((pid) => pubProjectIds.has(pid)),
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const projects: ManifestProject[] = Array.from(projectMap.values())
    .map((entry) => {
      const p = entry.data;
      const prefix = p.language === 'en' ? '/en' : '';
      return {
        id: p.id,
        slug: p.slug,
        url: ensureTrailingSlashPath(`${prefix}/projects/${p.slug}/`),
        name: p.name,
        summary: p.summary,
        lifecycleStatus: p.lifecycleStatus,
        topics: [...p.topics],
        handbookRefs: p.handbookRefs.filter((ref) => pubDocIds.has(ref)),
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const manifest = contentManifestSchema.parse({
    schemaVersion: '1.0.0',
    generatedAt: new Date().toISOString(),
    articles,
    handbookDocs,
    projects,
  });

  return { manifest, overlayDir };
}

function runCli(): void {
  const workspaceRoot = resolve(import.meta.dirname, '..');
  const outputPath = resolve(workspaceRoot, '.cache/content-manifest.json');
  const { manifest, overlayDir } = buildPublicContentManifest(workspaceRoot);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf-8');

  const overlayNote = overlayDir ? ` [TEST OVERLAY: ${overlayDir}]` : '';
  console.log(
    `[manifest] wrote public-only manifest to ${outputPath}${overlayNote} (articles=${manifest.articles.length}, handbookDocs=${manifest.handbookDocs.length}, projects=${manifest.projects.length})`,
  );
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runCli();
}
