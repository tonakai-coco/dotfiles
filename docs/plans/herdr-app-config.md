# Herdr app の個人設定を dotfiles で管理する

## 背景

Herdr app に次の個人設定を追加した。別の環境へ持っていけるよう dotfiles で管理する。

- 右下に Claude Code の使用量（5h / 7d のレート制限）を出す `claude-usage` モッド
- 各スペースの下にエージェントを1行ずつ出す `sheet-side-plus` モッド（標準 `sheet-side` の複製）
- 上の2つを使うレイアウト `my-main`（標準 `main` の複製）
- エージェント向けの構成メモ `AGENTS.local.md`
- ターミナルの右クリックメニュー `menu-plus`（標準 `menu` の複製）。選択中の文字列が存在するパスなら「Herdr の中で開く」「既定のアプリで開く」「エクスプローラー（Finder）で表示」「パスをコピー」を出す
- 「Herdr の中で開く」でファイルを読み取り専用で表示する `file-view` モッド

## 対象 OS・ディレクトリ

- 全 OS（Herdr app は macOS / Linux / Windows で動く）
- `config/herdr-app/`、`Makefile`、`README.md`、`AGENTS.md`、`config/AGENTS.md`
- 使用量 `~/.claude/herdr-usage/usage.json` の書き出し
  - Windows: `ai/claude/windows/statusline-command.ps1`
  - macOS / Linux: `ai/claude/statusline-command.sh`

## 変更内容

- `config/herdr-app/` に `layouts/my-main.json`、`mods/claude-usage/`、`mods/sheet-side-plus/`、`AGENTS.local.md` を置く
- `~/.config/herdr-app` には Herdr 自身が書くファイル（`view.json`、`shared.json`、同梱モッドなど）があるため、ディレクトリ全体ではなく `HERDR_APP_ITEMS` の項目ごとにリンクする
- `make link` / `make unlink` / `make status` の全 OS に Herdr app の項目を追加する
- Herdr が起動のたびに書き直す `gpui-kit.d.ts`、`jsconfig.json` は `config/herdr-app/.gitignore` で除外する
- `ai/claude/statusline-command.sh` は、入力に `rate_limits` があるとき `~/.claude/herdr-usage/usage.json` を書く
  - 項目は `updated_at`（UTC の UNIX 秒）、`model`（入力の `display_name`）、`rate_limits`（入力のオブジェクトをそのまま）
  - 一時ファイルに書いてから rename する
  - 書き出しに失敗してもステータスラインの標準出力は変えない
- Windows の `statusline-command.ps1` も同じファイルを書く

## 対象外

- `settings.json` の `layouts.my-main`（Herdr が書き換えるためリンクしない。移行先の Settings > Look で選び直す）

## 検証

- `make check`、`make status`（Herdr app の項目が `[LINK]`）
- `make _link-herdr-app-files` の再実行で各項目が `[OK]`（冪等）
- `herdr-app check` で両モッドが通る。`my-main` に切り替えて `herdr-app status` にエラーが無い
- 画面で右下の使用量とスペース下のエージェント行が表示されることを確認
- `menu-plus` のパス解釈（引用符・行番号・`/c/...`・`~`・相対パス・URL 除外）を Node で確認。存在判定の PowerShell をファイル・フォルダ・存在しないパスで確認
- `HOME` を一時ディレクトリにして `statusline-command.sh` に `rate_limits` 付き JSON を流し、`usage.json` の形とステータスライン stdout を確認する
