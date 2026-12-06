import { z } from 'zod';

export const ID_REGEX = /^[a-z0-9-]+$/;
export const DOC_ID_REGEX = /^[a-z0-9/-]+$/;

export const CONTENT_TYPES = [
  'news',
  'insight',
  'case-study',
  'tutorial',
  'research',
  'experiment',
  'interview',
  'opinion',
  'review',
  'announcement',
] as const;

export const TECHNICAL_TOPIC_IDS = [
  'ai-agents',
  'llm',
  'local-ai',
  'ai-coding',
  'agentic-engineering',
  'mcp',
  'ai-security',
  'privacy',
  'web-development',
  'pwa',
  'automation',
  'xr-spatial-computing',
  'robotics',
  'ai-hardware',
  'ai-education',
  'generative-media',
  'sports-ai',
  'open-source',
  'ai-research',
  'ai-infrastructure',
] as const;

export const IMPLEMENTATION_FIELD_IDS = [
  'personal',
  'business',
  'education',
  'sports',
  'healthcare',
  'creative',
  'community',
  'government',
  'science',
  'society',
] as const;

export const IMPLEMENTATION_LEVELS = ['life', 'society', 'humanity'] as const;
export const MEDIA_PUBLICATION_STATUSES = ['draft', 'review', 'published', 'archived'] as const;
export const HANDBOOK_STATUSES = ['draft', 'proposed', 'active', 'deprecated', 'archived'] as const;
export const HANDBOOK_DOC_TYPES = [
  'overview',
  'principle',
  'guideline',
  'process',
  'reference',
  'decision',
  'changelog',
] as const;
export const PROJECT_LIFECYCLE_STATUSES = [
  'concept',
  'research',
  'prototype',
  'alpha',
  'beta',
  'production',
  'archived',
] as const;
export const SUPPORTED_LANGUAGES = ['ja', 'en'] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];
export type TechnicalTopicId = (typeof TECHNICAL_TOPIC_IDS)[number];
export type ImplementationFieldId = (typeof IMPLEMENTATION_FIELD_IDS)[number];
export type ImplementationLevel = (typeof IMPLEMENTATION_LEVELS)[number];
export type MediaPublicationStatus = (typeof MEDIA_PUBLICATION_STATUSES)[number];
export type HandbookStatus = (typeof HANDBOOK_STATUSES)[number];
export type HandbookDocType = (typeof HANDBOOK_DOC_TYPES)[number];
export type ProjectLifecycleStatus = (typeof PROJECT_LIFECYCLE_STATUSES)[number];
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const sourceReferenceSchema = z.object({
  title: z.string().min(1),
  url: z.string().url().optional(),
  author: z.string().optional(),
  publishedAt: z.string().optional(),
  verifiedAt: z.string().optional(),
  notes: z.string().optional(),
});

export const correctionEntrySchema = z.object({
  date: z.coerce.date(),
  summary: z.string().min(1),
  details: z.string().optional(),
});

export const aiAssistanceSchema = z.object({
  used: z.boolean(),
  description: z.string().min(1),
});

export const articleFrontmatterSchema = z.object({
  id: z.string().regex(ID_REGEX),
  title: z.string().min(1),
  description: z.string().min(1),
  slug: z.string().regex(ID_REGEX),
  type: z.enum(CONTENT_TYPES),
  topics: z.array(z.string().regex(ID_REGEX)).min(1).max(5),
  fields: z.array(z.string().regex(ID_REGEX)).min(1).max(3),
  implementationLevel: z.enum(IMPLEMENTATION_LEVELS),
  authors: z.array(z.string().regex(ID_REGEX)).min(1),
  status: z.enum(MEDIA_PUBLICATION_STATUSES).default('draft'),
  publishedAt: z.coerce.date().nullable().default(null),
  updatedAt: z.coerce.date().nullable().default(null),
  reviewedAt: z.coerce.date().nullable().default(null),
  featured: z.boolean().default(false),
  language: z.enum(SUPPORTED_LANGUAGES).default('ja'),
  translationKey: z.string().regex(ID_REGEX),
  projectIds: z.array(z.string().regex(ID_REGEX)).default([]),
  handbookRefs: z.array(z.string().regex(DOC_ID_REGEX)).default([]),
  sources: z.array(sourceReferenceSchema).default([]),
  aiAssistance: aiAssistanceSchema,
  cover: z.string().optional(),
  coverAlt: z.string().optional(),
  imageCredit: z.string().optional(),
  imageLicense: z.string().optional(),
  reviewer: z.string().optional(),
  reviewStatus: z.enum(['unreviewed', 'in-review', 'approved']).default('unreviewed'),
  methodology: z.string().optional(),
  evidenceLevel: z
    .enum(['primary-implementation', 'experiment', 'literature-review', 'opinion'])
    .optional(),
  conflictOfInterest: z.string().optional(),
  correctionHistory: z.array(correctionEntrySchema).default([]),
  canonicalOverride: z.string().url().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  dataClassification: z.literal('public').default('public'),
});

export const projectSchema = z.object({
  id: z.string().regex(ID_REGEX),
  slug: z.string().regex(ID_REGEX),
  name: z.string().min(1),
  summary: z.string().min(1),
  problem: z.string().min(1),
  targetUsers: z.array(z.string().min(1)).min(1),
  topics: z.array(z.string().regex(ID_REGEX)).min(1),
  lifecycleStatus: z.enum(PROJECT_LIFECYCLE_STATUSES),
  visibility: z.enum(['draft', 'published']).default('draft'),
  repositoryUrl: z.string().url().nullable().default(null),
  demoUrl: z.string().url().nullable().default(null),
  relatedArticles: z.array(z.string().regex(ID_REGEX)).default([]),
  handbookRefs: z.array(z.string().regex(DOC_ID_REGEX)).default([]),
  roadmap: z.array(z.string().min(1)).default([]),
  changelog: z.array(z.object({ date: z.string(), note: z.string() })).default([]),
  implementationLevel: z.enum(IMPLEMENTATION_LEVELS),
  language: z.enum(SUPPORTED_LANGUAGES).default('ja'),
});

export const authorSchema = z.object({
  id: z.string().regex(ID_REGEX),
  slug: z.string().regex(ID_REGEX),
  name: z.string().min(1),
  role: z.string().min(1),
  bio: z.string().min(1),
  isOrganization: z.boolean().default(false),
  links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
});

export const taxonomyItemSchema = z.object({
  id: z.string().regex(ID_REGEX),
  slug: z.string().regex(ID_REGEX),
  labelJa: z.string().min(1),
  labelEn: z.string().min(1),
  descriptionJa: z.string().min(1),
  descriptionEn: z.string().min(1),
});

// Reserved strictly for short site-wide/operational notices (never duplicates articles)
export const announcementSchema = z.object({
  id: z.string().regex(ID_REGEX),
  title: z.string().min(1),
  message: z.string().min(1),
  href: z.string().optional(),
  status: z.enum(MEDIA_PUBLICATION_STATUSES).default('draft'),
  publishedAt: z.coerce.date().nullable().default(null),
  expiresAt: z.coerce.date().nullable().default(null),
  language: z.enum(SUPPORTED_LANGUAGES).default('ja'),
});

export const handbookExtensionSchema = z.object({
  docId: z.string().regex(DOC_ID_REGEX).optional(),
  status: z.enum(HANDBOOK_STATUSES).default('draft'),
  publicApproved: z.boolean().default(false),
  owner: z.string().min(1).default('editorial'),
  documentType: z.enum(HANDBOOK_DOC_TYPES).default('overview'),
  reviewIntervalDays: z.number().int().positive().default(180),
  reviewedAt: z.coerce.date().nullable().default(null),
  relatedArticles: z.array(z.string().regex(ID_REGEX)).default([]),
  relatedDocuments: z.array(z.string().regex(DOC_ID_REGEX)).default([]),
  relatedProjects: z.array(z.string().regex(ID_REGEX)).default([]),
  translationKey: z.string().regex(DOC_ID_REGEX).optional(),
  dataClassification: z.literal('public').default('public'),
});

export const manifestArticleSchema = z.object({
  id: z.string().regex(ID_REGEX),
  slug: z.string().regex(ID_REGEX),
  url: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(CONTENT_TYPES),
  topics: z.array(z.string()),
  fields: z.array(z.string()),
  implementationLevel: z.enum(IMPLEMENTATION_LEVELS),
  language: z.enum(SUPPORTED_LANGUAGES),
  publishedAt: z.string(),
  projectIds: z.array(z.string()),
  handbookRefs: z.array(z.string()),
});

export const manifestHandbookDocSchema = z.object({
  id: z.string().regex(DOC_ID_REGEX),
  url: z.string().min(1),
  title: z.string().min(1),
  description: z.string(),
  status: z.enum(['proposed', 'active', 'deprecated', 'archived']),
  documentType: z.enum(HANDBOOK_DOC_TYPES),
  language: z.enum(SUPPORTED_LANGUAGES),
  relatedArticles: z.array(z.string()),
  relatedDocuments: z.array(z.string()),
  relatedProjects: z.array(z.string()),
});

export const manifestProjectSchema = z.object({
  id: z.string().regex(ID_REGEX),
  slug: z.string().regex(ID_REGEX),
  url: z.string().min(1),
  name: z.string().min(1),
  summary: z.string().min(1),
  lifecycleStatus: z.enum(PROJECT_LIFECYCLE_STATUSES),
  topics: z.array(z.string()),
  handbookRefs: z.array(z.string()),
});

export const contentManifestSchema = z.object({
  schemaVersion: z.literal('1.0.0'),
  generatedAt: z.string(),
  articles: z.array(manifestArticleSchema),
  handbookDocs: z.array(manifestHandbookDocSchema),
  projects: z.array(manifestProjectSchema),
});

export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;
export type ProjectEntry = z.infer<typeof projectSchema>;
export type AuthorEntry = z.infer<typeof authorSchema>;
export type TaxonomyItem = z.infer<typeof taxonomyItemSchema>;
export type AnnouncementEntry = z.infer<typeof announcementSchema>;
export type HandbookExtension = z.infer<typeof handbookExtensionSchema>;
export type ManifestArticle = z.infer<typeof manifestArticleSchema>;
export type ManifestHandbookDoc = z.infer<typeof manifestHandbookDocSchema>;
export type ManifestProject = z.infer<typeof manifestProjectSchema>;
export type ContentManifest = z.infer<typeof contentManifestSchema>;
