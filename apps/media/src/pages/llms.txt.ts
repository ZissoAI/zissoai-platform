import type { APIRoute } from 'astro';
import { readContentManifest } from '@zissoai/shared-utils';
import { SITE_CONFIG, resolveHandbookUrl, resolveMediaUrl } from '@zissoai/site-config';

export const GET: APIRoute = () => {
  const manifest = readContentManifest();

  const lines: string[] = [
    `# ${SITE_CONFIG.brandName}`,
    '',
    `> ${SITE_CONFIG.brandMessages.mainJa} (${SITE_CONFIG.brandMessages.mainEn})`,
    '',
    'ZissoAI is an editorial media and open handbook platform focused on practical AI implementation across life, society, and humanity.',
    '',
    '## Status & Scope Notice',
    '',
    `- Provisional notice: ${SITE_CONFIG.provisionalNoticeJa}`,
    '- Discovery aid only: `llms.txt` is provided as an optional, machine-readable overview and does not imply or guarantee external indexing or ranking behavior.',
    '- Strict publication boundary: This file is generated exclusively from approved public entries in the build-time Content Manifest. Zero draft or non-public content is included.',
    `- Manifest generated at: ${manifest.generatedAt}`,
    '',
    '## Primary Endpoints',
    '',
    `- [Owned Media Home](${resolveMediaUrl('/')}): Main editorial portal`,
    `- [Site Search](${resolveMediaUrl('/search/')}): Static Japanese full-text search (Pagefind)`,
    `- [Public Content Manifest](${resolveMediaUrl('/content-manifest.json')}): Machine-readable public JSON index`,
    `- [RSS Feed](${resolveMediaUrl('/rss.xml')}): Published articles feed`,
    `- [Sitemap Index](${resolveMediaUrl('/sitemap-index.xml')}): XML sitemap index`,
    `- [Open Handbook](${resolveHandbookUrl('/')}): Living documentation on principles, engineering standards, security, and editorial policy`,
    `- [Editorial Policy](${resolveMediaUrl('/editorial-policy/')}): Verification, citations, and AI usage disclosure policy`,
    `- [About ZissoAI](${resolveMediaUrl('/about/')}): Mission, 3-stage AI implementation framework, and governance`,
    '',
    '## Published Articles',
    '',
  ];

  if (manifest.articles.length === 0) {
    lines.push(
      '- Currently no articles have completed final publication approval. Draft manuscripts are excluded from public builds.',
    );
  } else {
    for (const article of manifest.articles) {
      const publishedDate = article.publishedAt.slice(0, 10);
      lines.push(
        `- [${article.title}](${resolveMediaUrl(article.url)}): ${article.description} (id: \`${article.id}\`, type: \`${article.type}\`, published: ${publishedDate})`,
      );
    }
  }

  lines.push('', '## Projects', '');

  if (manifest.projects.length === 0) {
    lines.push('- No public projects are currently listed in the manifest.');
  } else {
    for (const project of manifest.projects) {
      lines.push(
        `- [${project.name}](${resolveMediaUrl(project.url)}): ${project.summary} (id: \`${project.id}\`, status: \`${project.lifecycleStatus}\`)`,
      );
    }
  }

  lines.push('', '## Open Handbook Documents', '');

  if (manifest.handbookDocs.length === 0) {
    lines.push(
      '- Currently no handbook documents have completed publication approval. Unapproved drafts are excluded from public builds.',
    );
  } else {
    for (const doc of manifest.handbookDocs) {
      const summary = doc.description ? `: ${doc.description}` : '';
      lines.push(
        `- [${doc.title}](${resolveHandbookUrl(doc.url)})${summary} (docId: \`${doc.id}\`, status: \`${doc.status}\`, type: \`${doc.documentType}\`)`,
      );
    }
  }

  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
