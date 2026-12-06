---
name: review-content
description: >-
  Performs an independent editorial, technical, governance, SEO, and E-E-A-T quality review of ZissoAI Media articles, case studies, project entries, or Handbook docs.
  Use before merging or promoting any content draft to review/published/active status.
---

# Skill: review-content（コンテンツ品質レビュー）

## 目的

ZissoAI の記事・事例・プロジェクト・ハンドブック文書に対し、編集品質・技術正確性・ガバナンス遵守・E-E-A-T・公開境界の観点から体系的かつ独立したレビューを実施し、公開前の欠陥を検出します（`MASTER_SPEC.md` Section 15.3, 20.3, 20.5 / `ORCHESTRATION.md` Section 12）。

## 使用条件

- 下書きコンテンツのレビュー依頼時、Pull Request レビュー時、または公開ステータス昇格前の最終チェック時に使用します。

## 必要な入力

- レビュー対象ファイルのパスおよび Git 差分
- 対象コンテンツの種別（一般記事／23 セクション Case Study／Handbook 文書／Project JSON）

## 作業手順

1. **情報分類・公開境界チェック**: `Confidential` / `Restricted` 情報・PII・秘密情報・未許諾商標が含まれないこと、未承認文書が `draft`（Handbook は `draft: true` 併用）になっていることを確認する。
2. **編集品質・ブランド適合レビュー**:
   - ZissoAI の目的と落ち着いた研究・実装トーンに合致しているか。
   - 煽り・誇張・根拠のない ROI・一般論だけの薄い記述になっていないか。
   - 事実・解釈・未確認事項が明確に分離されているか。
3. **構造・テンプレート適合レビュー**:
   - Case Study の場合は標準 23 セクションと数値区分（実測／推定／未計測）が守られているか。
   - Handbook 文書の場合は共通フォーマット（必要な項目選択）と他ページとの重複回避（参照リンク活用）が守られているか。
4. **E-E-A-T・透明性・AI 開示チェック**:
   - `authors`, `sources`, `reviewedAt`, `aiAssistance`, `evidenceLevel`, `Limitations`（限界と注意点）が誠実に記載されているか。
5. **技術・SEO・相互連携チェック**:
   - コード例・コマンド・パスが実リポジトリと一致しているか。
   - `title`, `description`, `slug`, `topics`, `fields`, `handbookRefs`, `relatedArticles`, `projectIds` が適切か。
   - MDX 記法・見出し階層（H2/H3 順）・画像 `alt`・テーブルのモバイル可読性に問題がないか。
6. **実コマンド検証と重要度分類**: 自動検証コマンドを実際に実行し、全指摘を `CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `SUGGESTION` に分類して報告する。レビュー担当は原則として著者の代わりに無断で大規模書き換えを行わず、根拠付き修正要求を返す。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 6, 7, 11, 15.3, 19, 20.5）
- `ORCHESTRATION.md`（Section 12）
- `.agents/rules/editorial-policy.md`
- `.agents/rules/content-governance.md`
- `.agents/rules/accessibility.md`

## 出力形式

- **レビュー総合判定**: `APPROVED_FOR_HUMAN_GATE` / `CHANGES_REQUESTED` / `BLOCKED`
- **重要度別指摘リスト**（`CRITICAL` / `HIGH` / `MEDIUM` / `LOW` / `SUGGESTION`、各項目にファイル・行番号・根拠・改善案）
- **自動検証コマンド実行結果**（コマンドと終了コード・警告件数）
- **人間編集者への申し送り事項**（最終判断・許諾確認が必要な点）

## 検証手順

1. `pnpm validate:content` — スキーマ・参照・`draft` 整合・陳腐化警告を確認する。
2. `pnpm check && pnpm lint && pnpm format:check` — 型・Lint・フォーマットを確認する。
3. `pnpm validate:publication` — 公開境界・下書きゼロ漏洩を確認する。

## 禁止事項

- ファイルや差分を読んだだけで自動検証コマンドを実行せずに合格判定を出すこと。
- 検証基準やテスト条件を緩めて合格扱いにすること。
- `CRITICAL` または `HIGH` の未解決指摘を残したまま承認推奨を出すこと。

## 人間による承認が必要な操作

- `reviewStatus: approved` の確定および `status: published` / `active` への昇格
- 例外的な編集判断（外部引用許諾・法的リスク確認・正式方針変更）
- Pull Request の最終承認とマージ
