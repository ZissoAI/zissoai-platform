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
