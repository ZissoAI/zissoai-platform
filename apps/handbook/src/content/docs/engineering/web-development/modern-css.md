---
title: モダン CSS 設計・運用ガイドライン
description: Sass/SCSS や余分な JavaScript に頼らず、素のモダン CSS と自動検証ハーネスで高品質な UI・日本語組版・アクセシビリティを維持するための標準ガイド。
docId: engineering/web-development/modern-css
draft: false
status: proposed
publicApproved: true
owner: engineering
documentType: guideline
reviewIntervalDays: 180
reviewedAt: "2026-12-10"
relatedArticles:
  - learning-modern-css-with-ai
  - why-astro-and-starlight
relatedDocuments:
  - engineering/principles
  - engineering/technology-selection
  - agentic-engineering/human-ai-collaboration
relatedProjects: []
dataClassification: public
---

## 概要

ZissoAI プラットフォームでは、Sass/SCSS などのプリプロセッサや重厚な UI ランタイムを増やすのではなく、ブラウザ標準の **モダン CSS**（`@layer`、`subgrid`、Native CSS Nesting、OKLCH / `color-mix()`、Scroll-Driven Animations、Cross-Document View Transitions、Container Queries、`:has()`）を段階的に活用し、**追加 JavaScript 0 バイト** で高い表現力・可読性・保守性を両立します。

## 目的

- 従来は JavaScript やプリプロセッサで補っていた表現を標準 CSS へ寄せ、ランタイム負荷・依存関係・ビルド複雑性を抑える。
- 日本語長文メディアと公開ハンドブックにふさわしい組版品質と、ライト／ダーク双方での WCAG 2.2 AA コントラストを構造的に担保する。
- AI エージェントとの協働実装時に「仕様上の衝突」や「非対応環境でのレイアウト破綻」を未然に防ぐ共通基準を提供する。

## 適用範囲

- **適用対象**: `packages/design-tokens/`、`packages/ui/`、`apps/media/src/styles/`、`apps/handbook/src/styles/`、および各 Astro コンポーネントの `<style>`。
- **適用外**: 外部依存ライブラリの内部スタイル、および印刷専用フォーマット等の特例要件。

## 基本原則

1. **JavaScript より先に標準 CSS で解けないか検討する**: 読了プログレスバー、ページ遷移、ホバー連動、カード幅に応じたレスポンシブ切替は、まず CSS 標準機能で実装できるか確認する。
2. **プログレッシブ・エンハンスメントと動作配慮を必須とする**: 新規機能には `@supports` を用い、アニメーションや視差表現は必ず `@media (prefers-reduced-motion: no-preference)` または `reduce` 側のフォールバックを組み合わせる。
3. **視覚確認と自動検証の両輪で採用する**: 新しい CSS 記法を導入した際は、DevTools による実機・目視確認とあわせて、5 ビューポートの横はみ出し検査・ライト／ダーク双方の `axe-core` WCAG 2.2 AA 監査・CSP 検証（`pnpm test:e2e`）をすべて通過させる。

## 具体的な方法（採用パターン一覧）

### 1. Cascade Layers（`@layer base`）と日本語エディトリアル組版

- 見出し・本文のベース組版は詳細度の低い `@layer base` に配置し、個別コンポーネントからの自然な上書きを妨げない。
- 見出し（`h1`〜`h4`）には `text-wrap: balance`、`word-break: auto-phrase`、`line-break: strict`、`font-feature-settings: 'palt' 1`、`hanging-punctuation: first allow-end` を適用する。
- 本文段落（`p`）には `text-wrap: pretty` と `line-break: strict` を適用し、長文の可読性を守るため `'palt'` は適用しない。

### 2. CSS Grid Level 2 `subgrid` と Native CSS Nesting

- 並列カード一覧で写真・見出し・説明文・フッターの横ラインを揃える場合、`@supports (grid-template-rows: subgrid)` の内側で親グリッドの行トラックを継承する。
- カード行間のギャップは親グリッドに任せ、カード内部や本文ブロック内のギャップはサブグリッド側の `row-gap` で独立上書きする。
- Astro のスコープ付き `<style>` 内から親クラスを参照する場合は `:global(.zisso-card-grid)` を明示し、Native CSS Nesting（`& > ...`）で重複セレクタを削減する。

### 3. Scroll-Driven Animations と Cross-Document View Transitions

- 読了プログレスバーなどスクロール連動表現は `@supports (animation-timeline: scroll())` 内で `animation-timeline: scroll(root block)` を用い、`width` ではなく GPU 合成される `transform: scaleX()` で描画する。
- 静的 MPA のページ遷移には `@view-transition { navigation: auto; }` を用い、一覧カード写真と詳細 Hero 写真に同一の `view-transition-name: article-cover-<slug>` を割り当てる。
- 同一ページ内に同じ記事が複数箇所へ登場する場合（トップページ等）は、初回出現の 1 要素のみに `view-transition-name` を付与するガードを設け、重複による遷移キャンセルを防ぐ。

### 4. OKLCH と `color-mix()` によるカラー設計

- デザイントークン（`packages/design-tokens/src/tokens.css`）では知覚均等色空間 `oklch(L C H)` と色相シード（`--zisso-hue-brand` / `--zisso-hue-accent` / `--zisso-hue-neutral`）を基準とする。
- ホバー色・淡背景（`*-subtle`）・枠線（`--zisso-color-border*`）は手書き Hex の重複を避け、`color-mix(in oklch, ...)` で基準色から派生させる。
- ライト／ダーク双方で配色を変更した際は、必ず `axe-core` WCAG 2.2 AA（コントラスト比 4.5:1 以上）の自動検査を通過させる。

### 5. Container Queries（`@container` / `cqi`）と `:has()`

- 複数カラム幅（例：2 列一覧と 3 列サマリー）で使い回す独立カードには `container: <name> / inline-size` を定義し、画面幅ではなく自身の箱幅と `cqi` 単位でレイアウトを切り替える。
- 子要素の有無によるレイアウト分岐（例：カバー画像の有無）や兄弟カード間の控えめなフォーカス演出には `:has()` を用い、ホバー演出は `@media (hover: hover)` と `prefers-reduced-motion: no-preference` で保護する。

## 良い例

- `ProjectCard` のように独立したカードへ `container: project-card / inline-size` を付与し、`subgrid` を使う `ArticleCard` とは責務を明確に分ける。
- `animation-timeline: scroll()` 未対応環境ではバーを `display: none` にして、中途半端な固定線が残らないようにする。
- 1 技法ごとに小さなコミットと自動 E2E テストを回し、DevTools で挙動を確認してから次へ進む。

## 避けるべき例

- **`container-type: inline-size` と `grid-template-rows: subgrid` を同一要素へ同時指定すること**: 隔離（size/layout containment）と親グリッド同期が仕様上衝突し、`subgrid` が無効化される。併用する場合は外側ラッパーと内側サブグリッドで DOM を分離する。
- **同一ページ内で同じ `view-transition-name` を複数要素に出力すること**: ブラウザが View Transition 全体をキャンセルするため、一覧ページやトップページでは一意性を担保する。
- **本文段落（`p`）へ `font-feature-settings: 'palt' 1` を一括適用すること**: 長文で文字幅が不均一になり、可読性が低下する。
- **`animation` ショートハンドと `animation-timeline: scroll()` を同一ルール内に並べること**: Tailwind v4 / LightningCSS 等の CSS 最適化ツールが `animation: ... scroll(root)` へ結合してしまい、Chrome 等のブラウザで無効なプロパティ値として破棄される場合がある。`animation-*` はロングハンドで記述し、`animation-timeline` は別セレクタのルールへ分離する。
- **`!important` や過剰な詳細度でベーススタイルを上書きし合うこと**: `@layer` の階層設計で解決する。

## 例外

- Starlight 標準テーマの内部変数を上書きする必要がある場合（`packages/design-tokens/src/starlight-bridge.css`）は、Starlight のレイヤー構造を壊さない最小範囲に限定する。
- 新規 CSS 機能でブラウザ差異による重大な表示崩れが確認された場合は、`@supports` による隔離または一時的なロールバックを行い、判断理由を PR または ADR に記録する。

## 関連ページ

- [エンジニアリング原則](/engineering/principles/)
- [技術選定方針](/engineering/technology-selection/)
- [人間とAIの協働モデル](/agentic-engineering/human-ai-collaboration/)

## 文書の状態

- ステータス：`proposed`（公開承認済み提案案 / `publicApproved: true`）
- 最終内容レビュー日：`2026-12-10`
