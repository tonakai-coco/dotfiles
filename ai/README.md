# ai/

AI エージェントツールの設定ファイルを管理するディレクトリです。

スキル本体は `*/ai-plugins` で管理します。このリポジトリにはスキルを重複して保持せず、必要なプロジェクトへ手動でコピーします。

## ディレクトリ構成

```
ai/
├── claude/
│   ├── settings.json                # Claude Code ユーザー設定（macOS / Linux）
│   ├── statusline-command.sh        # ステータスライン表示スクリプト（macOS / Linux）
│   └── windows/
│       ├── keybindings.json         # Claude Code キーバインド（Windows）
│       ├── settings.json            # Claude Code ユーザー設定（Windows）
│       └── statusline-command.ps1   # ステータスライン表示スクリプト（Windows / pwsh）
├── cursor/
│   └── macos/
│       ├── write-herdr-usage.sh                 # Herdr 向け Cursor 使用量の書き出し
│       └── com.tonakai.herdr-cursor-usage.plist # 5 分間隔の LaunchAgent
├── codex/
│   ├── hooks.json                   # Codex CLI の通知フック（macOS / Linux）
│   └── windows/
│       └── hooks.json               # Codex CLI の通知フック（Windows）
└── copilot/
    ├── agents/                      # GitHub Copilot カスタムエージェント
    └── hooks/
        └── notify.json              # GitHub Copilot の通知フック（Windows）
```

## 設定ファイルのリンク管理

| dotfiles ソース                            | リンク先                           | 対応OS        |
| ------------------------------------------ | ---------------------------------- | ------------- |
| `ai/claude/settings.json`                  | `~/.claude/settings.json`          | macOS / Linux |
| `ai/claude/statusline-command.sh`          | `~/.claude/statusline-command.sh`  | macOS / Linux |
| `ai/claude/windows/keybindings.json`       | `~/.claude/keybindings.json`       | Windows       |
| `ai/claude/windows/settings.json`          | `~/.claude/settings.json`          | Windows       |
| `ai/claude/windows/statusline-command.ps1` | `~/.claude/statusline-command.ps1` | Windows       |
| `ai/cursor/macos/write-herdr-usage.sh`     | `~/.cursor/herdr-usage/write-herdr-usage.sh` | macOS |
| `ai/cursor/macos/com.tonakai.herdr-cursor-usage.plist` | `~/Library/LaunchAgents/com.tonakai.herdr-cursor-usage.plist` | macOS |
| `ai/codex/hooks.json`                      | `~/.codex/hooks.json`              | macOS / Linux |
| `ai/codex/windows/hooks.json`              | `~/.codex/hooks.json`              | Windows       |
| `ai/copilot/agents/`                       | `~/.copilot/agents/`               | Windows       |
| `ai/copilot/hooks/notify.json`             | `~/.copilot/hooks/notify.json`     | Windows       |

Windows の Claude Code 設定（`ai/claude/windows/` の3ファイル）と、macOS の Cursor Herdr 使用量 writer / LaunchAgent は `make link` でシンボリックリンクします。既存の通常ファイルを置き換えるときは `make link FORCE=1` を使います。それ以外の非スキル設定・フックは手動でコピーします。スキルについてはMakefileからリンクせず、`*/ai-plugins` のplugin内スキルを必要なプロジェクトへ手動でコピーします。

## 除外ファイル

以下は機密・自動生成のため管理しない:

- 認証情報（`auth.json`, `oauth_creds.json` 等）
- セッションデータ・キャッシュ
- `~/.codex/rules/default.rules`（過去の承認操作を自動蓄積したファイル）
- `~/.claude/skills/*.skill`（スキルディレクトリの自動生成バイナリ）
- `~/.claude/history.jsonl`, `~/.claude/stats-cache.json`（自動生成データ）
- `~/.claude/CLAUDE.md`（プロジェクト固有の指示ファイル）

## スキルを追加・利用する場合

1. `*/ai-plugins/plugins/<plugin-name>/skills/<skill-name>/` を更新する
2. 必要なプロジェクトへスキルディレクトリを手動でコピーする
3. 対象プロジェクト側でスキルが読み込まれることを確認する
