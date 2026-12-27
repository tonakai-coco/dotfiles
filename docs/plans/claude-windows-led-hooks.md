# Claude Code（Windows）の LED 状態表示フックとプラグインの追加

## 目的

Claude Code の状態（待機・実行中・承認待ち・完了・エラー）を、シリアル接続した AtomS3 Lite の LED で確認できるようにする。
あわせて、Windows で利用中のプラグイン設定と LazyVim の状態ファイルを dotfiles に反映する。

## 変更ファイル

| ファイル | 内容 |
|---------|------|
| `ai/claude/windows/settings.json` | `~/.claude/led.sh` を呼ぶ非同期フックを追加。`pstack` と `mattpocock-skills` を有効化し、`cursor-plugins` マーケットプレイスを追加 |
| `config/nvim/lazyvim.json` | LazyVim が記録する `doc/news.txt` の既読位置を更新 |

## フックと LED 状態の対応

| イベント | 引数 |
|---------|------|
| `SessionStart` `SessionEnd` `PermissionDenied` | `idle` |
| `UserPromptSubmit` `PreToolUse` `PostToolUse` `PostToolUseFailure` | `tool` |
| `PermissionRequest` | `wait` |
| `Stop` | `done` |
| `StopFailure` | `err` |

## 前提

`led.sh` と `led_send.py` は dotfiles の管理対象外。使う端末では両方を `~/.claude/` に手動で配置する。

## 対象 OS

- Claude Code の設定は Windows のみ。macOS / Linux 用の `ai/claude/settings.json` は変更しない。
- `config/nvim/` は全 OS 共通だが、既読位置の記録だけで動作は変わらない。

## 検証

- `jq empty` で両方の JSON の構文を確認
- `make check` / `make status` を実行
- `gitleaks` でステージ済み差分を検査
