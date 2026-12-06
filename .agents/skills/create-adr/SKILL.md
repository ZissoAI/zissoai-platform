---
name: create-adr
description: >-
  Creates an Architecture Decision Record (ADR) in docs/decisions/ or apps/handbook/src/content/docs/decisions/ capturing context, options, trade-offs, and review triggers.
  Use when documenting a significant architectural, technical, security, or governance decision in ZissoAI.
---

# Skill: create-adr（Architecture Decision Record 作成）

## 目的

アーキテクチャ、技術選定、セキュリティ、コンテンツ運用、AI ハーネス設計に関する重要な意思決定を、再現可能かつ追跡可能な ADR（Architecture Decision Record）として記録します（`MASTER_SPEC.md` Section 10, 20.3 / `ORCHESTRATION.md` Section 2, 16）。

## 使用条件

- 技術スタック・Monorepo 構成・データスキーマ・ホスティング・セキュリティ境界・運用方針に影響する意思決定を行うときに使用します。
- 既存 ADR の前提が変化し、後継 ADR（Superseding ADR）を起票するときにも使用します。

## 必要な入力

- 意思決定の背景・制約条件・解決すべき課題
- 検討した複数の選択肢（採用候補＋却下案）とその検証根拠（公式仕様・確認日・ベンチマーク等）
- 配置先：リポジトリ技術設計 ADR（`docs/decisions/ADR-XXXX-<slug>.md`）か、公開ハンドブック向け意思決定記録（`apps/handbook/src/content/docs/decisions/`）か

## 作業手順

1. **既存 ADR の採番と重複確認**: `docs/decisions/` および `apps/handbook/src/content/docs/decisions/` を一覧確認し、次の連番（例：`ADR-0007`）と既存決定との整合性・置き換え関係を確認する。
2. **一次根拠の確認**: 技術仕様・バージョン・制限事項は公式ドキュメントや実環境で確認し、確認日（`YYYY-MM-DD`）を記録する。
3. **テンプレートに沿って執筆**:
   - リポジトリ ADR の場合は `docs/decisions/ADR-0001`〜`ADR-0006` の形式に合わせ、初期ステータスを `Proposed`（`Deciders: ... pending Human Product Owner approval`）とする。
   - 公開ハンドブック文書として収録する場合は `templates/adr.md` をベースとし、`draft: true`、`status: proposed`、`publicApproved: false`、`documentType: decision` で作成する。
   - 必須項目：**Context（背景）**、**Options Considered（選択肢）**、**Decision（採用案）**、**Rationale（採用理由）**、**Drawbacks / Trade-offs（欠点・トレードオフ）**、**Review Triggers（見直し条件）**。
4. **関連文書との紐づけ**: 影響を受ける設計書、ハンドブックページ（`relatedDocuments`）、凍結インターフェース（`docs/orchestration/interface-contracts.md`）との整合性を確認し、必要に応じ更新案を併記する。
5. **PR 提出**: 差分とトレードオフ要約を添えて人間 Product Owner（および必要に応じ独立アーキテクチャレビュー）へ承認を依頼する。

## 参照すべき文書

- `templates/adr.md`
- `docs/decisions/ADR-0001-monorepo-and-independent-builds.md` 〜 `ADR-0006-draft-exclusion-and-publication-boundary.md`
- `ORCHESTRATION.md`（Section 2, 16）
- `.agents/rules/architecture.md`
- `.agents/rules/content-governance.md`

## 出力形式

- `docs/decisions/ADR-XXXX-<kebab-slug>.md` または `apps/handbook/src/content/docs/decisions/<slug>.md`
- 要約メモ：ADR 番号、採用候補案、主なトレードオフ、影響を受ける契約／文書、検証結果

## 検証手順

1. ハンドブック配下に ADR を作成した場合は `pnpm generate:manifest && pnpm validate:content && pnpm build:handbook && pnpm validate:publication` を実行する。
2. `pnpm check && pnpm lint && pnpm format:check` を実行し、リポジトリ整合性を確認する。
3. 既存 ADR を置き換える場合は、旧 ADR への相互参照案が矛盾していないことを確認する。

## 禁止事項

- 人間 Product Owner の承認前にステータスを `Accepted` または `active` にすること。
- 選択肢や欠点・トレードオフを省略し、結論のみを記載すること。
- 未検証の仕様やベンチマーク数値を採用理由の根拠として捏造すること。

## 人間による承認が必要な操作

- ADR ステータスの `Proposed` から `Accepted`（ハンドブックでは `active` / `publicApproved: true`）への確定
- 既存承認済み ADR の廃止（`Superseded` / `Deprecated`）
- 凍結済みインターフェース契約（`docs/orchestration/interface-contracts.md`）の破壊的変更
