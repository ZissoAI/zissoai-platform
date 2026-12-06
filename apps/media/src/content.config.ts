import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  announcementSchema,
  articleFrontmatterSchema,
  authorSchema,
  projectSchema,
  taxonomyItemSchema,
} from '@zissoai/content-schema';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: articleFrontmatterSchema,
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx,json}', base: './src/content/projects' }),
  schema: projectSchema,
});

const authors = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/authors' }),
  schema: authorSchema,
});

const topics = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/topics' }),
  schema: taxonomyItemSchema,
});

const fields = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/fields' }),
  schema: taxonomyItemSchema,
});

const announcements = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/announcements' }),
  schema: announcementSchema,
});

export const collections = {
  articles,
  projects,
  authors,
  topics,
  fields,
  announcements,
};
