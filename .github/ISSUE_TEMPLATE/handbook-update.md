---
name: ハンドブック更新提案 (Handbook Update)
about: ZissoAI Handbook の新規文書作成・改訂・非推奨化を提案する
title: '[Handbook Update] '
labels: ['content', 'handbook', 'proposal']
assignees: ''
---

> [!IMPORTANT]
> 本リポジトリは **公開（Public）情報のみ** を扱います。非公開の経営判断・個人情報・認証情報・脆弱性の事前開示情報は記載しないでください（`MASTER_SPEC.md` 19.2）。

## 対象文書・セクション / Target Section & Document
- **対象セクション（18領域のいずれか）**: （例: `03. Agentic Engineering` / `04. Engineering` / `09. Security & Privacy`）
- **対象 `docId`（既存更新の場合）**:
- **文書種別 (`documentType`)**: `overview` / `policy` / `guideline` / `playbook` / `reference` / `decision` / `changelog`

## 変更の種類 / Change Type
- [ ] 新規文書追加（`status: proposed` / `draft: true` から開始）
- [ ] 既存文書の改訂・最新化
- [ ] 誤記・リンク・事実関係の訂正
- [ ] 非推奨化・アーカイブ（`deprecated` / `archived`）

## 背景・変更内容 / Background & Proposed Changes


## 影響範囲・相互参照 / Cross-References
- **関連ハンドブック文書 (`relatedDocuments`)**:
- **関連メディア記事 (`relatedArticles`)**:
- **関連プロジェクト (`relatedProjects`)**:

## 公開境界・運用チェックリスト / Publication & Maintenance Checklist
- [ ] 公開可能情報（`dataClassification: public`）のみを含む
- [ ] 担当オーナー（`owner`）とレビュー周期（`reviewIntervalDays`）を設定する
- [ ] 未承認の新規・改訂案は `draft: true`・`publicApproved: false` を維持する
- [ ] URL変更を伴う場合は `apps/handbook/public/_redirects` にリダイレクトを追加する
