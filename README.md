# dotfiles

個人用の設定ファイル管理リポジトリです。

## 前提条件

### macOS

```bash
# Xcode Command Line Tools をインストール（make が含まれる）
xcode-select --install
```

### Linux (Ubuntu/Debian)

```bash
sudo apt install make
```

### Windows

以下のいずれかの方法で `make` を使えるようにしてください。

**方法1: Scoop（推奨）**
```powershell
scoop install make
```

**方法2: Chocolatey**
```powershell
choco install make
```

**方法3: Git Bash / WSL を使う**
Git Bash または WSL 内で実行すれば `make` が使えます。

## 使い方

### シンボリックリンクの作成

```bash
# OS を自動判定してリンク作成
make link

# 既存ファイルがある場合は強制上書き
make link FORCE=1
```

### その他のコマンド

```bash
make help      # ヘルプ表示
make status    # 現在のリンク状態を確認
make check     # OS検出結果を確認
make unlink    # リンクを削除
```

## 秘密情報の検査（gitleaks）

commit 時に、ステージした差分を gitleaks で検査します。秘密情報らしい文字列があると commit は止まります。

新しい Mac では、クローン後に次を実行してください。

```bash
brew install gitleaks
git config core.hooksPath .githooks
```

mise で CI と同じ 8.30.1 を入れる場合は、`brew install` の代わりに次を実行します。

```bash
mise use -g gitleaks@8.30.1
git config core.hooksPath .githooks
```

`gitleaks` が PATH に無い状態でフックが有効だと、commit は中止されます。

## 管理対象

| 設定 | パス | 対象OS |
|------|------|--------|
| Neovim | `~/.config/nvim` (Windows: `$LOCALAPPDATA/nvim`) | macOS / Linux / Windows |
| WezTerm | `~/.config/wezterm` | 全OS |
| Herdr app | `~/.config/herdr-app` の個人用レイアウト・モッド・メモ（項目ごと） | 全OS |
| fish | `~/.config/fish` | macOS |
| tmux | `~/.config/tmux` | macOS / Linux |
| AeroSpace | `~/.config/aerospace` | macOS |
| Karabiner | `~/.config/karabiner` | macOS |
| PowerShell | `~/.config/powershell` | Windows |
| AutoHotkey | `~/.config/autohotkey` | Windows |
| ubuntu_nvim | `~/.config/ubuntu_nvim` | Linux |

## AIツール設定の管理

**AIツール（Claude、Codex、Copilot）の設定は、これまでの自動シンボリックリンク管理から除外され、各端末で手動管理するよう変更しました。**

- `ai/` ディレクトリに各ツールのサンプル設定ファイルが残っています。
- 必要な設定は `ai/` 配下から自分のホームディレクトリ（例: `~/.codex/`, `~/.claude/`, `~/.copilot/`）へ手動でコピーしてください。
- 既に作成されているシンボリックリンクは自動で通常ファイルに変換されません。既存リンクを削除し、手動でコピーしたファイルに置き換える必要があります。
- 既存の AI 設定リンクを通常ファイルへ移行する手順（対象ごとに実施）:
  1. 対象がシンボリックリンクであることと、その参照先を確認します。参照先が存在しない場合は、復元する内容を確保してから進めてください。
  2. リンク先の現在の内容を、ホーム内の別のバックアップ先へ実体としてコピーします。ファイルは内容と実行権限、ディレクトリは配下の内容も保持し、バックアップを読み戻して確認します。
  3. 確認した対象のシンボリックリンクだけを削除します。リンク先の実体は削除しません。`make unlink` は他の設定リンクも削除するため、この移行には使いません。
  4. バックアップから元の配置先へ通常ファイル（ディレクトリの場合は通常ディレクトリ）として復元し、シンボリックリンクでないこと、内容と必要な実行権限が一致することを確認します。
  5. ツールの動作を確認し、バックアップは確認が済むまで保持してください。

新規配置では対象OSのファイルを選び、既存設定を上書きせず個別にコピーしてください。ClaudeとCodexはmacOS・Linux用がそれぞれ `ai/claude/` と `ai/codex/`、Windows用が各ディレクトリの `windows/` 配下にあります。Copilotの設定はWindows用です。既存リンクの移行ではサンプルへ戻さず、上記の手順で現在の内容を保持してください。

## ディレクトリ構成

```
dotfiles/
├── Makefile          # シンボリックリンク管理
├── README.md
├── config/
│   ├── nvim/         # Neovim 設定
│   ├── wezterm/      # WezTerm 設定
│   ├── herdr-app/    # Herdr app の個人用レイアウトとモッド
│   ├── fish/         # fish shell 設定
│   ├── tmux/         # tmux 設定
│   ├── aerospace/    # AeroSpace 設定 (macOS)
│   ├── karabiner/    # Karabiner 設定 (macOS)
│   ├── powershell/   # PowerShell 設定 (Windows)
│   ├── autohotkey/   # AutoHotkey 設定 (Windows)
│   └── ubuntu_nvim/  # Ubuntu用 Neovim 設定
├── ai/
│   ├── claude/
│   │   ├── settings.json
│   │   └── statusline-command.sh
│   ├── codex/
│   │   └── hooks.json
│   └── copilot/
│       ├── agents/
│       └── hooks/notify.json
└── ...
```
