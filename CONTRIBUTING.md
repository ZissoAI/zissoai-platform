# Contributing to ZissoAI Platform

ZissoAI Platform（`apps/media`・`apps/handbook`・`packages/*`）へのコードおよびコンテンツのコントリビューション規約です。

## 1. Git ワークフロー

- **保護ブランチ**: `main` は保護ブランチとし、直接コミットしません。
- **ブランチ運用**: すべての変更は目的ごとの feature ブランチ（例: `feat/...`, `fix/...`, `docs/...`, `content/...`）で作業し、Pull Request を経由してマージします。
- **コミット規約**: [Conventional Commits](https://www.conventionalcommits.org/) を基本とし、レビューしやすい小さな単位で記録します（例: `feat(media): ...`, `docs(operations): ...`, `fix(handbook): ...`）。
- **禁止事項**:
  - 人間の明示的承認なしの Force Push・Git 履歴改変
  - 既存の未コミット変更の上書き
  - 複数の並列作業（または複数 AI エージェント）が同一ファイルを同時編集すること（Git Worktree または独立ブランチで分離してください）

## 2. コンテンツ作成・公開フロー

### オウンドメディア（`apps/media/src/content/`）

1. テンプレートをコピーして作成します。
   - 通常記事: [templates/article.md](templates/article.md) → `apps/media/src/content/articles/<slug>.md`（または `.mdx`）
   - 実装事例（Case Study）: [templates/case-study.md](templates/case-study.md) → `apps/media/src/content/articles/<slug>.md`（`type: case-study`）
   - プロダクト: [templates/project.json](templates/project.json) → `apps/media/src/content/projects/<id>.json`
2. **Draft-first 原則**: 新規記事・AI 生成下書きは必ず `status: draft`・`publishedAt: null`・`reviewStatus: unreviewed` で作成します。
3. 公開昇格（`status: published` + `publishedAt` 設定）は人間の編集レビューと承認を経た PR でのみ行います。
4. 詳しい執筆・23 セクション Case Study・訂正ルールは [docs/operations/editorial-guide.md](docs/operations/editorial-guide.md) を参照してください。

### 公開ハンドブック（`apps/handbook/src/content/docs/`）

1. [templates/handbook-doc.md](templates/handbook-doc.md) をベースに文書を作成します。
2. 初期状態は必ず `status: draft`・`draft: true`・`publicApproved: false` とします。
3. `status: proposed`（提案中）の文書を公開するには、人間レビューのうえ `publicApproved: true` かつ `draft: false` へ更新する必要があります（未承認の `proposed` は `draft: true` を維持し、本番ビルドへ出力しません）。
4. 正式方針（`status: active`）への昇格は、通常の記事編集より厳格な人間オーナー承認が必要です。
5. 詳細は [docs/operations/handbook-guide.md](docs/operations/handbook-guide.md) を参照してください。

### ADR（Architecture Decision Record）

- 重要なアーキテクチャ・セキュリティ・ガバナンス上の意思決定は [templates/adr.md](templates/adr.md) を用いて `docs/decisions/ADR-XXXX-<slug>.md` に記録します。

## 3. 誠実な編集・ゼロ捏造基準

ZissoAI では以下の品質基準をコード・記事・ハンドブックのすべてに適用します。

- **捏造の禁止**: 出典、URL、著者、公開日、論文名、ベンチマーク、導入実績、ROI、未実装機能を捏造しない。
- **数値の厳格区分**: 実装時間、AI トークン消費量、削減時間、費用などの数値は必ず **実測値（Measured）/ 推定値（Estimated）/ 未計測（Unmeasured）** を明示する。
- **未確認事項の明示**: 一次情報で確認できない点は推測で補完せず「未確認」と明記する。
- **AI 利用の透明性**: 記事執筆や調査に AI を補助利用した場合は `aiAssistance` Frontmatter と本文の開示欄に範囲と人間による確認内容を記載する。
- **機密情報の混入禁止**: 公開リポジトリには `Confidential` / `Restricted` に該当する情報（シークレット、個人情報、顧客機密等）を一切含めない。詳細は [SECURITY.md](SECURITY.md) を参照してください。

## 4. ローカル検証チェックリスト

PR を作成または更新する前に、リポジトリルートで以下の検証コマンドを実行し、すべての合格を確認してください（GitHub Actions の [.github/workflows/ci.yml](.github/workflows/ci.yml) でも同等の検証が実行されます）。

```bash
pnpm check                 # Content Manifest + Astro Check + packages tsc --noEmit
pnpm lint                  # ESLint
pnpm format:check          # Prettier フォーマット確認
pnpm test                  # Vitest 単体テスト
pnpm validate:content      # Frontmatter / Zod / Taxonomy / draft 整合 / レビュー期限
pnpm build                 # Media & Handbook 静的ビルド + Pagefind + CSP SHA-256 生成
pnpm validate:links        # dist/ 内部リンク・サイト横断リンク検証
pnpm validate:publication  # 下書きゼロ漏洩センチネル & ソースマップ不在検証
pnpm audit:security        # シークレット・ヘッダー・HSTS・workspace 監査
```

UI・検索・アクセシビリティに影響する変更では、さらに以下を実行します。

```bash
pnpm test:e2e              # Playwright E2E + Pagefind 検索 + axe-core 検証
```

テスト条件の緩和や、失敗するテストの削除による「合格扱い」は禁止です。

## 5. コーディング規約の要点

- **TypeScript**: `strict`・`noUncheckedIndexedAccess` 準拠。`any` や `@ts-ignore` の乱用を避ける。
- **UI / Styling**: `packages/ui` は Pure Astro（React 不使用）。色・余白・タイポグラフィは `--zisso-*` Design Tokens を使用し、ライト／ダーク両モードで WCAG 2.1 AA コントラストと `prefers-reduced-motion` を満たす。
- **ID / Slug**: 記事・プロジェクト・トピック・分野・著者 ID は `^[a-z0-9-]+$`、ハンドブック `docId` は `^[a-z0-9/-]+$`。
- **境界の不変条件**: `apps/media` と `apps/handbook` は互いの `src/` を直接 import しない。
