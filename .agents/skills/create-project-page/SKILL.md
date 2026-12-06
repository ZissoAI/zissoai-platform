---
name: create-project-page
description: >-
  Creates or updates a ZissoAI project entry under apps/media/src/content/projects/ conforming to projectSchema with honest lifecycle status and zero fabricated metrics or URLs.
  Use when adding a new ZissoAI initiative or updating an existing project's status, roadmap, or cross-references.
---

# Skill: create-project-page（プロジェクト紹介ページ作成・更新）

## 目的

ZissoAI が推進する取り組み（`sports-ai`, `aibou`, `long2short`, `orbit`, `community-academy` および新規プロジェクト）の紹介データを作成・更新し、正確な開発ステータス・課題・関連コンテンツ連携を誠実に公開します（`MASTER_SPEC.md` Section 8 / `packages/content-schema`）。

## 使用条件

- `apps/media/src/content/projects/` に新規プロジェクト JSON を追加するとき、または既存プロジェクトの `lifecycleStatus`・ロードマップ・更新履歴・関連リンクを更新するときに使用します。

## 必要な入力

- プロジェクト名、英語小文字 kebab-case の `id` / `slug`（`^[a-z0-9-]+$`）
- 概要、解決する課題、ターゲットユーザー、`topics`、`implementationLevel`（`life | society | humanity`）
- 確認済みの `lifecycleStatus`（`concept | research | prototype | alpha | beta | production | archived`）
- 公開・確認済みの `repositoryUrl` / `demoUrl`（未公開・未確認なら必ず `null`）
- 関連する `relatedArticles` / `handbookRefs`

## 作業手順

1. **既存プロジェクトとテンプレートの確認**: `apps/media/src/content/projects/` と `templates/project.json`、`packages/content-schema/src/index.ts`（`projectSchema`）を確認する。
2. **誠実なステータス判定**:
   - 未実装・構想段階の取り組みは必ず `lifecycleStatus: "concept"`（調査中は `"research"`、試作確認済みは `"prototype"`）とする。
   - 新規作成時の公開状態は原則 `visibility: "draft"` とし、公開承認後に `"published"` へ昇格する。
3. **一次情報に基づく JSON 作成**: `apps/media/src/content/projects/<slug>.json` を作成・更新する。
   - `repositoryUrl` と `demoUrl` は実際に存在し公開許可が確認できた URL のみ記載し、それ以外は `null` とする。
   - `topics` は `apps/media/src/content/topics/` に登録済みの ID のみを使用する。
   - `roadmap` は確定済みと構想段階を混同しない表現にし、`changelog` に日付（`YYYY-MM-DD`）と変更概要を追記する。
4. **双方向参照の整備**: 関連する公開記事（`relatedArticles`）およびハンドブック文書（`handbookRefs`）が存在する場合のみ ID を設定する（未公開下書きへの壊れた公開リンクを作らない）。
5. **表示とビルド確認**: Media の `/projects/` および `/projects/<slug>/` のビルド・型・スキーマ検証を実施する。
6. **PR 提出**: ステータス根拠・確認済み URL・未確認事項を添えて人間レビューを依頼する。

## 参照すべき文書

- `MASTER_SPEC.md`（Section 8, 12, 19.2）
- `templates/project.json`
- `packages/content-schema/src/index.ts`（`projectSchema`, `PROJECT_LIFECYCLE_STATUSES`）
- `.agents/rules/editorial-policy.md`
- `.agents/rules/content-governance.md`

## 出力形式

- `apps/media/src/content/projects/<slug>.json`（`projectSchema` 準拠）
- 更新サマリー：`lifecycleStatus` と `visibility` の根拠、設定した `topics` / `handbookRefs` / `relatedArticles`、検証コマンド結果

## 検証手順

1. `pnpm generate:manifest` — 公開対象プロジェクトのみ Manifest に含まれることを確認する。
2. `pnpm validate:content` — `projectSchema`・Taxonomy・参照 ID にエラーがないことを確認する。
3. `pnpm check && pnpm lint && pnpm format:check` — 型・Lint・JSON フォーマットを確認する。
4. `pnpm build:media && pnpm validate:links && pnpm validate:publication` — ルート生成、リンク整合、非公開プロジェクトの非漏洩を確認する。

## 禁止事項

- 構想段階のプロジェクトを `production` や「稼働中実績あり」として偽装すること。
- 存在しない・未確認の `repositoryUrl` や `demoUrl`、架空のユーザー数・成果数値を記載すること。
- 人間承認なしに `visibility: "published"` へ昇格すること。

## 人間による承認が必要な操作

- `visibility: "draft"` から `"published"` への公開承認
- `lifecycleStatus` の公式フェーズ昇格（例：`prototype` -> `alpha` / `production`）
- 外部リポジトリ URL・デモ URL・協力団体名の公開許可
- Pull Request のマージおよび本番デプロイ
