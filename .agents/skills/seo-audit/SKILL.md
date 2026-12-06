---
name: seo-audit
description: >-
  Audits SEO metadata, canonical/trailing-slash consistency, OGP, JSON-LD structured data, Sitemap, RSS, robots.txt, llms.txt, E-E-A-T signals, and Japanese Pagefind searchability across Media and Handbook.
  Use before publishing content, after SEO/routing/search changes, or during release checks.
---

# Skill: seo-audit（SEO・検索性監査ワークフロー）

## 目的

ZissoAI オウンドメディアと ZissoAI Handbook の検索エンジン最適化（SEO）、構造化データ、E-E-A-T、AI 検索・エージェント参照性（`llms.txt` 等）、および Pagefind 日本語検索の品質を監査します（`MASTER_SPEC.md` Section 14, 15, 20.3, 20.4）。

## 使用条件

- 新規ページ・ルーティング・`<SeoHead />`・構造化データ・Sitemap/RSS/Pagefind 設定の変更後、またはリリース前監査時に使用します。

## 必要な入力

- 監査対象アプリ（`apps/media`、`apps/handbook`、または両方）
- 監査時のビルドモード（標準本番ビルド、および必要に応じ検証用オーバーレイビルド）

## 作業手順

1. **基本メタデータ・正規 URL 監査**:
   - 各公開ページに一意かつ適切な `<title>`、`meta[name="description"]`、`<link rel="canonical">`、`lang="ja"`（または英語ページは `lang="en"`）が出力されていることを確認する。
   - すべての正規 URL・内部リンク・Sitemap URL が末尾スラッシュ規約（`trailingSlash: 'always'`）および `docs/orchestration/interface-contracts.md` Section 3 と一致することを確認する。
2. **OGP・Twitter Card・構造化データ（JSON-LD）監査**:
   - `og:title`, `og:description`, `og:type`, `og:url`, `og:site_name` が正しく出力されていることを確認する。
   - ページ種別に応じた JSON-LD（`Organization`, `WebSite`, `Article` / `TechArticle`, `BreadcrumbList` 等）の構文が有効な JSON であり、本文・Frontmatter の事実と一致していることを確認する。
3. **クロール・フィード・AI 参照性監査**:
   - `sitemap-index.xml` / Sitemap、`rss.xml`、`robots.txt`、`llms.txt`（および公開 Manifest）が有効かつ下書きを一切含まないことを確認する。
   - 翻訳ペアがある場合のみ `hreflang` が出力され、空・未翻訳ページへのリンクが存在しないことを確認する。
4. **E-E-A-T・情報設計監査**:
   - 著者情報（`authors`）、公開日／更新日／レビュー日、出典（`sources`）、AI 利用開示、訂正履歴、編集方針ページへの導線が整備されていることを確認する。
   - 空のカテゴリー／トピック／分野ページが大量生成されていないことを確認する。
5. **内部リンクおよび Pagefind 日本語検索監査**:
   - `pnpm validate:links` を実行し、サイト内および Media <-> Handbook 横断のリンク切れが 0 件であることを確認する。
   - Pagefind 索引が生成され、日本語主要キーワードで期待する公開ページがヒットし、下書きがヒットしないことを確認する。
6. **結果報告**: 検出課題を重要度別（`CRITICAL`〜`SUGGESTION`）に整理し、改善案を提示する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 14, 15, 19.2, 23.2）
- `docs/orchestration/interface-contracts.md`（Section 2, 3）
- `apps/media/src/components/seo/SeoHead.astro`
- `.agents/rules/content-governance.md`
- `.agents/rules/astro-development.md`

## 出力形式

- **監査判定**: `PASS` / `PASS_WITH_WARNINGS` / `FAIL`
- **チェック項目マトリクス**（基本メタ・Canonical・OGP・JSON-LD・Sitemap/RSS・`robots.txt`/`llms.txt`・内部リンク・Pagefind）
- **検出事項と優先修正リスト**（重要度・対象 URL／ファイル・原因・修正案）

## 検証手順

1. `pnpm build` — Media（Pagefind 含む）および Handbook の静的成果物を生成する。
2. `pnpm validate:content` — SEO 関連 Frontmatter と参照整合性を確認する。
3. `pnpm validate:links` — `dist/` 内の全内部・横断リンク切れがないことを確認する。
4. `pnpm validate:publication` — 下書き記事・未承認文書が Sitemap / RSS / `llms.txt` / Pagefind に含まれないことを確認する。
5. `pnpm test:e2e` — 検索・メタデータ・ページレンダリングの自動検証を確認する。

## 禁止事項

- 検索順位目的でキーワード詰め込み、誇張タイトル、虚偽の著者・実績・レビュー情報を記載すること。
- `noindex` や `robots.txt` のみで下書きや非公開情報を隠そうとすること（アクセス制御ではない）。
- 未翻訳の英語ページを Sitemap や `hreflang` に公開すること。

## 人間による承認が必要な操作

- `robots.txt` における AI クローラー許可／拒否ポリシーの最終決定
- 本番ドメイン・`canonicalOverride`・既存サイトからのリダイレクトルール確定
- 本番デプロイ
