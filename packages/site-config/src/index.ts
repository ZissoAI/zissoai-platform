export interface NavItem {
  readonly id: string;
  readonly labelJa: string;
  readonly labelEn: string;
  readonly href: string;
  readonly descriptionJa: string;
  readonly external?: boolean;
}

export interface BrandValueItem {
  readonly id: string;
  readonly name: string;
  readonly summaryJa: string;
  readonly status: 'proposed' | 'active';
}

export interface ImplementationStage {
  readonly id: 'life' | 'society' | 'humanity';
  readonly level: 1 | 2 | 3;
  readonly title: string;
  readonly subtitleJa: string;
  readonly descriptionJa: string;
}

export interface SiteConfig {
  readonly brandName: string;
  readonly provisionalNoticeJa: string;
  readonly domains: {
    readonly media: string;
    readonly handbook: string;
    readonly ownershipVerified: boolean;
  };
  readonly defaultLocale: 'ja';
  readonly supportedLocales: readonly ['ja', 'en'];
  readonly brandMessages: {
    readonly mainJa: string;
    readonly mainEn: string;
    readonly subCandidatesJa: readonly string[];
    readonly handbookIntroJa: string;
    readonly status: 'provisional';
  };
  readonly values: readonly BrandValueItem[];
  readonly implementationStages: readonly ImplementationStage[];
  readonly mediaNav: readonly NavItem[];
  readonly repository: {
    readonly orgUrl: string;
    readonly repoUrl: string;
    readonly issuesUrl: string;
    readonly handbookEditBaseUrl: string;
  };
  readonly socialLinks: readonly {
    readonly label: string;
    readonly href: string;
    readonly verified: true;
  }[];
  readonly analytics: {
    readonly enabled: false;
    readonly provider: null;
  };
}

const DEFAULT_MEDIA_ORIGIN = 'https://zissoai.com';
const DEFAULT_HANDBOOK_ORIGIN = 'https://handbook.zissoai.com';

function trimTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

export function getMediaOrigin(): string {
  const fromEnv =
    typeof process !== 'undefined' && process.env?.PUBLIC_MEDIA_URL
      ? process.env.PUBLIC_MEDIA_URL
      : DEFAULT_MEDIA_ORIGIN;
  return trimTrailingSlash(fromEnv);
}

export function getHandbookOrigin(): string {
  const fromEnv =
    typeof process !== 'undefined' && process.env?.PUBLIC_HANDBOOK_URL
      ? process.env.PUBLIC_HANDBOOK_URL
      : DEFAULT_HANDBOOK_ORIGIN;
  return trimTrailingSlash(fromEnv);
}

export function ensureTrailingSlashPath(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (normalized === '/') return '/';
  const [pathname = '/', rest] = normalized.split(/(?=[?#])/);
  const withSlash =
    pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(pathname) ? pathname : `${pathname}/`;
  return rest ? `${withSlash}${rest}` : withSlash;
}

export function resolveMediaUrl(path = '/'): string {
  return `${getMediaOrigin()}${ensureTrailingSlashPath(path)}`;
}

export function resolveHandbookUrl(path = '/'): string {
  return `${getHandbookOrigin()}${ensureTrailingSlashPath(path)}`;
}

export const SITE_CONFIG: SiteConfig = {
  brandName: 'ZissoAI',
  provisionalNoticeJa: 'ブランドコピー・ドメイン・各種方針は承認前の暫定設定を含みます。',
  domains: {
    media: DEFAULT_MEDIA_ORIGIN,
    handbook: DEFAULT_HANDBOOK_ORIGIN,
    ownershipVerified: false,
  },
  defaultLocale: 'ja',
  supportedLocales: ['ja', 'en'],
  brandMessages: {
    mainJa: 'AIを知る時代から、AIを実装する時代へ。',
    mainEn: 'From AI Awareness to AI Implementation.',
    subCandidatesJa: [
      'AIを、生活へ。社会へ。人類へ。',
      'AIの可能性を、現実の価値に。',
      'AIで何ができるかではなく、AIで何を実現するか。',
      '未来を予測するだけでなく、未来を実装する。',
    ],
    handbookIntroJa: '私たちが何を作るかだけでなく、なぜ、どのように作るのかも公開する。',
    status: 'provisional',
  },
  values: [
    {
      id: 'implementation-first',
      name: 'Implementation First',
      summaryJa: '実装を重視する',
      status: 'proposed',
    },
    {
      id: 'human-first',
      name: 'Human First',
      summaryJa: '人間の尊厳と主体性を尊重する',
      status: 'proposed',
    },
    {
      id: 'evidence-first',
      name: 'Evidence First',
      summaryJa: '事実、検証、根拠を重視する',
      status: 'proposed',
    },
    {
      id: 'handbook-first',
      name: 'Handbook First',
      summaryJa: '知識を文書化し、再利用可能にする',
      status: 'proposed',
    },
    {
      id: 'privacy-by-design',
      name: 'Privacy by Design',
      summaryJa: 'プライバシーを設計段階から考慮する',
      status: 'proposed',
    },
    {
      id: 'security-by-design',
      name: 'Security by Design',
      summaryJa: 'セキュリティを後付けにしない',
      status: 'proposed',
    },
    {
      id: 'open-knowledge',
      name: 'Open Knowledge',
      summaryJa: '公開可能な知識を社会に還元する',
      status: 'proposed',
    },
    {
      id: 'continuous-improvement',
      name: 'Continuous Improvement',
      summaryJa: '実装と検証を繰り返す',
      status: 'proposed',
    },
    {
      id: 'accessibility',
      name: 'Accessibility',
      summaryJa: '技術の恩恵を一部の人に限定しない',
      status: 'proposed',
    },
    {
      id: 'responsible-ai',
      name: 'Responsible AI',
      summaryJa: 'AIの便益とリスクの両方を扱う',
      status: 'proposed',
    },
  ],
  implementationStages: [
    {
      id: 'life',
      level: 1,
      title: 'AI for Life',
      subtitleJa: '個人の生活・学習・仕事へのAI実装',
      descriptionJa:
        '日々の生活、学習、個人開発、創作活動において、人間の主体性を損なわず実践的にAIを活かす段階。',
    },
    {
      id: 'society',
      level: 2,
      title: 'AI for Society',
      subtitleJa: '組織・学校・スポーツ・地域社会へのAI実装',
      descriptionJa:
        '企業、教育現場、地域スポーツ、行政など現場の具体的な課題を解決し、運用可能な価値を生む段階。',
    },
    {
      id: 'humanity',
      level: 3,
      title: 'AI for Humanity',
      subtitleJa: '人類規模の課題・権利保護・社会基盤へのAI実装',
      descriptionJa:
        '科学技術、デジタル権利、プライバシー保護、持続可能な社会基盤へAIの恩恵と安全設計を届ける段階。',
    },
  ],
  mediaNav: [
    {
      id: 'insights',
      labelJa: 'Insights',
      labelEn: 'Insights',
      href: '/insights/',
      descriptionJa: '技術解説・考察',
    },
    {
      id: 'implementation',
      labelJa: 'Implementation',
      labelEn: 'Implementation',
      href: '/implementation/',
      descriptionJa: 'AI実装事例',
    },
    {
      id: 'research',
      labelJa: 'Research',
      labelEn: 'Research',
      href: '/research/',
      descriptionJa: '研究・検証',
    },
    {
      id: 'projects',
      labelJa: 'Projects',
      labelEn: 'Projects',
      href: '/projects/',
      descriptionJa: 'プロダクト',
    },
    {
      id: 'interviews',
      labelJa: 'Interviews',
      labelEn: 'Interviews',
      href: '/interviews/',
      descriptionJa: '実装者へのインタビュー',
    },
    {
      id: 'handbook',
      labelJa: 'Handbook',
      labelEn: 'Handbook',
      href: resolveHandbookUrl('/'),
      descriptionJa: '公開ハンドブック',
      external: true,
    },
    {
      id: 'about',
      labelJa: 'About',
      labelEn: 'About',
      href: '/about/',
      descriptionJa: 'ZissoAIについて',
    },
  ],
  repository: {
    orgUrl: 'https://github.com/zissoai',
    repoUrl: 'https://github.com/zissoai/zissoai-platform',
    issuesUrl: 'https://github.com/zissoai/zissoai-platform/issues',
    handbookEditBaseUrl: 'https://github.com/zissoai/zissoai-platform/edit/main/apps/handbook/',
  },
  // Verified official channels only (unverified SNS handles remain omitted per MASTER_SPEC 4.2 Sec 9)
  socialLinks: [
    {
      label: 'GitHub',
      href: 'https://github.com/zissoai/zissoai-platform',
      verified: true,
    },
  ],
  analytics: {
    enabled: false,
    provider: null,
  },
};
