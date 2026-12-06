import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { SITE_CONFIG, getMediaOrigin } from '@zissoai/site-config';
import { getPublishableArticles } from '../lib/content';

export const GET: APIRoute = async (context) => {
  const articles = await getPublishableArticles();

  return rss({
    title: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandMessages.mainJa}`,
    description:
      'AIを生活・社会・人類の課題へ実装するための事例、技術検証、研究記事を公開するZissoAI Owned MediaのRSSフィード。',
    site: context.site ?? getMediaOrigin(),
    trailingSlash: true,
    customData: '<language>ja</language>',
    items: articles.flatMap((article) => {
      const pubDate = article.data.publishedAt;
      if (!pubDate) return [];
      return [
        {
          title: article.data.title,
          description: article.data.description,
          link: article.href,
          pubDate,
          categories: [article.data.type, ...article.data.topics],
        },
      ];
    }),
  });
};
