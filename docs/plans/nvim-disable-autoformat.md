# Neovim の保存時自動フォーマットを無効化する

## 目的

ファイル保存時に LazyVim (conform.nvim) の自動フォーマットが走るのを止める。

## 対象

- OS: 全 OS 共通
- ファイル: `config/nvim/lua/config/options.lua`

## 方針

- LazyVim 標準のグローバルフラグ `vim.g.autoformat = false` を設定する。
- 手動フォーマット (`<leader>cf`) は引き続き利用できる。
- 一時的に有効化したい場合は `<leader>uf` / `<leader>uF` で切り替えられる。

## 検証

- `nvim --headless` で設定を読み込み、`vim.g.autoformat` が `false` であることを確認する。
