import type { HandbookStatus, ProjectLifecycleStatus } from '@zissoai/content-schema';
import type { StatusBadgeTone } from '@zissoai/ui';
import { formatIsoDate, formatJapaneseDate } from '@zissoai/shared-utils';
import type { MeasurementType } from './types';

/**
 * Generates a deterministic, HTML-safe element ID for aria-labelledby bindings.
 */
export function createStableId(prefix: string, seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${prefix}-${(hash >>> 0).toString(36)}`;
}

/**
 * Returns a sanitized http(s) URL or null if the URL uses an unsafe or invalid scheme.
 */
export function toSafeExternalUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns a sanitized HTTPS-only URL for embedded third-party media (never http: or javascript:).
 */
export function toSafeHttpsUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Allows relative paths starting with `/` or safe http(s) URLs.
 */
export function toSafeHref(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }
  return toSafeExternalUrl(trimmed);
}

export function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/**
 * Formats an optional date string gracefully for display and `<time datetime>`.
 * If the input is a parseable ISO date, returns Japanese formatted label + ISO datetime;
 * otherwise preserves the raw author-supplied date string cleanly.
 */
export function formatDisplayDate(raw?: string | null): {
  readonly label: string;
  readonly iso: string | null;
} | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    const iso = formatIsoDate(trimmed);
    if (iso) {
      return {
        label: formatJapaneseDate(trimmed),
        iso: trimmed.length === 10 ? trimmed : iso,
      };
    }
  }
  return { label: trimmed, iso: null };
}

export function getMeasurementMeta(type: MeasurementType): {
  readonly label: string;
  readonly tone: StatusBadgeTone;
  readonly description: string;
} {
  switch (type) {
    case 'measured':
      return {
        label: '実測値',
        tone: 'accent',
        description: '検証環境または運用環境で実測された値',
      };
    case 'estimated':
      return {
        label: '推定値',
        tone: 'warning',
        description: '条件に基づき算出された推定値',
      };
    case 'unmeasured':
      return {
        label: '未計測',
        tone: 'neutral',
        description: '現時点で実測データが存在しない項目',
      };
  }
}

export function getLifecycleStatusLabel(status: ProjectLifecycleStatus): string {
  switch (status) {
    case 'concept':
      return 'Concept（構想）';
    case 'research':
      return 'Research（研究）';
    case 'prototype':
      return 'Prototype（試作）';
    case 'alpha':
      return 'Alpha';
    case 'beta':
      return 'Beta';
    case 'production':
      return 'Production（運用中）';
    case 'archived':
      return 'Archived（アーカイブ）';
  }
}

export function getHandbookStatusMeta(status: HandbookStatus): {
  readonly label: string;
  readonly tone: StatusBadgeTone;
} {
  switch (status) {
    case 'active':
      return { label: '承認済み', tone: 'accent' };
    case 'proposed':
      return { label: '提案中（Proposed）', tone: 'warning' };
    case 'deprecated':
      return { label: '非推奨', tone: 'danger' };
    case 'archived':
      return { label: 'アーカイブ', tone: 'neutral' };
    case 'draft':
      return { label: '下書き', tone: 'neutral' };
  }
}
