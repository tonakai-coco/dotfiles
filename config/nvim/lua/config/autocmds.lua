-- Autocmds are automatically loaded on the VeryLazy event
-- Default autocmds that are always set: https://github.com/LazyVim/LazyVim/blob/main/lua/lazyvim/config/autocmds.lua
-- Add any additional autocmds here

-- LazyVim enables English spell for markdown/text; Japanese docs get noisy underlines.
-- Keep wrap, but turn spell off. Toggle temporarily with <leader>us if needed.
vim.api.nvim_create_autocmd("FileType", {
  group = vim.api.nvim_create_augroup("lazyvim_wrap_spell", { clear = true }),
  pattern = { "text", "plaintex", "typst", "gitcommit", "markdown" },
  callback = function()
    vim.opt_local.wrap = true
    vim.opt_local.spell = false
  end,
})

-- Turn off paste mode when leaving insert
vim.api.nvim_create_autocmd("InsertLeave", {
  pattern = "*",
  command = "set nopaste",
})

vim.cmd([[
  augroup MarkdownAutoList
    autocmd!
    autocmd FileType markdown setlocal formatoptions-=c formatoptions+=jro
    autocmd FileType markdown setlocal comments=b:*,b:-,b:+,b:1.,nb:>
  augroup END
]])
