import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_HOST = '127.0.0.1';
export const DEFAULT_MEDIA_PORT = Number(process.env.E2E_MEDIA_PORT ?? 4331);
export const DEFAULT_HANDBOOK_PORT = Number(process.env.E2E_HANDBOOK_PORT ?? 4332);

export const MEDIA_ORIGIN = `http://${DEFAULT_HOST}:${DEFAULT_MEDIA_PORT}`;
export const HANDBOOK_ORIGIN = `http://${DEFAULT_HOST}:${DEFAULT_HANDBOOK_PORT}`;

export interface HeaderEntry {
  readonly name: string;
  readonly value: string;
}

export interface HeaderRule {
  readonly pattern: string;
  readonly headers: readonly HeaderEntry[];
}

export interface StaticSiteServerOptions {
  readonly name: string;
  readonly distDir: string;
  readonly host?: string;
  readonly port: number;
}

export interface RunningDualServers {
  readonly mediaUrl: string;
  readonly handbookUrl: string;
  readonly mediaServer: Server;
  readonly handbookServer: Server;
  readonly close: () => Promise<void>;
}

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_filter': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

/**
 * Parses a Cloudflare Workers / Pages `_headers` file into ordered path rules.
 */
export function parseHeadersFile(rawContent: string): HeaderRule[] {
  const rules: Array<{ pattern: string; headers: HeaderEntry[] }> = [];
  let current: { pattern: string; headers: HeaderEntry[] } | null = null;

  for (const rawLine of rawContent.replace(/\r\n/g, '\n').split('\n')) {
    const trimmed = rawLine.trim();
    if (trimmed.length === 0 || trimmed.startsWith('#')) {
      continue;
    }

    if (/^\s+/.test(rawLine)) {
      if (!current) {
        continue;
      }
      const colonIdx = trimmed.indexOf(':');
      if (colonIdx <= 0) {
        continue;
      }
      const name = trimmed.slice(0, colonIdx).trim();
      const value = trimmed.slice(colonIdx + 1).trim();
      if (name.length > 0) {
        current.headers.push({ name, value });
      }
    } else {
      current = { pattern: trimmed, headers: [] };
      rules.push(current);
    }
  }

  return rules;
}

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches a Cloudflare `_headers` path rule pattern (e.g. `/*`, `/_astro/*`) against a URL pathname.
 */
export function matchesHeaderPattern(pattern: string, pathname: string): boolean {
  const regexBody = pattern
    .split('*')
    .map((segment) =>
      segment
        .split(/(:[A-Za-z0-9_]+)/)
        .map((part) => (part.startsWith(':') ? '[^/]+' : escapeRegExp(part)))
        .join(''),
    )
    .join('.*');

  return new RegExp(`^${regexBody}$`).test(pathname);
}

/**
 * Computes the exact HTTP headers to apply for a given pathname from parsed `_headers` rules.
 */
export function collectMatchedHeaders(
  rules: readonly HeaderRule[],
  pathname: string,
): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const rule of rules) {
    if (matchesHeaderPattern(rule.pattern, pathname)) {
      for (const entry of rule.headers) {
        headers[entry.name] = entry.value;
      }
    }
  }
  return headers;
}

function loadHeadersRules(distDir: string, siteName: string): HeaderRule[] {
  const headersPath = resolve(distDir, '_headers');
  if (!existsSync(headersPath)) {
    throw new Error(
      `[static-server:${siteName}] Missing generated _headers file at ${headersPath}. Run "pnpm build" first.`,
    );
  }
  const content = readFileSync(headersPath, 'utf-8');
  const rules = parseHeadersFile(content);
  const rootHeaders = collectMatchedHeaders(rules, '/');
  const hasCsp = Object.keys(rootHeaders).some(
    (key) => key.toLowerCase() === 'content-security-policy',
  );
  if (!hasCsp) {
    throw new Error(
      `[static-server:${siteName}] Missing Content-Security-Policy header in ${headersPath}.`,
    );
  }
  return rules;
}

function isSafeChildPath(baseDir: string, candidatePath: string): boolean {
  return candidatePath === baseDir || candidatePath.startsWith(`${baseDir}${sep}`);
}

function resolveStaticFile(distDir: string, pathname: string): string | null {
  const stripped = pathname.replace(/^\/+/, '');
  const candidate = resolve(distDir, stripped);
  if (!isSafeChildPath(distDir, candidate)) {
    return null;
  }

  if (existsSync(candidate)) {
    const stats = statSync(candidate);
    if (stats.isFile()) {
      return candidate;
    }
    if (stats.isDirectory()) {
      const indexFile = resolve(candidate, 'index.html');
      if (existsSync(indexFile) && statSync(indexFile).isFile()) {
        return indexFile;
      }
    }
  }

  if (!extname(candidate)) {
    const htmlCandidate = `${candidate}.html`;
    if (
      isSafeChildPath(distDir, htmlCandidate) &&
      existsSync(htmlCandidate) &&
      statSync(htmlCandidate).isFile()
    ) {
      return htmlCandidate;
    }
    const dirIndex = resolve(candidate, 'index.html');
    if (isSafeChildPath(distDir, dirIndex) && existsSync(dirIndex) && statSync(dirIndex).isFile()) {
      return dirIndex;
    }
  }

  return null;
}

function getMimeType(filePath: string): string {
  const ext = extname(filePath).toLowerCase();
  return MIME_TYPES[ext] ?? 'application/octet-stream';
}

export function createStaticSiteServer(options: StaticSiteServerOptions): Server {
  const distDir = resolve(options.distDir);
  if (!existsSync(distDir)) {
    throw new Error(
      `[static-server:${options.name}] Missing build directory at ${distDir}. Run "pnpm build" first.`,
    );
  }

  const headerRules = loadHeadersRules(distDir, options.name);

  return createServer((req: IncomingMessage, res: ServerResponse) => {
    const method = req.method ?? 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    let pathname: string;
    try {
      const parsedUrl = new URL(req.url ?? '/', `http://${options.host ?? DEFAULT_HOST}`);
      pathname = decodeURIComponent(parsedUrl.pathname);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }

    const matchedHeaders = collectMatchedHeaders(headerRules, pathname);
    const resolvedFile = resolveStaticFile(distDir, pathname);

    if (resolvedFile) {
      const body = readFileSync(resolvedFile);
      res.writeHead(200, {
        ...matchedHeaders,
        'Content-Type': getMimeType(resolvedFile),
        'Content-Length': String(body.byteLength),
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(body);
      }
      return;
    }

    const notFoundPath = resolve(distDir, '404.html');
    if (existsSync(notFoundPath) && statSync(notFoundPath).isFile()) {
      const body = readFileSync(notFoundPath);
      res.writeHead(404, {
        ...matchedHeaders,
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': String(body.byteLength),
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(body);
      }
      return;
    }

    const fallbackBody = Buffer.from('404 Not Found', 'utf-8');
    res.writeHead(404, {
      ...matchedHeaders,
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': String(fallbackBody.byteLength),
    });
    if (method === 'HEAD') {
      res.end();
    } else {
      res.end(fallbackBody);
    }
  });
}

function listenServer(server: Server, host: string, port: number): Promise<void> {
  return new Promise((resolvePromise, rejectPromise) => {
    server.once('error', rejectPromise);
    server.listen(port, host, () => {
      server.off('error', rejectPromise);
      resolvePromise();
    });
  });
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolvePromise, rejectPromise) => {
    server.close((err) => {
      if (err) {
        rejectPromise(err);
      } else {
        resolvePromise();
      }
    });
  });
}

export async function startDualStaticServers(
  workspaceRoot: string,
  ports?: { readonly mediaPort?: number; readonly handbookPort?: number },
): Promise<RunningDualServers> {
  const mediaPort = ports?.mediaPort ?? DEFAULT_MEDIA_PORT;
  const handbookPort = ports?.handbookPort ?? DEFAULT_HANDBOOK_PORT;

  const mediaServer = createStaticSiteServer({
    name: 'media',
    distDir: resolve(workspaceRoot, 'apps/media/dist'),
    host: DEFAULT_HOST,
    port: mediaPort,
  });

  const handbookServer = createStaticSiteServer({
    name: 'handbook',
    distDir: resolve(workspaceRoot, 'apps/handbook/dist'),
    host: DEFAULT_HOST,
    port: handbookPort,
  });

  await Promise.all([
    listenServer(mediaServer, DEFAULT_HOST, mediaPort),
    listenServer(handbookServer, DEFAULT_HOST, handbookPort),
  ]);

  return {
    mediaUrl: `http://${DEFAULT_HOST}:${mediaPort}`,
    handbookUrl: `http://${DEFAULT_HOST}:${handbookPort}`,
    mediaServer,
    handbookServer,
    close: async () => {
      await Promise.all([closeServer(mediaServer), closeServer(handbookServer)]);
    },
  };
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  const workspaceRoot = resolve(import.meta.dirname, '../..');
  startDualStaticServers(workspaceRoot)
    .then((servers) => {
      console.log(
        `[static-server] Media serving ${servers.mediaUrl} (apps/media/dist with _headers CSP)`,
      );
      console.log(
        `[static-server] Handbook serving ${servers.handbookUrl} (apps/handbook/dist with _headers CSP)`,
      );

      const shutdown = (): void => {
        void servers.close().finally(() => {
          process.exit(0);
        });
      };

      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err: unknown) => {
      console.error('[static-server] Failed to start:', err);
      process.exit(1);
    });
}
