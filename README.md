# DugoutTools (`yatti3g-byte.github.io`)

**「野球の小さな不便を、便利なツールで解決。」**

少年野球の選手・保護者・指導者向けのブラウザ完結型ツール群 **DugoutTools** のブランドポータルおよび統合ソースリポジトリです。

- **ポータルURL**: https://yatti3g-byte.github.io/

---

## 収録アプリ一覧（全10アプリ）

※FormNoteの日本語・英語・スペイン語版を別々に数えた数です。DUGOUTTOOLS.md §2の台帳では8アプリです。

| アプリ名 | ジャンル | 対象 | 概要 | 公開URL | ディレクトリ |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TapScore** | 試合記録 | 保護者・指導者 | 試合記録をチームの資産にし、選手データや分析に活用 | https://yatti3g-byte.github.io/TapScore/ | `TapScore/` |
| **TapScorebook** | スコア学習 | 初心者・保護者 | スコア記号や記入方法（早稲田式・慶應式）を学ぶ | https://yatti3g-byte.github.io/TapScorebook/ | `TapScorebook/` |
| **PitchCount** | 投球数管理 | 指導者・保護者 | 実際の投球数を記録し、上限超過時も履歴を管理 | https://yatti3g-byte.github.io/PitchCount/ | `PitchCount/` |
| **FormNote（日本語）** | フォーム分析 | 選手・保護者・指導者 | 動画を比較し、フォーム確認やAI相談に活用 | https://yatti3g-byte.github.io/form-note/ | `form-note/` |
| **FormNote English** | フォーム分析 | 英語圏ユーザー | 英語でフォーム比較・確認を支援 | https://yatti3g-byte.github.io/form-note-en/ | `form-note-en/` |
| **FormNote Español** | フォーム分析 | スペイン語圏ユーザー | スペイン語でフォーム比較・確認を支援 | https://yatti3g-byte.github.io/form-note-es/ | `form-note-es/` |
| **ShotFind** | 写真検索 | 保護者 | チーム写真から子どもの写真を素早く探す | https://yatti3g-byte.github.io/ShotFind/ | `ShotFind/` |
| **CoachSync** | 練習計画 | 指導者 | 練習メニュー・時間配分・グループ編成を整理 | https://yatti3g-byte.github.io/CoachSync/ | `CoachSync/` |
| **BaseballDecode** | 用語辞典 | 選手・保護者・指導者 | 指導の言葉を、体の動き・図・今日やる練習に訳す | https://yatti3g-byte.github.io/BaseballDecode/ | `BaseballDecode/` |
| **PlayRead** | 判断の練習 | 選手・保護者・指導者 | 守備・走塁・配球の場面で判断を選び、結果と理由を見る | https://yatti3g-byte.github.io/PlayRead/ | `PlayRead/` |

---

## 設計・運用方針

- **登録不要・インストール不要**: URLを開くだけですぐに利用可能
- **プライバシー重視**: サーバー送信・Cookie・外部トラッキングなし（データは端末の `localStorage` に保存）
- **構成**: 静的ファイル（Vanilla HTML / CSS / JavaScript / SVG）を中心に軽量構築
- **管理メモ**: 旧専用リポジトリ（アーカイブ済み）が存在するアプリも、現行の公開ソースは本リポジトリ配下で一元管理しています。

---

## 関連ブランド・別リポジトリ

- **StudyDesk**（英語学習アプリ群: ThinkTrace / ThreeStep / WordSphere / WordNexus）
  - リポジトリ: https://github.com/yatti3g-byte/ThinkTrace
  - 公開URL: https://yatti3g-byte.github.io/ThinkTrace/
- **GeoDrill**（世界地理学習）
  - リポジトリ: https://github.com/yatti3g-byte/GeoDrill
  - 公開URL: https://yatti3g-byte.github.io/GeoDrill/
- **TapRhythm**（タップ中心の習慣記録）
  - リポジトリ: https://github.com/yatti3g-byte/TapRhythm
  - 公開URL: https://yatti3g-byte.github.io/TapRhythm/
- **Password Game**（日本語ルール追加型パズル）
  - リポジトリ: https://github.com/yatti3g-byte/password-game
  - 公開URL: https://yatti3g-byte.github.io/password-game/
- **そのお金、使い切れ**（約12.7兆円の使い道シミュレーション）
  - リポジトリ: https://github.com/yatti3g-byte/tsukaikire
  - 公開URL: https://yatti3g-byte.github.io/tsukaikire/
