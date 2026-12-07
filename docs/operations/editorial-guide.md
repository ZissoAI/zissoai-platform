# 記事・実装事例（Case Study）編集ガイド

ZissoAI オウンドメディア（`apps/media`）における記事および AI 実装事例（Case Study）の執筆・検証・承認・公開・訂正の標準手順です（`MASTER_SPEC.md` Section 6, 7, 21 準拠）。

## 1. コンテンツ種別とテンプレート

新規コンテンツは `apps/media/src/content/` 配下にテンプレートから作成します。

| 種別 | テンプレート | 配置先 | 必須初期状態 |
| :--- | :--- | :--- | :--- |
| 通常記事（`insight` / `research` / `interview` / `opinion` / `tutorial`） | [templates/article.md](../../templates/article.md) | `apps/media/src/content/articles/<slug>.md` (or `.mdx`) | `status: draft`, `publishedAt: null`, `reviewStatus: unreviewed` |
| 人起点インタビュー・ストーリー（`type: interview`） | [templates/interview-story.md](../../templates/interview-story.md) | `apps/media/src/content/articles/<slug>.md` | `status: draft`, `publishedAt: null`, `reviewStatus: unreviewed` |
| AI 実装事例（`type: case-study`） | [templates/case-study.md](../../templates/case-study.md) | `apps/media/src/content/articles/<slug>.md` (or `.mdx`) | `status: draft`, `publishedAt: null`, `reviewStatus: unreviewed` |
| 公開昇格チェックシート & PR テンプレート | [templates/publication-promotion.md](../../templates/publication-promotion.md) / [.github/PULL_REQUEST_TEMPLATE/publish-promotion.md](../../.github/PULL_REQUEST_TEMPLATE/publish-promotion.md) | 昇格 PR 作成時に使用 | 人間承認後に `published` / `publicApproved: true` へ昇格 |
| プロダクトページ | [templates/project.json](../../templates/project.json) | `apps/media/src/content/projects/<id>.json` | `visibility: draft` |

### 必須 Frontmatter の確認ポイント

- `id` / `slug`: 英小文字・数字・ハイフン（`^[a-z0-9-]+$`）。正規 URL は `/articles/<slug>/`。
- `topics` / `fields` / `authors`: 登録済みレジストリ（`apps/media/src/content/{topics,fields,authors}/`）に存在する ID のみ指定。
- `implementationLevel`: `life` / `society` / `humanity` の 3 段階から選択。
- `handbookRefs` / `projectIds`: 関連する公開ハンドブック `docId` やプロジェクト ID を紐付け、双方向リンクを形成。
- `sources`: 確認済みの一次情報 URL・タイトルのみ記載（未確認 URL は禁止）。
- `aiAssistance`: `{ used: boolean, description: string }` で AI の補助範囲と人間による確認内容を明示。
- `evidenceLevel` / `methodology` / `correctionHistory` / `dataClassification`: すべて正確に記載。

## 2. 20 ステップ記事制作ワークフロー（`MASTER_SPEC` Section 21）

Antigravity では `/create-article`（および `/research-topic`, `/fact-check`, `/review-content`, `/update-internal-links`）スキルで実行できます。

1. テーマの決定（ZissoAI 独自の実装知見・付加価値があるかを確認）
2. 重複記事の調査（既存 `articles/`・`handbook/` との重複確認）
3. 一次情報の収集（公式仕様・論文・実コード・検証ログ）
4. 情報源の信頼性評価（一次情報・二次情報・未確認を分離）
5. 記事の構成案作成
6. ZissoAI 編集方針の確認（`.agents/rules/editorial-policy.md`）
7. 記事の執筆（`status: draft` で作成）
8. 出典の検証（`/fact-check` — 実在 URL・日付・引用の正確性確認）
9. 技術的な検証（コード例・コマンド・設定の再現確認）
10. 図解の作成（必要な場合のみ。過度な装飾を避け、意味を明確化）
11. SEO メタデータの作成（`title`, `description`, `topics`, `fields`）
12. 関連するハンドブックの検索（`handbookRefs` の選定）
13. 関連記事・プロジェクトの検索（`projectIds` 等）
14. 内部リンクの挿入（`/update-internal-links`）
15. AI による独立レビュー（`/review-content`）
16. Frontmatter・スキーマ検証（`pnpm validate:content`）
17. ローカルビルド・プレビュー生成（`pnpm build:media` / `pnpm validate:links` / `pnpm validate:publication`）
18. 人間編集者によるレビューと承認
19. 公開昇格（`status: published` + `publishedAt` 設定 → PR マージ）
20. 公開後の更新・訂正管理

## 3. 23 セクション実装事例（Case Study）標準フォーマット

`type: case-study` の記事では、[templates/case-study.md](../../templates/case-study.md)（および `/create-case-study` スキル）に従い、以下の 23 セクションを網羅します。

1. **Executive Summary：概要** — 何を・誰のために・どう実装し、何が確認されたか（3〜5 行）
2. **Background：背景** — 対象領域の現状、現場環境、開始経緯
3. **Problem：解決する課題** — 既存ツール・運用では解決できなかった課題
4. **Why AI：なぜAIを利用したか** — AI 採用理由と従来手法との違い
5. **Requirements：要件定義** — 機能要件・非機能要件・制約条件
6. **Human Role：人間が担った役割** — 課題設定、判断、現場知見、最終レビュー
7. **AI Role：AIが担った役割** — 設計比較、実装、テスト補助の範囲と限界
8. **Tech Stack：技術構成** — 実際に採用・確認済みの技術スタック
9. **Architecture：システム設計** — モジュール構成、データフロー、状態管理、境界
10. **Development Process：開発工程** — 時系列の設計〜公開工程
11. **Agent Workflow：AIエージェントの活用方法** — コンテキスト管理、レビュー、テスト循環
12. **Design Decisions：技術選定理由** — 主要判断とトレードオフ
13. **Implementation：実装内容** — 確認済み実装のみ（未実装機能は記載禁止）
14. **Testing：検証** — 単体・静的・E2E・実機検証の記録
15. **Results：確認された成果** — 実測・確認できた事実のみ（未確認は「未確認」と明記）
16. **Cost：開発・運用コスト** — 実装時間・トークン消費・削減時間・費用の区分表
17. **Limitations：限界・未解決課題** — OS・ブラウザ・運用制約、残課題
18. **Security：セキュリティ** — データ保存先、PII 有無、CSP、権限分離
19. **Social Impact：社会的意義** — 現場・地域・教育等への意義と再利用性
20. **Next Steps：今後の展望** — 確定済み計画と未確定案を明確に区別
21. **Repository / Demo：ソースコード・デモ** — 公開・確認済み URL とライセンス表記
22. **Related Handbook：関連するハンドブック** — 根拠となる Handbook 文書
23. **References：参考資料** — 確認済み一次資料・公式仕様

## 4. 数値・事実の厳格ルール（ゼロ捏造）

実装時間、AI トークン消費量、削減時間、開発・運用費用などの数値は、必ず以下の 3 区分を明示します。

| 区分 | 記載ルール |
| :--- | :--- |
| **実測値（Measured）** | ログ、タイムスタンプ、請求実績、テスト計測など一次根拠が存在する値のみ。計測条件を併記する。 |
| **推定値（Estimated）** | 根拠となる前提と計算方法を明示できる場合のみ使用し、「推定値」と明記する。 |
| **未計測（Unmeasured）** | ログ未保存や未計測の指標は推測で埋めず、そのまま「未計測」と記載する。 |

根拠のない ROI、誇張された成果、実在しない URL・論文・著者名、未実装機能の記載は厳禁です。

## 5. 画像・メディア・商標・権利チェック

公開承認前に以下を必ず確認してください。

- **配置場所**: 下書き段階の画像は `apps/media/src/assets/` に配置します。`apps/media/public/` はそのまま `dist/` へコピーされるため、**下書き用画像を `public/` に置かないでください**。
- **著作権・ライセンス**: 自作図解、または商用・Web 公開が許可されたライセンス（出典表記要件含む）であることを確認する。
- **個人情報・機密の映り込み**: スクリーンショットに API キー、メールアドレス、個人名、非公開画面が含まれていないことを確認する。
- **商標・製品名**: 第三者の製品名・ロゴ・商標は公式ガイドラインに従い正確に記載する。
- **代替テキスト**: 意味のある画像には必ず説明的な `alt` テキストを付与する（装飾画像は `alt=""`）。

## 6. 人間承認と公開昇格手順

1. AI または執筆者が `status: draft` で PR を作成し、以下を実行する。
   ```bash
   pnpm validate:content
   pnpm build:media
   pnpm validate:links
   pnpm validate:publication
   ```
2. 人間編集者が事実関係・権利関係・トーン・内部リンクをレビューする。
3. 公開を承認する場合、人間編集者が（または明示的承認を得たうえで）Frontmatter を更新する。
   - `status: published`
   - `publishedAt: YYYY-MM-DD`（公開日）
   - `reviewedAt: YYYY-MM-DD`
   - `reviewStatus: approved`
4. 再度 `pnpm check && pnpm validate:content && pnpm build && pnpm validate:links && pnpm validate:publication` を実行し、PR をマージする。

## 7. 訂正ポリシー（Corrections Policy）

公開後に事実誤認、技術仕様の変更、リンク切れ、重要な前提の変化が見つかった場合は、履歴を隠して書き換えるのではなく透明に記録します。

- **誤字脱字・軽微な表現修正**: `updatedAt` の更新のみで対応可。
- **事実関係・数値・技術判断の訂正**:
  1. Frontmatter の `updatedAt` を更新する。
  2. `correctionHistory` 配列に `{ date: "YYYY-MM-DD", summary: "訂正内容の要約" }` を追記する。
  3. 記事本文の該当箇所または末尾に、訂正日と変更点が分かる注記を残す。
  4. 関連するハンドブック文書へ影響がある場合は [handbook-guide.md](handbook-guide.md) に従い同期更新する。
