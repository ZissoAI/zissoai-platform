import type { APIRoute } from 'astro';
import { readContentManifest } from '@zissoai/shared-utils';

export const GET: APIRoute = () => {
  const manifest = readContentManifest();

  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
