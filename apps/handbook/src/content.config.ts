import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { docsLoader, i18nLoader } from '@astrojs/starlight/loaders';
import { docsSchema, i18nSchema } from '@astrojs/starlight/schema';
import { handbookExtensionSchema } from '@zissoai/content-schema';

function createOverlayAwareDocsLoader(): Loader {
  const baseLoader = docsLoader();
  return {
    name: 'zissoai-starlight-docs-loader',
    async load(context) {
      context.store.clear();
      await baseLoader.load(context);

      const overlayDir = process.env.CONTENT_FIXTURE_OVERLAY_DIR;
      if (overlayDir && process.env.ZISSO_TEST_OVERLAY !== '1') {
        throw new Error('CONTENT_FIXTURE_OVERLAY_DIR is forbidden unless ZISSO_TEST_OVERLAY=1');
      }
      if (process.env.ZISSO_TEST_OVERLAY === '1' && overlayDir) {
        const handbookOverlayDir = resolve(process.cwd(), '../..', overlayDir, 'handbook');
        if (existsSync(handbookOverlayDir)) {
          const baseEntries = new Map(context.store.entries());
          context.store.clear();
          const overlayGlob = glob({
            pattern: '**/*.{md,mdx}',
            base: handbookOverlayDir,
          });
          await overlayGlob.load(context);
          const overlayIds = new Set(context.store.keys());
          for (const [id, entry] of baseEntries) {
            if (!overlayIds.has(id)) {
              context.store.set(entry);
            }
          }
        }
      }
    },
  };
}

export const collections = {
  docs: defineCollection({
    loader: createOverlayAwareDocsLoader(),
    schema: docsSchema({
      extend: handbookExtensionSchema,
    }),
  }),
  i18n: defineCollection({
    loader: i18nLoader(),
    schema: i18nSchema(),
  }),
};
