---
title: Security Principles（セキュリティ原則）
description: Security by Design、最小権限、下書き非公開境界、サプライチェーン保護の公開セキュリティ原則。
docId: security-privacy/security-principles
draft: true
status: proposed
publicApproved: false
owner: security
documentType: principle
reviewIntervalDays: 90
reviewedAt: null
relatedArticles: []
relatedDocuments:
  - security-privacy/data-classification
  - security-privacy/privacy-by-design
  - agentic-engineering/principles
relatedProjects: []
dataClassification: public
---

## 概要

ZissoAI ではセキュリティを後付けのチェック項目ではなく、アーキテクチャおよび運用設計の前提条件（Security by Design）として扱います。なお、攻撃者に悪用され得る具体的な内部構成・認証情報・未修正脆弱性は本公開ハンドブックには記載しません。

## 基本原則

1. **最小権限の原則**: 人間・CI・AIエージェント・MCP ツールはいずれも必要最小限の権限のみで動作させる。
2. **公開境界の多層防御**: `robots.txt` や `noindex`、ナビゲーションからの非表示はアクセス制御ではない。下書きおよび未承認コンテンツはビルド時に静的成果物・検索インデックス・Manifest・ソースマップのすべてから物理的に除外する。
3. **シークレットゼロのリポジトリ運用**: API キー、トークン、認証情報はリポジトリにコミットせず、環境変数およびシークレット管理機能で分離する。
4. **サプライチェーンと HTTP 保護**: 依存パッケージを最小限かつロックファイルで固定し、配信側で CSP・Permissions-Policy などのセキュリティヘッダーを適用する。

## 文書の状態

- ステータス：`proposed`（未公開・人間オーナー承認待ち / `draft: true`）
- レビュー情報：推奨周期90日 / 最終内容レビュー未実施（`reviewedAt: null`）
