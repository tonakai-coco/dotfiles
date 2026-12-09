# Mac Herdr に Cursor 使用量を出す

## 背景

Mac では Claude Code より Cursor（xAI/Grok を含む Cursor サブスク）を主に使う。
既存の Claude 使用量ストリップはそのまま残し、右下に Cursor の Auto / API 使用率も出す。

## 対象 OS・ディレクトリ

- macOS のみ（書き出しと LaunchAgent）
- `ai/cursor/macos/`、`config/herdr-app/`、`Makefile`、`ai/README.md`
- レイアウト `my-main` は全 OS 共通。Windows / Linux では Cursor 側が「—」になるだけ

## 変更内容

- `ai/cursor/macos/write-herdr-usage.sh` が Dashboard API から Auto / API % を取り、`~/.cursor/herdr-usage/usage.json` に書く
- LaunchAgent（5 分間隔）で writer を定期実行する
- `mods/cursor-usage` が上記 JSON を表示する
- `layouts/my-main.json` 下端を Cursor | Claude の 22px row にする

## 検証

- writer 手動実行で `usage.json` の形を確認
- `make link`（macOS）後に Herdr 項目と LaunchAgent が `[LINK]`
- Herdr で `my-main` を開き、右下に両方が並ぶこと
