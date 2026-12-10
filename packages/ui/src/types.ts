import type { NavItem } from '@zissoai/site-config';

export interface BrandWordmarkProps {
  readonly href?: string;
  readonly suffix?: string;
}

export interface SkipLinkProps {
  readonly targetId?: string;
  readonly label?: string;
}

export type StatusBadgeTone = 'neutral' | 'primary' | 'accent' | 'warning' | 'danger';

export interface StatusBadgeProps {
  readonly label: string;
  readonly tone?: StatusBadgeTone;
}

export interface ButtonLinkProps {
  readonly href: string;
  readonly variant?: 'primary' | 'secondary' | 'ghost';
  readonly external?: boolean;
}

export interface RelatedContentCardProps {
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly eyebrow?: string;
  readonly external?: boolean;
}

export interface ThemeToggleProps {
  readonly label?: string;
}

export interface SiteHeaderProps {
  readonly navItems: readonly NavItem[];
  readonly currentPath: string;
  readonly searchHref?: string;
  readonly brandSuffix?: string;
  readonly localeHref?: string | null;
  readonly currentLocale?: 'ja' | 'en';
}

export interface MobileNavDrawerProps {
  readonly id?: string;
  readonly navItems: readonly NavItem[];
  readonly currentPath: string;
  readonly searchHref?: string;
}

export interface FooterLinkGroup {
  readonly title: string;
  readonly links: readonly {
    readonly label: string;
    readonly href: string;
    readonly external?: boolean;
  }[];
}

export interface SiteFooterProps {
  readonly groups: readonly FooterLinkGroup[];
  readonly provisionalNotice?: string;
}

export interface ArticleCardProps {
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly categoryLabel: string;
  readonly publishedAtLabel: string;
  readonly readingTimeMinutes: number;
  readonly implementationLevelLabel?: string;
  readonly coverSrc?: string;
  readonly coverAlt?: string;
  readonly variant?: 'default' | 'featured' | 'immersive';
  readonly eager?: boolean;
  /** Unique slug on the current page to enable CSS Cross-Document View Transitions */
  readonly transitionKey?: string;
}

export interface ProjectCardProps {
  readonly name: string;
  readonly summary: string;
  readonly problem: string;
  readonly href: string;
  readonly lifecycleStatusLabel: string;
  readonly topics: readonly string[];
  readonly relatedArticleCount?: number;
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly href?: string;
}

export interface BreadcrumbsProps {
  readonly items: readonly BreadcrumbItem[];
}

export interface PaginationProps {
  readonly currentPage: number;
  readonly totalPages: number;
  readonly prevHref?: string | null;
  readonly nextHref?: string | null;
}

export interface CrossSiteBannerProps {
  readonly eyebrow: string;
  readonly title: string;
  readonly description: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly external?: boolean;
}
