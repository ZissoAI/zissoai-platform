import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SCRIPT_HASH_PLACEHOLDER = '{{SCRIPT_HASHES}}';

const EXECUTABLE_SCRIPT_TYPES = new Set([
  '',
  'module',
  'text/javascript',
  'application/javascript',
  'text/ecmascript',
  'application/ecmascript',
]);

const APPS = ['media', 'handbook'] as const;
export type TargetApp = (typeof APPS)[number];

export interface AppCspResult {
  readonly app: TargetApp;
  readonly skipped: boolean;
  readonly htmlFilesScanned: number;
  readonly hashes: readonly string[];
  readonly outputPath: string;
}

function collectHtmlFiles(dirPath: string): string[] {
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
      } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.html') {
        results.push(fullPath);
      }
    }
  };

  walk(dirPath);
  return results;
}

function hasSrcAttribute(attributes: string): boolean {
  return /(?:^|\s)src(?:\s*=|\s|$)/i.test(attributes);
}

function extractTypeAttribute(attributes: string): string | null {
  const match = /(?:^|\s)type\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attributes);
  if (!match) return null;
  const raw = match[1] ?? match[2] ?? match[3] ?? '';
  const mimeType = raw.trim().toLowerCase().split(';')[0]?.trim() ?? '';
  return mimeType;
}

/**
 * Extracts executable inline `<script>` bodies from an HTML document.
 * Ignores external `<script src="...">` and non-executable data scripts such as
 * `<script type="application/ld+json">` and `<script type="application/json">`.
 */
export function extractInlineScriptBodies(html: string): string[] {
  const bodies: string[] = [];
  const scriptRegex = /<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/script>/gi;

  let match: RegExpExecArray | null = scriptRegex.exec(html);
  while (match !== null) {
    const attrs = match[1] ?? '';
    const rawBody = match[2] ?? '';

    if (!hasSrcAttribute(attrs) && rawBody.length > 0) {
      const scriptType = extractTypeAttribute(attrs);
      if (scriptType === null || EXECUTABLE_SCRIPT_TYPES.has(scriptType)) {
        // HTML5 parsers normalize CRLF / CR to LF before computing inline script hashes.
        const normalizedBody = rawBody.replace(/\r\n?/g, '\n');
        bodies.push(normalizedBody);
      }
    }

    match = scriptRegex.exec(html);
  }

  return bodies;
}

export function computeCspSha256Hash(scriptBody: string): string {
  const digest = createHash('sha256').update(scriptBody, 'utf8').digest('base64');
  return `'sha256-${digest}'`;
}

export function collectAppCspHashes(distDir: string): {
  htmlFilesScanned: number;
  hashes: string[];
} {
  const htmlFiles = collectHtmlFiles(distDir);
  const hashSet = new Set<string>();

  for (const htmlPath of htmlFiles) {
    const html = readFileSync(htmlPath, 'utf-8');
    const inlineBodies = extractInlineScriptBodies(html);
    for (const body of inlineBodies) {
      hashSet.add(computeCspSha256Hash(body));
    }
  }

  return {
    htmlFilesScanned: htmlFiles.length,
    hashes: Array.from(hashSet).sort((a, b) => a.localeCompare(b)),
  };
}

function assertStrictScriptSrcCsp(headersContent: string, app: TargetApp): void {
  if (headersContent.includes(SCRIPT_HASH_PLACEHOLDER)) {
    throw new Error(
      `[generate:csp] Unresolved ${SCRIPT_HASH_PLACEHOLDER} placeholder remains in apps/${app}/dist/_headers`,
    );
  }

  const cspLine = headersContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.toLowerCase().startsWith('content-security-policy:'));

  if (!cspLine) {
    throw new Error(
      `[generate:csp] Missing Content-Security-Policy header in apps/${app}/dist/_headers`,
    );
  }

  const scriptSrcMatch = /script-src\s+([^;]+)/i.exec(cspLine);
  if (!scriptSrcMatch) {
    throw new Error(`[generate:csp] Missing script-src directive in apps/${app}/dist/_headers CSP`);
  }

  const scriptSrcValue = scriptSrcMatch[1] ?? '';
  if (scriptSrcValue.includes("'unsafe-inline'")) {
    throw new Error(
      `[generate:csp] Forbidden 'unsafe-inline' detected in script-src for apps/${app}/dist/_headers`,
    );
  }
  if (!scriptSrcValue.includes("'self'") || !scriptSrcValue.includes("'wasm-unsafe-eval'")) {
    throw new Error(
      `[generate:csp] script-src for apps/${app}/dist/_headers must retain 'self' and 'wasm-unsafe-eval'`,
    );
  }
}

export function generateCspHeadersForApp(workspaceRoot: string, app: TargetApp): AppCspResult {
  const distDir = resolve(workspaceRoot, `apps/${app}/dist`);
  const outputPath = resolve(distDir, '_headers');

  if (!existsSync(distDir)) {
    return {
      app,
      skipped: true,
      htmlFilesScanned: 0,
      hashes: [],
      outputPath,
    };
  }

  const templatePath = resolve(workspaceRoot, `apps/${app}/public/_headers`);
  if (!existsSync(templatePath)) {
    throw new Error(`[generate:csp] Missing template header file: ${templatePath}`);
  }

  const template = readFileSync(templatePath, 'utf-8');
  if (!template.includes(SCRIPT_HASH_PLACEHOLDER)) {
    throw new Error(
      `[generate:csp] Template ${templatePath} does not contain ${SCRIPT_HASH_PLACEHOLDER}`,
    );
  }

  const { htmlFilesScanned, hashes } = collectAppCspHashes(distDir);
  const hashTokenString = hashes.join(' ');
  const resolvedHeaders = template
    .replaceAll(SCRIPT_HASH_PLACEHOLDER, hashTokenString)
    .replace(/script-src\s+([^;\n]*?)\s+;/g, 'script-src $1;');

  assertStrictScriptSrcCsp(resolvedHeaders, app);
  writeFileSync(outputPath, resolvedHeaders, 'utf-8');

  return {
    app,
    skipped: false,
    htmlFilesScanned,
    hashes,
    outputPath,
  };
}

function runCli(): void {
  const workspaceRoot = resolve(import.meta.dirname, '..');
  let processedApps = 0;

  for (const app of APPS) {
    const result = generateCspHeadersForApp(workspaceRoot, app);
    if (result.skipped) {
      console.log(
        `[generate:csp] skipped apps/${app} (dist/ not built yet — independent app build supported).`,
      );
      continue;
    }

    processedApps += 1;
    console.log(
      `[generate:csp] apps/${app}: scanned ${result.htmlFilesScanned} HTML file(s), injected ${result.hashes.length} unique SHA-256 script hash(es) into apps/${app}/dist/_headers`,
    );
  }

  if (processedApps === 0) {
    console.log('[generate:csp] No built app dist/ directories found; nothing to update.');
  }
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runCli();
}
