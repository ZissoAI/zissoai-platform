import KeyTakeaways from './KeyTakeaways.astro';
import Callout from './Callout.astro';
import Note from './Note.astro';
import Warning from './Warning.astro';
import EvidenceBox from './EvidenceBox.astro';
import LimitationBox from './LimitationBox.astro';
import CorrectionNotice from './CorrectionNotice.astro';
import AIUsageDisclosure from './AIUsageDisclosure.astro';
import ComparisonTable from './ComparisonTable.astro';
import MetricCard from './MetricCard.astro';
import StatGrid from './StatGrid.astro';
import ExperimentResult from './ExperimentResult.astro';
import BeforeAfter from './BeforeAfter.astro';
import Timeline from './Timeline.astro';
import ProcessFlow from './ProcessFlow.astro';
import ArchitectureDiagram from './ArchitectureDiagram.astro';
import TechStack from './TechStack.astro';
import CodeExample from './CodeExample.astro';
import ProjectCard from './ProjectCard.astro';
import SourceLink from './SourceLink.astro';
import RelatedHandbook from './RelatedHandbook.astro';
import RelatedArticle from './RelatedArticle.astro';
import Quote from './Quote.astro';
import VideoEmbed from './VideoEmbed.astro';

export {
  KeyTakeaways,
  Callout,
  Note,
  Warning,
  EvidenceBox,
  LimitationBox,
  CorrectionNotice,
  AIUsageDisclosure,
  ComparisonTable,
  MetricCard,
  StatGrid,
  ExperimentResult,
  BeforeAfter,
  Timeline,
  ProcessFlow,
  ArchitectureDiagram,
  TechStack,
  CodeExample,
  ProjectCard,
  SourceLink,
  RelatedHandbook,
  RelatedArticle,
  Quote,
  VideoEmbed,
};

/**
 * Convenience map for MDX `<Content components={MDX_COMPONENTS} />` registration.
 */
export const MDX_COMPONENTS = {
  KeyTakeaways,
  Callout,
  Note,
  Warning,
  EvidenceBox,
  LimitationBox,
  CorrectionNotice,
  AIUsageDisclosure,
  ComparisonTable,
  MetricCard,
  StatGrid,
  ExperimentResult,
  BeforeAfter,
  Timeline,
  ProcessFlow,
  ArchitectureDiagram,
  TechStack,
  CodeExample,
  ProjectCard,
  SourceLink,
  RelatedHandbook,
  RelatedArticle,
  Quote,
  VideoEmbed,
} as const;

export type * from './types';
