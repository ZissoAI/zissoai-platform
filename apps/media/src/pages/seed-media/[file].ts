import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';
import type { APIRoute, GetStaticPaths } from 'astro';

const MIME_BY_EXT: Readonly<Record<string, string>> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
};

function getOverlayImagesDir(): string | null {
  if (process.env.ZISSO_TEST_OVERLAY !== '1') {
    return null;
  }
  const overlayDir = process.env.CONTENT_FIXTURE_OVERLAY_DIR;
  if (!overlayDir) {
    return null;
  }
  const candidate = resolve(process.cwd(), '../..', overlayDir, 'images');
  return existsSync(candidate) ? candidate : null;
}

export const getStaticPaths: GetStaticPaths = () => {
  const imagesDir = getOverlayImagesDir();
  if (!imagesDir) {
    return [];
  }

  return readdirSync(imagesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && Boolean(MIME_BY_EXT[extname(entry.name).toLowerCase()]))
    .map((entry) => ({
      params: { file: entry.name },
    }));
};

export const GET: APIRoute = ({ params }) => {
  const imagesDir = getOverlayImagesDir();
  const fileName = params.file;
  if (!imagesDir || !fileName || fileName.includes('/') || fileName.includes('..')) {
    return new Response('Not found', { status: 404 });
  }

  const fullPath = join(imagesDir, fileName);
  if (!existsSync(fullPath)) {
    return new Response('Not found', { status: 404 });
  }

  const contentType = MIME_BY_EXT[extname(fileName).toLowerCase()] ?? 'application/octet-stream';
  const body = readFileSync(fullPath);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
