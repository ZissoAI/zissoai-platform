import type { HandbookStatus, ProjectLifecycleStatus } from '@zissoai/content-schema';

/**
 * Shared evidence / measurement discipline types (MASTER_SPEC Sec 7 & 15.3).
 * Metrics MUST distinguish measured, estimated, and unmeasured values.
 */
export type MeasurementType = 'measured' | 'estimated' | 'unmeasured';

export type CalloutVariant = 'info' | 'tip' | 'warning' | 'danger' | 'neutral';

export type EvidenceLevel =
  'primary-implementation' | 'experiment' | 'literature-review' | 'observation';

export type CorrectionSeverity = 'minor' | 'major' | 'update';

export type ExperimentStatus = 'supported' | 'inconclusive' | 'not-supported' | 'preliminary';

export type DeltaTone = 'positive' | 'negative' | 'neutral';

export type TimelineItemStatus = 'completed' | 'current' | 'planned';

export type ProcessActor = 'human' | 'ai' | 'hybrid' | 'system';

export type ArchitectureNodeKind = 'client' | 'service' | 'ai' | 'data' | 'security' | 'external';

export type SourceKind = 'primary' | 'paper' | 'docs' | 'repo' | 'article' | 'standard';

export type VideoProvider = 'youtube' | 'vimeo' | 'custom';

/* ============================================================================
 * 1. Callouts & Disclosures (8 components)
 * ========================================================================== */

export interface KeyTakeawaysProps {
  readonly title?: string;
  readonly items?: readonly string[];
  readonly readingContext?: string;
}

export interface CalloutProps {
  readonly variant?: CalloutVariant;
  readonly title?: string;
  readonly showIcon?: boolean;
}

export interface NoteProps {
  readonly title?: string;
}

export interface WarningProps {
  readonly title?: string;
  readonly severity?: 'warning' | 'danger';
}

export interface EvidenceSourceItem {
  readonly title: string;
  readonly url?: string;
}

export interface EvidenceBoxProps {
  readonly title?: string;
  readonly evidenceLevel?: EvidenceLevel;
  readonly verifiedAt?: string;
  readonly environment?: string;
  readonly methodology?: string;
  readonly sources?: readonly EvidenceSourceItem[];
}

export interface LimitationBoxProps {
  readonly title?: string;
  readonly scope?: string;
  readonly items?: readonly string[];
}

export interface CorrectionNoticeProps {
  readonly date: string;
  readonly summary: string;
  readonly severity?: CorrectionSeverity;
  readonly title?: string;
  readonly previousText?: string;
  readonly correctedText?: string;
}

export interface AIUsageDisclosureProps {
  readonly used: boolean;
  readonly description?: string;
  readonly title?: string;
  readonly scope?: readonly string[];
  readonly models?: readonly string[];
  readonly humanReview?: string;
}

/* ============================================================================
 * 2. Data & Comparisons (5 components)
 * ========================================================================== */

export interface ComparisonTableRowObject {
  readonly label: string;
  readonly cells: readonly string[];
  readonly highlight?: boolean;
}

export type ComparisonTableRow = readonly string[] | ComparisonTableRowObject;

export interface ComparisonTableProps {
  readonly caption: string;
  readonly headers: readonly string[];
  readonly rows: readonly ComparisonTableRow[];
  readonly highlightColumn?: number;
  readonly footnote?: string;
  readonly compact?: boolean;
}

export interface MetricCardProps {
  readonly label: string;
  readonly value: string | number;
  readonly measurementType: MeasurementType;
  readonly unit?: string;
  readonly delta?: string;
  readonly deltaTone?: DeltaTone;
  readonly baseline?: string;
  readonly methodology?: string;
  readonly measuredAt?: string;
  readonly source?: string;
}

export interface StatGridProps {
  readonly columns?: 2 | 3 | 4;
  readonly title?: string;
  readonly description?: string;
  readonly items?: readonly MetricCardProps[];
}

export interface ExperimentResultProps {
  readonly title: string;
  readonly status?: ExperimentStatus;
  readonly hypothesis?: string;
  readonly method?: string;
  readonly conditions?: string;
  readonly sampleSize?: string;
  readonly verifiedAt?: string;
  readonly metrics?: readonly MetricCardProps[];
  readonly summary?: string;
  readonly limitations?: string;
}

export interface BeforeAfterProps {
  readonly title?: string;
  readonly beforeLabel?: string;
  readonly afterLabel?: string;
  readonly beforeSummary?: string;
  readonly afterSummary?: string;
  readonly beforeItems?: readonly string[];
  readonly afterItems?: readonly string[];
  readonly caption?: string;
}

/* ============================================================================
 * 3. Process & Technical (5 components)
 * ========================================================================== */

export interface TimelineItem {
  readonly date: string;
  readonly title: string;
  readonly description?: string;
  readonly status?: TimelineItemStatus;
  readonly meta?: string;
}

export interface TimelineProps {
  readonly title?: string;
  readonly items: readonly TimelineItem[];
}

export interface ProcessFlowStep {
  readonly title: string;
  readonly description?: string;
  readonly actor?: ProcessActor;
  readonly output?: string;
}

export interface ProcessFlowProps {
  readonly title?: string;
  readonly description?: string;
  readonly direction?: 'vertical' | 'horizontal';
  readonly steps: readonly ProcessFlowStep[];
}

export interface ArchitectureNode {
  readonly label: string;
  readonly role?: string;
  readonly kind?: ArchitectureNodeKind;
}

export interface ArchitectureLayer {
  readonly name: string;
  readonly description?: string;
  readonly nodes: readonly ArchitectureNode[];
}

export interface ArchitectureFlow {
  readonly from: string;
  readonly to: string;
  readonly label?: string;
}

export interface ArchitectureDiagramProps {
  readonly title: string;
  readonly caption?: string;
  readonly alt?: string;
  readonly layers?: readonly ArchitectureLayer[];
  readonly flows?: readonly ArchitectureFlow[];
}

export interface TechStackItem {
  readonly name: string;
  readonly category: string;
  readonly version?: string;
  readonly role?: string;
  readonly rationale?: string;
  readonly href?: string;
}

export interface TechStackProps {
  readonly title?: string;
  readonly description?: string;
  readonly items: readonly TechStackItem[];
}

export interface CodeExampleProps {
  readonly code?: string;
  readonly filename?: string;
  readonly language?: string;
  readonly caption?: string;
  readonly highlightLines?: readonly number[];
  readonly copyable?: boolean;
}

/* ============================================================================
 * 4. Cross-References & Media (6 components)
 * ========================================================================== */

export interface MdxProjectCardProps {
  readonly name: string;
  readonly summary: string;
  readonly problem: string;
  readonly href?: string;
  readonly slug?: string;
  readonly lifecycleStatusLabel?: string;
  readonly lifecycleStatus?: ProjectLifecycleStatus;
  readonly topics?: readonly string[];
  readonly relatedArticleCount?: number;
}

export interface SourceLinkProps {
  readonly title: string;
  readonly url?: string;
  readonly author?: string;
  readonly publisher?: string;
  readonly publishedAt?: string;
  readonly verifiedAt?: string;
  readonly type?: SourceKind;
  readonly notes?: string;
}

export interface RelatedHandbookProps {
  readonly docId: string;
  readonly title: string;
  readonly description: string;
  readonly section?: string;
  readonly status?: HandbookStatus;
  readonly locale?: 'ja' | 'en';
}

export interface RelatedArticleProps {
  readonly title: string;
  readonly description: string;
  readonly slug?: string;
  readonly href?: string;
  readonly categoryLabel?: string;
  readonly publishedAt?: string;
  readonly readingTimeMinutes?: number;
  readonly locale?: 'ja' | 'en';
}

export interface QuoteProps {
  readonly cite?: string;
  readonly role?: string;
  readonly sourceTitle?: string;
  readonly sourceUrl?: string;
  readonly date?: string;
  readonly text?: string;
}

export interface VideoEmbedProps {
  readonly title: string;
  readonly provider?: VideoProvider;
  readonly videoId?: string;
  readonly embedUrl?: string;
  readonly externalUrl?: string;
  readonly posterSrc?: string;
  readonly posterAlt?: string;
  readonly caption?: string;
  readonly duration?: string;
  readonly privacyNotice?: string;
}
