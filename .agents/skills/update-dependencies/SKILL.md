---
name: update-dependencies
description: >-
  Safely plans, applies, audits, and verifies pnpm workspace dependency updates while respecting allowBuilds, Astro/Starlight/Tailwind v4 compatibility, and lockfile integrity.
  Use when upgrading npm packages, applying security patches, or auditing outdated dependencies in package.json and pnpm-lock.yaml.
---

# Skill: update-dependencies（依存関係更新ワークフロー）

## 目的

ZissoAI Monorepo の依存パッケージを安全かつ最小影響で更新し、脆弱性解消・ロックファイル整合性・Astro/Starlight/Tailwind v4 互換性・ビルド回帰ゼロを担保します（`MASTER_SPEC.md` Section 19.1, 20.4, 23.2 / `ORCHESTRATION.md` Section 10）。

## 使用条件

- セキュリティ脆弱性対応（`pnpm audit` 指摘）、定期的なパッチ／マイナー更新、または承認済みのメジャーバージョン移行を実施するときに使用します。
- 依存関係更新は他の並列作業と競合しやすいため、原則として直列（単独ブランチ・単独 PR）で実施します（`ORCHESTRATION.md` Section 10）。

## 必要な入力

- 更新対象パッケージと目的（セキュリティ修正／バグ修正／定期更新／メジャー更新）
- 更新許可範囲（パッチのみ／マイナーまで／メジャー含む）
- ネットワークおよび npm レジストリへのアクセス許可状況

## 作業手順

1. **現状把握と変更影響調査**:
   - ルートおよび `apps/*/package.json`、`packages/*/package.json`、`pnpm-workspace.yaml`（特に `allowBuilds`）、`.nvmrc`、`engines` を確認する。
   - 対象パッケージの公式リリースノート・CHANGELOG・Breaking Changes・Node.js 要求バージョン（現在 `>= 22.23.4`）を確認する。特に Astro 7 / `@astrojs/starlight` / `@astrojs/starlight-tailwind` / `tailwindcss` / `pagefind` の相互互換性を必ず確認する。
2. **ライセンス・サプライチェーン確認**:
   - 新規または更新パッケージのライセンス、メンテナ信頼性、postinstall スクリプト（`allowBuilds` への追加要否）を確認する。
3. **専用ブランチで最小更新を適用**:
   - 専任ブランチ（例：`chore/deps-...`）で更新し、`pnpm-lock.yaml` を最新化する。不要なパッケージや未使用依存は追加しない。
4. **全回帰検証を実行**:
   - `pnpm install --frozen-lockfile` の再現性を確認する。
   - `pnpm check`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm validate:content`, `pnpm audit:security`, `pnpm build`, `pnpm validate:links`, `pnpm validate:publication`, `pnpm test:e2e` を実行する。
   - 可能であれば `pnpm audit --audit-level=high` で脆弱性が解消されたことを確認する。
5. **影響とロールバック手順を添えて PR 作成**: 更新一覧（旧バージョン -> 新バージョン）、公式リリースノート参照、破壊的変更の有無、全検証結果を PR に記録する。メジャー更新や方針変更を伴う場合は ADR 更新案を併記する。

## 参照すべき文書

- `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`
- `apps/media/package.json`, `apps/handbook/package.json`
- `docs/architecture/architecture.md`（Section 1.2）
- `docs/architecture/security-model.md`（Section 4）
- `ORCHESTRATION.md`（Section 10）

## 出力形式

- 更新済み `package.json`（必要な範囲のみ）および `pnpm-lock.yaml`
- 依存更新レポート：パッケージ別の旧／新バージョン、更新理由、Breaking Changes 確認結果、`allowBuilds` 変更有無、全検証コマンド結果

## 検証手順

1. `pnpm check && pnpm lint && pnpm format:check`
2. `pnpm test`
3. `pnpm audit:security`
4. `pnpm build && pnpm validate:links && pnpm validate:publication`
5. `pnpm test:e2e`
6. （ネットワーク許可環境時）`pnpm audit --audit-level=high`

## 禁止事項

- 他の機能開発 PR に無関係な大規模依存更新を混在させること。
- 互換性やリリースノートを確認せずメジャーアップデートを適用すること。
- 人間の承認なしに `pnpm-workspace.yaml` の `allowBuilds` へ任意のビルドスクリプト許可を追加すること。
- テスト失敗や型エラーを無効化して依存更新を通すこと。

## 人間による承認が必要な操作

- メジャーバージョンのアップグレード（Astro / Starlight / Tailwind / TypeScript / Node.js 等）
- `pnpm-workspace.yaml` の `allowBuilds` 許可リスト変更
- 新規サードパーティ依存パッケージの導入またはライセンス体系の変更
- PR マージおよび本番デプロイ
