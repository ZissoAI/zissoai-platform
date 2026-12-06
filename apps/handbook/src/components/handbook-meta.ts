import type {} from '@astrojs/starlight';
import type {
  ContentType,
  HandbookDocType,
  HandbookStatus,
  ProjectLifecycleStatus,
} from '@zissoai/content-schema';
import type { StatusBadgeTone } from '@zissoai/ui';
import { ensureTrailingSlashPath } from '@zissoai/site-config';

export interface HandbookStatusDisplay {
  readonly label: string;
  readonly shortLabel: string;
  readonly tone: StatusBadgeTone;
  readonly noticeTitle?: string;
  readonly noticeBody?: string;
}

export const HANDBOOK_STATUS_DISPLAY: Record<HandbookStatus, HandbookStatusDisplay> = {
  draft: {
    label: '下書き (Draft)',
    shortLabel: 'Draft',
    tone: 'neutral',
  },
  proposed: {
    label: '提案中 (Proposed)',
    shortLabel: 'Proposed',
    tone: 'warning',
    noticeTitle: '提案中（Proposed）のドキュメント',
    noticeBody:
      'この文書は公開承認された提案段階の内容です。正式な組織方針（Active）として確定される前に改定される場合があります。',
  },
  active: {
    label: '承認済み (Active)',
    shortLabel: 'Active',
    tone: 'accent',
  },
  deprecated: {
    label: '非推奨 (Deprecated)',
    shortLabel: 'Deprecated',
    tone: 'danger',
    noticeTitle: '非推奨（Deprecated）のドキュメント',
    noticeBody:
      'この文書の内容は旧版または置き換え対象です。最新のガイドラインおよび関連文書を参照してください。',
  },
  archived: {
    label: 'アーカイブ (Archived)',
    shortLabel: 'Archived',
    tone: 'neutral',
    noticeTitle: 'アーカイブ（Archived）されたドキュメント',
    noticeBody: 'この文書は歴史的記録として保存されており、現行の運用基準ではありません。',
  },
};

export const HANDBOOK_DOC_TYPE_LABELS: Record<HandbookDocType, string> = {
  overview: '概要 (Overview)',
  principle: '原則 (Principle)',
  guideline: 'ガイドライン (Guideline)',
  process: 'プロセス (Process)',
  reference: 'リファレンス (Reference)',
  decision: '意思決定記録 (Decision)',
  changelog: '更新履歴 (Changelog)',
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  news: 'ニュース',
  insight: '技術解説・考察',
  'case-study': '実装事例',
  tutorial: '実装手順',
  research: '研究・検証',
  experiment: '実験・検証',
  interview: 'インタビュー',
  opinion: '論考',
  review: '評価',
  announcement: 'お知らせ',
};

export const PROJECT_LIFECYCLE_LABELS: Record<ProjectLifecycleStatus, string> = {
  concept: 'Concept',
  research: 'Research',
  prototype: 'Prototype',
  alpha: 'Alpha',
  beta: 'Beta',
  production: 'Production',
  archived: 'Archived',
};

export interface CoreSectionDefinition {
  readonly directory: string;
  readonly number: string;
  readonly titleJa: string;
  readonly titleEn: string;
  readonly descriptionJa: string;
  readonly preferredEntryIds: readonly string[];
}

/**
 * Core organizational knowledge gateways featured on the Handbook landing page (MASTER_SPEC 11.2).
 */
export const CORE_HANDBOOK_SECTIONS: readonly CoreSectionDefinition[] = [
  {
    directory: 'company',
    number: '01',
    titleJa: '理念と組織',
    titleEn: 'Company',
    descriptionJa:
      'ミッション・ビジョン・バリュー、AI実装の3段階、公開情報と非公開情報の境界を定義します。',
    preferredEntryIds: ['company/mission', 'company/vision', 'company/values'],
  },
  {
    directory: 'ai-implementation',
    number: '02',
    titleJa: 'AI実装方法論',
    titleEn: 'AI Implementation',
    descriptionJa:
      '課題発見から適性判断・人間とAIの役割分担・品質評価まで、ZissoAI独自のAI実装アプローチを体系化します。',
    preferredEntryIds: ['ai-implementation/principles'],
  },
  {
    directory: 'agentic-engineering',
    number: '03',
    titleJa: 'Agentic Engineering',
    titleEn: 'Agentic Engineering',
    descriptionJa:
      'AIエージェントとの協調開発、AGENTS.md、Agent Skills、権限管理とHuman-in-the-loopの運用標準です。',
    preferredEntryIds: [
      'agentic-engineering/principles',
      'agentic-engineering/human-ai-collaboration',
      'agentic-engineering/agents-md',
      'agentic-engineering/agent-skills',
    ],
  },
  {
    directory: 'engineering',
    number: '04',
    titleJa: 'エンジニアリング',
    titleEn: 'Engineering',
    descriptionJa:
      '技術選定基準、Web/PWAアーキテクチャ、テスト、アクセシビリティ、パフォーマンスの開発標準です。',
    preferredEntryIds: [
      'engineering/principles',
      'engineering/technology-selection',
      'engineering/web-development/pwa',
    ],
  },
  {
    directory: 'security-privacy',
    number: '09',
    titleJa: 'セキュリティ・プライバシー',
    titleEn: 'Security & Privacy',
    descriptionJa:
      'Privacy by Design、Security by Design、データ分類、公開前チェックと安全なAI運用の基準です。',
    preferredEntryIds: [
      'security-privacy/security-principles',
      'security-privacy/data-classification',
      'security-privacy/privacy-by-design',
    ],
  },
  {
    directory: 'editorial',
    number: '08',
    titleJa: '編集方針',
    titleEn: 'Editorial',
    descriptionJa:
      'オウンドメディアの編集原則、実装事例の記録基準、一次情報の確認とファクトチェック手順を定めます。',
    preferredEntryIds: [
      'editorial/editorial-policy',
      'editorial/case-study-guidelines',
      'editorial/fact-checking',
    ],
  },
  {
    directory: 'decisions',
    number: '16',
    titleJa: '意思決定記録',
    titleEn: 'Decisions',
    descriptionJa:
      '重要な技術選定や方針決定の背景・選択肢・採用理由・見直し条件をADRとして記録します。',
    preferredEntryIds: ['decisions', 'decisions/index'],
  },
  {
    directory: 'getting-started',
    number: '00',
    titleJa: 'はじめに・貢献ガイド',
    titleEn: 'Getting Started',
    descriptionJa:
      'Handbook-firstの基本思想、ハンドブックの読み方、更新と公開承認への参加方法をまとめています。',
    preferredEntryIds: [
      'getting-started/welcome',
      'getting-started/handbook-first',
      'getting-started/contributing',
    ],
  },
];

export interface OnboardingStepDefinition {
  readonly stepNumber: string;
  readonly titleJa: string;
  readonly descriptionJa: string;
  readonly candidateIds: readonly string[];
}

export const NEWCOMER_READING_GUIDE: readonly OnboardingStepDefinition[] = [
  {
    stepNumber: '01',
    titleJa: 'Handbook-firstの思想を知る',
    descriptionJa:
      'なぜZissoAIが組織知識を公開し、人間とAIが共通の文書を参照して更新し続けるのかを確認します。',
    candidateIds: ['getting-started/welcome', 'getting-started/handbook-first'],
  },
  {
    stepNumber: '02',
    titleJa: '理念とAI実装の3段階を理解する',
    descriptionJa:
      '「AI for Life / Society / Humanity」の枠組みと、実装重視・根拠重視・人間中心の価値観を把握します。',
    candidateIds: ['company/mission', 'company/values', 'ai-implementation/principles'],
  },
  {
    stepNumber: '03',
    titleJa: '開発・エージェント運用標準を確認する',
    descriptionJa: 'Agentic Engineeringの協働ルール、技術選定基準、Web/PWA開発標準を参照します。',
    candidateIds: [
      'agentic-engineering/principles',
      'agentic-engineering/human-ai-collaboration',
      'engineering/principles',
    ],
  },
  {
    stepNumber: '04',
    titleJa: '公開境界・編集基準・貢献方法を押さえる',
    descriptionJa:
      'データ分類と公開前チェック、ファクトチェック基準、ドキュメントの提案・更新手順を確認します。',
    candidateIds: [
      'security-privacy/data-classification',
      'editorial/editorial-policy',
      'getting-started/contributing',
    ],
  },
];

export function normalizeDocId(id: string): string {
  return id.replace(/\.(md|mdx)$/i, '').replace(/\/index$/i, '');
}

export function resolveDocHref(id: string): string {
  const normalized = normalizeDocId(id);
  if (!normalized || normalized === 'index') return '/';
  return ensureTrailingSlashPath(`/${normalized}/`);
}
