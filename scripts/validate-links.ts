import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, posix, relative, resolve } from 'node:path';
import { contentManifestSchema } from '@zissoai/content-schema';
import { getHandbookOrigin, getMediaOrigin } from '@zissoai/site-config';

interface LinkError {
  readonly site: 'media' | 'handbook' | 'discovery';
  readonly source: string;
  readonly target: string;
  readonly reason: string;
}

interface LinkWarning {
  readonly category: 'pre-approval-handbook' | 'missing-favicon';
  readonly target: string;
  readonly reason: string;
}

interface ExtractedLink {
  readonly tagName: string;
  readonly rel: string;
  readonly attr: 'href' | 'src';
  readonly value: string;
}

const SKIP_SCHEMES = ['mailto:', 'tel:', 'data:', 'javascript:', 'blob:'];

function collectFilesByExt(dirPath: string, extensions: ReadonlySet<string>): string[] {
  if (!existsSync(dirPath)) return [];
  const results: string[] = [];

  const walk = (current: string): void => {
    const entries = readdirSync(current, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entry of entries) {
      const fullPath = resolve(current, entry.name);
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

function isExistingFile(filePath: string): boolean {
  try {
    return existsSync(filePath) && statSync(filePath).isFile();
  } catch {
    return false;
  }
}

/**
 * Collects all existing Handbook doc URL paths (including pre-approval drafts)
 * from `apps/handbook/src/content/docs` so cross-site links to authored-but-unapproved
 * docs can be distinguished from genuinely broken URLs prior to launch approval.
 */
function collectHandbookSourceDocPaths(handbookDocsRoot: string): Set<string> {
  const paths = new Set<string>();
  const files = collectFilesByExt(handbookDocsRoot, new Set(['.md', '.mdx']));
  for (const filePath of files) {
    const rel = relative(handbookDocsRoot, filePath).replace(/\\/g, '/');
    const noExt = rel.replace(/\.(mdx|md)$/i, '');
    if (noExt === 'index') {
      paths.add('/');
    } else if (noExt.endsWith('/index')) {
      paths.add(`/${noExt.slice(0, -'/index'.length)}/`);
    } else {
      paths.add(`/${noExt}/`);
    }
  }
  return paths;
}

/**
 * Resolves a site-internal path (e.g. `/articles/`, `/_astro/app.css`, `../about/`)
 * against a built static `dist/` directory.
 */
function doesPathResolveInDist(
  distRoot: string,
  rawPath: string,
  currentHtmlRelPosix: string,
  allowDirectoryIndex: boolean,
): { readonly ok: boolean; readonly normalizedPath: string; readonly reason?: string } {
  const withoutHash = rawPath.split('#')[0] ?? '';
  const pathOnly = withoutHash.split('?')[0] ?? '';
  if (!pathOnly) {
    return { ok: true, normalizedPath: currentHtmlRelPosix };
  }

  let decoded: string;
  try {
    decoded = decodeURIComponent(pathOnly);
  } catch {
    return { ok: false, normalizedPath: pathOnly, reason: 'Malformed URI percent-encoding' };
  }

  let normalizedPosix: string;
  if (decoded.startsWith('/')) {
    normalizedPosix = posix.normalize(decoded);
  } else {
    const baseDir = posix.dirname(`/${currentHtmlRelPosix}`);
    normalizedPosix = posix.normalize(posix.join(baseDir, decoded));
  }

  if (normalizedPosix.startsWith('/..') || normalizedPosix === '/..') {
    return { ok: false, normalizedPath: normalizedPosix, reason: 'Path escapes dist root' };
  }

  const relFromRoot = normalizedPosix.replace(/^\/+/, '');
  if (!relFromRoot) {
    const indexFile = resolve(distRoot, 'index.html');
    return isExistingFile(indexFile)
      ? { ok: true, normalizedPath: '/' }
      : { ok: false, normalizedPath: '/', reason: 'Missing root index.html' };
  }

  if (normalizedPosix.endsWith('/')) {
    const dirIndex = resolve(distRoot, relFromRoot, 'index.html');
    if (isExistingFile(dirIndex)) {
      return { ok: true, normalizedPath: normalizedPosix };
    }
    // Starlight emits `<link rel="canonical" href=".../404/">` on its built `404.html`.
    if (
      allowDirectoryIndex &&
      relFromRoot === '404/' &&
      isExistingFile(resolve(distRoot, '404.html'))
    ) {
      return { ok: true, normalizedPath: normalizedPosix };
    }
    return {
      ok: false,
      normalizedPath: normalizedPosix,
      reason: `Missing built index file: ${relFromRoot}index.html`,
    };
  }

  const exactFile = resolve(distRoot, relFromRoot);
  if (isExistingFile(exactFile)) {
    return { ok: true, normalizedPath: normalizedPosix };
  }

  if (allowDirectoryIndex) {
    const dirIndex = resolve(distRoot, relFromRoot, 'index.html');
    if (isExistingFile(dirIndex)) {
      return { ok: true, normalizedPath: normalizedPosix };
    }
  }

  return {
    ok: false,
    normalizedPath: normalizedPosix,
    reason: `Target file not found in dist: ${relFromRoot}`,
  };
}

function stripNonHtmlBlocks(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (match) => {
      const openTagEnd = match.indexOf('>');
      return openTagEnd !== -1 ? `${match.slice(0, openTagEnd + 1)}</script>` : '';
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

function extractHtmlLinks(html: string): ExtractedLink[] {
  const cleaned = stripNonHtmlBlocks(html);
  const links: ExtractedLink[] = [];
  const tagRegex = /<([a-zA-Z][a-zA-Z0-9:-]*)\b[^>]*>/g;
  const attrRegex = /\b(href|src)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  const relRegex = /\brel\s*=\s*(?:"([^"]*)"|'([^']*)')/i;

  let tagMatch: RegExpExecArray | null = tagRegex.exec(cleaned);
  while (tagMatch !== null) {
    const tagText = tagMatch[0];
    const tagName = (tagMatch[1] ?? '').toLowerCase();
    const relMatch = relRegex.exec(tagText);
    const rel = (relMatch?.[1] ?? relMatch?.[2] ?? '').toLowerCase().trim();

    attrRegex.lastIndex = 0;
    let attrMatch: RegExpExecArray | null = attrRegex.exec(tagText);
    while (attrMatch !== null) {
      const attr = (attrMatch[1] ?? 'href').toLowerCase() as 'href' | 'src';
      const value = (attrMatch[2] ?? attrMatch[3] ?? '').trim();
      if (value.length > 0) {
        links.push({ tagName, rel, attr, value });
      }
      attrMatch = attrRegex.exec(tagText);
    }
    tagMatch = tagRegex.exec(cleaned);
  }

  return links;
}

function validateJsonLdScripts(
  html: string,
  site: 'media' | 'handbook',
  relSource: string,
  errors: LinkError[],
): number {
  const ldRegex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let count = 0;
  let match: RegExpExecArray | null = ldRegex.exec(html);
  while (match !== null) {
    count += 1;
    const raw = (match[1] ?? '').trim();
    try {
      JSON.parse(raw);
    } catch (err) {
      errors.push({
        site,
        source: relSource,
        target: '<script type="application/ld+json">',
        reason: `Invalid JSON-LD syntax: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
    match = ldRegex.exec(html);
  }
  return count;
}

function extractXmlTagValues(xml: string, tagName: string): string[] {
  const regex = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'gi');
  const values: string[] = [];
  let match: RegExpExecArray | null = regex.exec(xml);
  while (match !== null) {
    const raw = (match[1] ?? '').trim();
    const unwrapped = raw.replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1').trim();
    if (unwrapped) {
      values.push(unwrapped);
    }
    match = regex.exec(xml);
  }
  return values;
}

function validateSitemapIndex(
  site: 'media' | 'handbook',
  distRoot: string,
  origin: string,
  errors: LinkError[],
): number {
  const indexPath = resolve(distRoot, 'sitemap-index.xml');
  if (!isExistingFile(indexPath)) {
    errors.push({
      site: 'discovery',
      source: `${site}/sitemap-index.xml`,
      target: 'sitemap-index.xml',
      reason: 'Missing sitemap-index.xml in dist',
    });
    return 0;
  }

  const indexXml = readFileSync(indexPath, 'utf-8');
  if (!indexXml.includes('<sitemapindex')) {
    errors.push({
      site: 'discovery',
      source: `${site}/sitemap-index.xml`,
      target: 'sitemap-index.xml',
      reason: 'Invalid sitemap-index.xml (missing <sitemapindex> root element)',
    });
    return 0;
  }

  const childLocs = extractXmlTagValues(indexXml, 'loc');
  if (childLocs.length === 0) {
    errors.push({
      site: 'discovery',
      source: `${site}/sitemap-index.xml`,
      target: '<loc>',
      reason: 'sitemap-index.xml contains no child sitemap <loc> entries',
    });
    return 0;
  }

  let checkedUrls = 0;
  for (const childUrl of childLocs) {
    let pathname: string;
    try {
      pathname = new URL(childUrl).pathname;
    } catch {
      errors.push({
        site: 'discovery',
        source: `${site}/sitemap-index.xml`,
        target: childUrl,
        reason: 'Invalid child sitemap URL',
      });
      continue;
    }

    const childFilePath = resolve(distRoot, pathname.replace(/^\/+/, ''));
    if (!isExistingFile(childFilePath)) {
      errors.push({
        site: 'discovery',
        source: `${site}/sitemap-index.xml`,
        target: childUrl,
        reason: `Referenced child sitemap not found: ${pathname}`,
      });
      continue;
    }

    const childXml = readFileSync(childFilePath, 'utf-8');
    const pageLocs = extractXmlTagValues(childXml, 'loc');
    for (const pageUrl of pageLocs) {
      if (pageUrl === origin || pageUrl.startsWith(`${origin}/`)) {
        checkedUrls += 1;
        const pagePath = new URL(pageUrl).pathname;
        const resolved = doesPathResolveInDist(distRoot, pagePath, 'sitemap.xml', true);
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: `${site}${pathname}`,
            target: pageUrl,
            reason: resolved.reason ?? 'Broken sitemap URL',
          });
        }
      }
    }
  }

  return checkedUrls;
}

function validateRobotsTxt(
  site: 'media' | 'handbook',
  distRoot: string,
  errors: LinkError[],
): void {
  const robotsPath = resolve(distRoot, 'robots.txt');
  if (!isExistingFile(robotsPath)) {
    errors.push({
      site: 'discovery',
      source: `${site}/robots.txt`,
      target: 'robots.txt',
      reason: 'Missing robots.txt in dist',
    });
    return;
  }

  const content = readFileSync(robotsPath, 'utf-8');
  if (!/^Sitemap:\s*https?:\/\/.+\/sitemap-index\.xml\s*$/m.test(content)) {
    errors.push({
      site: 'discovery',
      source: `${site}/robots.txt`,
      target: 'Sitemap',
      reason: 'robots.txt must declare a valid Sitemap URL ending in /sitemap-index.xml',
    });
  }
}

function main(): void {
  const strictCrossSite = process.argv.includes('--strict-cross-site');
  const workspaceRoot = resolve(import.meta.dirname, '..');
  const mediaDist = resolve(workspaceRoot, 'apps/media/dist');
  const handbookDist = resolve(workspaceRoot, 'apps/handbook/dist');
  const handbookSourcePaths = collectHandbookSourceDocPaths(
    resolve(workspaceRoot, 'apps/handbook/src/content/docs'),
  );
  const mediaOrigin = getMediaOrigin();
  const handbookOrigin = getHandbookOrigin();

  if (
    !existsSync(resolve(mediaDist, 'index.html')) ||
    !existsSync(resolve(handbookDist, 'index.html'))
  ) {
    console.error('[validate:links] Build outputs missing; run `pnpm build` first.');
    process.exit(1);
  }

  const errors: LinkError[] = [];
  const warningMap = new Map<string, LinkWarning>();
  let htmlFilesCrawled = 0;
  let internalLinksChecked = 0;
  let crossSiteLinksChecked = 0;
  let jsonLdScriptsChecked = 0;

  const sites: readonly {
    readonly name: 'media' | 'handbook';
    readonly distRoot: string;
    readonly ownOrigin: string;
    readonly peerOrigin: string;
    readonly peerDist: string;
  }[] = [
    {
      name: 'media',
      distRoot: mediaDist,
      ownOrigin: mediaOrigin,
      peerOrigin: handbookOrigin,
      peerDist: handbookDist,
    },
    {
      name: 'handbook',
      distRoot: handbookDist,
      ownOrigin: handbookOrigin,
      peerOrigin: mediaOrigin,
      peerDist: mediaDist,
    },
  ];

  for (const site of sites) {
    const htmlFiles = collectFilesByExt(site.distRoot, new Set(['.html']));
    for (const htmlPath of htmlFiles) {
      htmlFilesCrawled += 1;
      const relPosix = relative(site.distRoot, htmlPath).replace(/\\/g, '/');
      const html = readFileSync(htmlPath, 'utf-8');

      jsonLdScriptsChecked += validateJsonLdScripts(html, site.name, relPosix, errors);

      const links = extractHtmlLinks(html);
      for (const link of links) {
        const raw = link.value;
        const lower = raw.toLowerCase();

        if (raw.startsWith('#') || SKIP_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
          continue;
        }

        if (lower.startsWith('http://') || lower.startsWith('https://')) {
          let parsed: URL;
          try {
            parsed = new URL(raw);
          } catch {
            errors.push({
              site: site.name,
              source: relPosix,
              target: raw,
              reason: `Malformed absolute URL in ${link.attr}`,
            });
            continue;
          }

          const urlOrigin = parsed.origin;
          if (urlOrigin === site.ownOrigin) {
            internalLinksChecked += 1;
            const resolved = doesPathResolveInDist(
              site.distRoot,
              parsed.pathname,
              relPosix,
              link.attr === 'href',
            );
            if (!resolved.ok) {
              errors.push({
                site: site.name,
                source: relPosix,
                target: raw,
                reason: resolved.reason ?? 'Broken self-origin link',
              });
            }
          } else if (urlOrigin === site.peerOrigin) {
            crossSiteLinksChecked += 1;
            const resolved = doesPathResolveInDist(
              site.peerDist,
              parsed.pathname,
              relPosix,
              link.attr === 'href',
            );
            if (!resolved.ok) {
              const normalizedPeerPath = parsed.pathname.endsWith('/')
                ? parsed.pathname
                : `${parsed.pathname}/`;
              const isPreApprovalHandbookDoc =
                !strictCrossSite &&
                site.name === 'media' &&
                handbookSourcePaths.has(normalizedPeerPath);

              if (isPreApprovalHandbookDoc) {
                warningMap.set(`pre-approval:${raw}`, {
                  category: 'pre-approval-handbook',
                  target: raw,
                  reason:
                    'Targets an authored Handbook doc currently held as pre-approval draft (excluded from dist until publicApproved: true)',
                });
              } else {
                errors.push({
                  site: site.name,
                  source: relPosix,
                  target: raw,
                  reason: `Broken cross-site link (${resolved.reason ?? 'target missing'})`,
                });
              }
            }
          }
          continue;
        }

        if (raw.startsWith('//')) {
          continue;
        }

        internalLinksChecked += 1;
        const resolved = doesPathResolveInDist(site.distRoot, raw, relPosix, link.attr === 'href');
        if (!resolved.ok) {
          const isStarlightDefaultFavicon =
            site.name === 'handbook' &&
            link.tagName === 'link' &&
            (link.rel === 'shortcut icon' || link.rel === 'icon') &&
            raw === '/favicon.svg';

          if (isStarlightDefaultFavicon) {
            warningMap.set(`favicon:${site.name}:${raw}`, {
              category: 'missing-favicon',
              target: `${site.name}:${raw}`,
              reason:
                'Starlight default favicon link (/favicon.svg) has no file in apps/handbook/public/favicon.svg yet',
            });
          } else {
            errors.push({
              site: site.name,
              source: relPosix,
              target: raw,
              reason: resolved.reason ?? 'Broken internal link',
            });
          }
        }
      }
    }
  }

  // Validate discovery, SEO, and Pagefind runtime assets
  const sitemapMediaCount = validateSitemapIndex('media', mediaDist, mediaOrigin, errors);
  const sitemapHandbookCount = validateSitemapIndex(
    'handbook',
    handbookDist,
    handbookOrigin,
    errors,
  );
  validateRobotsTxt('media', mediaDist, errors);
  validateRobotsTxt('handbook', handbookDist, errors);

  for (const requiredAsset of [
    { site: 'media' as const, dist: mediaDist, rel: 'search/index.html' },
    { site: 'media' as const, dist: mediaDist, rel: 'pagefind/pagefind.js' },
    { site: 'handbook' as const, dist: handbookDist, rel: 'pagefind/pagefind.js' },
  ]) {
    if (!isExistingFile(resolve(requiredAsset.dist, requiredAsset.rel))) {
      errors.push({
        site: 'discovery',
        source: `${requiredAsset.site}/${requiredAsset.rel}`,
        target: requiredAsset.rel,
        reason: 'Missing required search/Pagefind runtime asset',
      });
    }
  }

  // Media RSS feed
  const rssPath = resolve(mediaDist, 'rss.xml');
  if (!isExistingFile(rssPath)) {
    errors.push({
      site: 'discovery',
      source: 'media/rss.xml',
      target: 'rss.xml',
      reason: 'Missing rss.xml in apps/media/dist',
    });
  } else {
    const rssXml = readFileSync(rssPath, 'utf-8');
    if (!rssXml.includes('<rss') || !rssXml.includes('<channel>')) {
      errors.push({
        site: 'discovery',
        source: 'media/rss.xml',
        target: 'rss.xml',
        reason: 'Invalid rss.xml structure (missing <rss> or <channel>)',
      });
    } else {
      const itemBlocks = rssXml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
      for (const block of itemBlocks) {
        for (const itemLink of extractXmlTagValues(block, 'link')) {
          if (itemLink === mediaOrigin || itemLink.startsWith(`${mediaOrigin}/`)) {
            const resolved = doesPathResolveInDist(
              mediaDist,
              new URL(itemLink).pathname,
              'rss.xml',
              true,
            );
            if (!resolved.ok) {
              errors.push({
                site: 'discovery',
                source: 'media/rss.xml',
                target: itemLink,
                reason: resolved.reason ?? 'Broken RSS item link',
              });
            }
          }
        }
      }
    }
  }

  // Media llms.txt
  const llmsPath = resolve(mediaDist, 'llms.txt');
  if (!isExistingFile(llmsPath)) {
    errors.push({
      site: 'discovery',
      source: 'media/llms.txt',
      target: 'llms.txt',
      reason: 'Missing llms.txt in apps/media/dist',
    });
  } else {
    const llmsContent = readFileSync(llmsPath, 'utf-8');
    if (!llmsContent.includes('# ZissoAI')) {
      errors.push({
        site: 'discovery',
        source: 'media/llms.txt',
        target: 'llms.txt',
        reason: 'llms.txt missing expected "# ZissoAI" heading',
      });
    }
    const urlMatches = llmsContent.match(/https?:\/\/[^\s)>\]]+/g) ?? [];
    for (const rawUrl of urlMatches) {
      let parsed: URL;
      try {
        parsed = new URL(rawUrl);
      } catch {
        errors.push({
          site: 'discovery',
          source: 'media/llms.txt',
          target: rawUrl,
          reason: 'Invalid URL inside llms.txt',
        });
        continue;
      }
      if (parsed.origin === mediaOrigin) {
        const resolved = doesPathResolveInDist(mediaDist, parsed.pathname, 'llms.txt', true);
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: 'media/llms.txt',
            target: rawUrl,
            reason: resolved.reason ?? 'Broken Media URL in llms.txt',
          });
        }
      } else if (parsed.origin === handbookOrigin) {
        const resolved = doesPathResolveInDist(handbookDist, parsed.pathname, 'llms.txt', true);
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: 'media/llms.txt',
            target: rawUrl,
            reason: resolved.reason ?? 'Broken Handbook URL in llms.txt',
          });
        }
      }
    }
  }

  // Media public /content-manifest.json
  const manifestPath = resolve(mediaDist, 'content-manifest.json');
  if (!isExistingFile(manifestPath)) {
    errors.push({
      site: 'discovery',
      source: 'media/content-manifest.json',
      target: 'content-manifest.json',
      reason: 'Missing content-manifest.json in apps/media/dist',
    });
  } else {
    try {
      const parsedJson: unknown = JSON.parse(readFileSync(manifestPath, 'utf-8'));
      const manifest = contentManifestSchema.parse(parsedJson);

      for (const article of manifest.articles) {
        const resolved = doesPathResolveInDist(
          mediaDist,
          article.url,
          'content-manifest.json',
          true,
        );
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: 'media/content-manifest.json',
            target: article.url,
            reason: `Article URL not found in media dist (${resolved.reason ?? 'missing'})`,
          });
        }
      }

      for (const project of manifest.projects) {
        const resolved = doesPathResolveInDist(
          mediaDist,
          project.url,
          'content-manifest.json',
          true,
        );
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: 'media/content-manifest.json',
            target: project.url,
            reason: `Project URL not found in media dist (${resolved.reason ?? 'missing'})`,
          });
        }
      }

      for (const doc of manifest.handbookDocs) {
        const resolved = doesPathResolveInDist(
          handbookDist,
          doc.url,
          'content-manifest.json',
          true,
        );
        if (!resolved.ok) {
          errors.push({
            site: 'discovery',
            source: 'media/content-manifest.json',
            target: doc.url,
            reason: `Handbook doc URL not found in handbook dist (${resolved.reason ?? 'missing'})`,
          });
        }
      }
    } catch (err) {
      errors.push({
        site: 'discovery',
        source: 'media/content-manifest.json',
        target: 'content-manifest.json',
        reason: `Invalid content-manifest.json: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }

  if (warningMap.size > 0) {
    console.warn(`[validate:links] ${warningMap.size} warning(s):`);
    for (const warn of warningMap.values()) {
      console.warn(`  - [WARN:${warn.category}] ${warn.target}: ${warn.reason}`);
    }
  }

  if (errors.length > 0) {
    console.error(`[validate:links] FAILED with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - [${err.site}] ${err.source} -> ${err.target}: ${err.reason}`);
    }
    process.exit(1);
  }

  console.log(
    `[validate:links] PASS — crawled ${htmlFilesCrawled} HTML files, verified ${internalLinksChecked} internal links, ${crossSiteLinksChecked} cross-site links, ${jsonLdScriptsChecked} JSON-LD blocks, ${sitemapMediaCount} media sitemap URLs, ${sitemapHandbookCount} handbook sitemap URLs, RSS, llms.txt, content-manifest.json, robots.txt, and Pagefind assets.`,
  );
}

main();
