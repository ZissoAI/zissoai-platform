import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface SecurityFinding {
  readonly file: string;
  readonly rule: string;
  readonly detail: string;
}

interface SecretPattern {
  readonly name: string;
  readonly regex: RegExp;
}

const EXCLUDED_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.astro',
  '.cache',
  '.tmp-scale-fixtures',
  'playwright-report',
  'test-results',
]);

const EXCLUDED_REL_PREFIXES = ['tests/fixtures/'];

const EXCLUDED_FILES = new Set(['pnpm-lock.yaml']);

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
  '.ico',
  '.pdf',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.wasm',
  '.zip',
  '.gz',
  '.mp4',
  '.webm',
]);

const APPROVED_ALLOW_BUILDS = new Set(['esbuild']);

// Patterns are assembled cleanly so this scanner script does not self-match its own regex definitions.
const SECRET_PATTERNS: readonly SecretPattern[] = [
  {
    name: 'aws-access-key-id',
    regex: new RegExp(`\\b(?:A${'KIA'}|A${'SIA'})[0-9A-Z]{16}\\b`),
  },
  {
    name: 'github-classic-token',
    regex: new RegExp(`\\b(?:g${'hp'}|g${'ho'}|g${'hu'}|g${'hs'}|g${'hr'})_[A-Za-z0-9]{36}\\b`),
  },
  {
    name: 'github-fine-grained-pat',
    regex: new RegExp(`\\bgithub_${'pat'}_[A-Za-z0-9_]{22,}\\b`),
  },
  {
    name: 'private-key-header',
    regex: new RegExp(`-----${'BEGIN'} (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----`),
  },
  {
    name: 'cloudflare-api-token-assignment',
    regex:
      /\bCLOUDFLARE_(?:API_TOKEN|API_KEY|GLOBAL_API_KEY)\s*[:=]\s*['"]?(?!\$\{\{)[A-Za-z0-9_-]{30,}['"]?/,
  },
  {
    name: 'slack-token',
    regex: new RegExp(`\\bx${'ox'}[baprs]-[A-Za-z0-9-]{10,}\\b`),
  },
  {
    name: 'google-api-key',
    regex: new RegExp(`\\bA${'Iza'}[0-9A-Za-z_-]{35}\\b`),
  },
  {
    name: 'openai-or-anthropic-key',
    regex: new RegExp(`\\bs${'k'}-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}\\b`),
  },
  {
    name: 'generic-hardcoded-secret',
    regex:
      /\b(?:api[_-]?key|api[_-]?secret|auth[_-]?token|access[_-]?token|secret[_-]?key|private[_-]?key)\s*[:=]\s*['"](?!\$\{\{)(?!.*(?:example|placeholder|dummy|your[-_]|changeme|redact|test[-_]?token|xxx))[A-Za-z0-9/+_.-]{20,}['"]/i,
  },
];

function walkWorkspaceFiles(workspaceRoot: string): {
  readonly scannedFiles: string[];
  readonly forbiddenEnvFiles: string[];
} {
  const scannedFiles: string[] = [];
  const forbiddenEnvFiles: string[] = [];

  const walk = (currentDir: string): void => {
    const entries = readdirSync(currentDir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      if (entry.isDirectory() && EXCLUDED_DIRS.has(entry.name)) {
        continue;
      }

      const fullPath = resolve(currentDir, entry.name);
      const relPath = relative(workspaceRoot, fullPath).replace(/\\/g, '/');

      if (EXCLUDED_REL_PREFIXES.some((prefix) => relPath.startsWith(prefix))) {
        continue;
      }

      if (entry.isDirectory()) {
        walk(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;

      if (
        (entry.name === '.env' || entry.name.startsWith('.env.')) &&
        entry.name !== '.env.example' &&
        entry.name !== '.env.sample'
      ) {
        forbiddenEnvFiles.push(relPath);
        continue;
      }

      if (EXCLUDED_FILES.has(entry.name)) continue;
      if (BINARY_EXTENSIONS.has(extname(entry.name).toLowerCase())) continue;

      scannedFiles.push(fullPath);
    }
  };

  walk(workspaceRoot);
  return { scannedFiles, forbiddenEnvFiles };
}

function scanSecretsInFiles(workspaceRoot: string, files: readonly string[]): SecurityFinding[] {
  const findings: SecurityFinding[] = [];

  for (const filePath of files) {
    const relPath = relative(workspaceRoot, filePath).replace(/\\/g, '/');
    const content = readFileSync(filePath, 'utf-8');
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] ?? '';
      for (const pattern of SECRET_PATTERNS) {
        if (pattern.regex.test(line)) {
          findings.push({
            file: `${relPath}:${i + 1}`,
            rule: pattern.name,
            detail: 'Potential hardcoded secret or credential detected',
          });
        }
      }
    }
  }

  return findings;
}

function auditHeadersFiles(workspaceRoot: string): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const templateFiles = ['apps/media/public/_headers', 'apps/handbook/public/_headers'];
  const distFiles = ['apps/media/dist/_headers', 'apps/handbook/dist/_headers'];

  for (const relPath of templateFiles) {
    const fullPath = resolve(workspaceRoot, relPath);
    if (!existsSync(fullPath)) {
      findings.push({
        file: relPath,
        rule: 'headers-template-required',
        detail: 'Missing required Cloudflare _headers template file',
      });
    }
  }

  for (const relPath of [...templateFiles, ...distFiles]) {
    const fullPath = resolve(workspaceRoot, relPath);
    if (!existsSync(fullPath)) continue;

    const lines = readFileSync(fullPath, 'utf-8').split(/\r?\n/);
    const directiveLines = lines
      .map((line, index) => ({ line: line.trim(), lineNo: index + 1 }))
      .filter(({ line }) => line.length > 0 && !line.startsWith('#'));

    let hasNoSniff = false;
    let hasReferrerPolicy = false;
    let hasPermissionsPolicy = false;
    let hasFrameOptionsDeny = false;
    let hasCsp = false;

    for (const { line, lineNo } of directiveLines) {
      const lower = line.toLowerCase();

      if (lower.startsWith('strict-transport-security:')) {
        if (lower.includes('includesubdomains') || lower.includes('preload')) {
          findings.push({
            file: `${relPath}:${lineNo}`,
            rule: 'hsts-no-subdomains-or-preload',
            detail:
              'HSTS includeSubDomains/preload is forbidden without explicit domain-owner approval (MASTER_SPEC 19.1)',
          });
        }
      } else if (lower.includes('includesubdomains') || /\bpreload\b/.test(lower)) {
        findings.push({
          file: `${relPath}:${lineNo}`,
          rule: 'hsts-no-subdomains-or-preload',
          detail: 'Unexpected HSTS includeSubDomains/preload directive found in _headers',
        });
      }

      if (lower === 'x-content-type-options: nosniff') hasNoSniff = true;
      if (lower.startsWith('referrer-policy:')) hasReferrerPolicy = true;
      if (lower.startsWith('permissions-policy:')) hasPermissionsPolicy = true;
      if (lower === 'x-frame-options: deny') hasFrameOptionsDeny = true;

      if (lower.startsWith('content-security-policy:')) {
        hasCsp = true;
        if (!lower.includes("frame-ancestors 'none'")) {
          findings.push({
            file: `${relPath}:${lineNo}`,
            rule: 'csp-frame-ancestors',
            detail: "CSP must set frame-ancestors 'none'",
          });
        }
        const scriptSrcMatch = /script-src\s+([^;]+)/i.exec(line);
        const scriptSrc = scriptSrcMatch?.[1] ?? '';
        if (scriptSrc.includes("'unsafe-inline'") || scriptSrc.includes("'unsafe-eval'")) {
          findings.push({
            file: `${relPath}:${lineNo}`,
            rule: 'csp-strict-script-src',
            detail: "CSP script-src must not use 'unsafe-inline' or 'unsafe-eval'",
          });
        }
      }
    }

    if (!hasNoSniff) {
      findings.push({
        file: relPath,
        rule: 'headers-nosniff',
        detail: 'Missing X-Content-Type-Options: nosniff',
      });
    }
    if (!hasReferrerPolicy) {
      findings.push({
        file: relPath,
        rule: 'headers-referrer-policy',
        detail: 'Missing Referrer-Policy header',
      });
    }
    if (!hasPermissionsPolicy) {
      findings.push({
        file: relPath,
        rule: 'headers-permissions-policy',
        detail: 'Missing Permissions-Policy header',
      });
    }
    if (!hasFrameOptionsDeny) {
      findings.push({
        file: relPath,
        rule: 'headers-x-frame-options',
        detail: 'Missing X-Frame-Options: DENY',
      });
    }
    if (!hasCsp) {
      findings.push({
        file: relPath,
        rule: 'headers-csp',
        detail: 'Missing Content-Security-Policy header',
      });
    }
  }

  return findings;
}

function auditPnpmWorkspaceAllowBuilds(workspaceRoot: string): SecurityFinding[] {
  const findings: SecurityFinding[] = [];
  const relPath = 'pnpm-workspace.yaml';
  const fullPath = resolve(workspaceRoot, relPath);

  if (!existsSync(fullPath)) {
    findings.push({
      file: relPath,
      rule: 'pnpm-workspace-required',
      detail: 'Missing pnpm-workspace.yaml',
    });
    return findings;
  }

  const lines = readFileSync(fullPath, 'utf-8').split(/\r?\n/);
  const allowBuildsIdx = lines.findIndex((line) => /^allowBuilds\s*:/.test(line.trim()));

  if (allowBuildsIdx === -1) {
    findings.push({
      file: relPath,
      rule: 'pnpm-allow-builds-required',
      detail: 'pnpm-workspace.yaml must declare an explicit allowBuilds allowlist',
    });
    return findings;
  }

  const allowedEntries: Array<{ pkg: string; enabled: boolean; lineNo: number }> = [];
  for (let i = allowBuildsIdx + 1; i < lines.length; i += 1) {
    const raw = lines[i] ?? '';
    if (raw.trim() === '' || raw.trim().startsWith('#')) continue;
    if (!/^\s+/.test(raw)) break;

    const match = /^\s+['"]?([^'":\s]+)['"]?\s*:\s*(true|false)\s*(?:#.*)?$/.exec(raw);
    if (!match) {
      findings.push({
        file: `${relPath}:${i + 1}`,
        rule: 'pnpm-allow-builds-format',
        detail: `Unrecognized allowBuilds entry: ${raw.trim()}`,
      });
      continue;
    }

    const pkg = match[1] ?? '';
    const enabled = match[2] === 'true';
    allowedEntries.push({ pkg, enabled, lineNo: i + 1 });
  }

  if (allowedEntries.length === 0) {
    findings.push({
      file: `${relPath}:${allowBuildsIdx + 1}`,
      rule: 'pnpm-allow-builds-empty',
      detail: 'allowBuilds section is empty',
    });
    return findings;
  }

  for (const entry of allowedEntries) {
    if (entry.pkg.includes('*')) {
      findings.push({
        file: `${relPath}:${entry.lineNo}`,
        rule: 'pnpm-allow-builds-no-wildcard',
        detail: `Wildcard "${entry.pkg}" is forbidden in pnpm-workspace.yaml allowBuilds`,
      });
    } else if (entry.enabled && !APPROVED_ALLOW_BUILDS.has(entry.pkg)) {
      findings.push({
        file: `${relPath}:${entry.lineNo}`,
        rule: 'pnpm-allow-builds-unapproved',
        detail: `Unapproved package "${entry.pkg}" enabled in allowBuilds (approved: ${Array.from(APPROVED_ALLOW_BUILDS).join(', ')})`,
      });
    }
  }

  return findings;
}

function runCli(): void {
  const workspaceRoot = resolve(import.meta.dirname, '..');
  const findings: SecurityFinding[] = [];

  const { scannedFiles, forbiddenEnvFiles } = walkWorkspaceFiles(workspaceRoot);

  for (const envRelPath of forbiddenEnvFiles) {
    findings.push({
      file: envRelPath,
      rule: 'no-env-files',
      detail: 'Unignored .env file detected in repository workspace',
    });
  }

  findings.push(...scanSecretsInFiles(workspaceRoot, scannedFiles));
  findings.push(...auditHeadersFiles(workspaceRoot));
  findings.push(...auditPnpmWorkspaceAllowBuilds(workspaceRoot));

  if (findings.length > 0) {
    console.error(`[audit:security] FAILED with ${findings.length} security finding(s):`);
    for (const finding of findings) {
      console.error(`  - [${finding.rule}] ${finding.file}: ${finding.detail}`);
    }
    process.exit(1);
  }

  console.log(
    `[audit:security] PASS: scanned ${scannedFiles.length} workspace file(s), 0 secrets, 0 .env files, HSTS/CSP headers & pnpm allowBuilds allowlist verified.`,
  );
}

const isMainModule =
  typeof process.argv[1] === 'string' &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  runCli();
}
