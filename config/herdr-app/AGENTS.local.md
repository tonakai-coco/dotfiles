# Local setup notes

- Layout `my-main` is a clone of shipped `main`. The 8px `work-bottom` row was
  replaced by a 22px `usage-strip` row: a flex spacer, then `mods/cursor-usage`
  and `mods/claude-usage` packed to the bottom right (Cursor Auto / API beside
  Claude Code 5h / 7d).
- The sidebar uses `mods/sheet-side-plus`, a clone of shipped `sheet-side`
  (all four sidebar blocks in `my-main` point to it). Its `spaces.js` lists each
  space's agents one per line under the space row (status mark, program icon,
  title, time since the last status change; click focuses the pane). Helpers
  `clean`, `age`, `appIcon`, `mark` are exported from its `agents.js` for that.
- Terminal right-click menu: `my-main` sets `"terminal_menu": "menu-plus"`, a clone
  of shipped `menu`. When the selected text is an existing local path (relative
  paths resolve from the pane's folder, then its repo root, then the first
  file/folder in the repo whose path ends with the selection, because agents
  print paths relative to a subfolder; quotes, `:line:col` and `#L12` are
  stripped), it adds: open inside Herdr (file: `file-view` mod pane on the right;
  folder: a terminal there), open with the default app, show in Explorer/Finder,
  copy path. Path logic lives in `mods/menu-plus/path.js`.
- These personal items are symlinks into the dotfiles repo
  (`C:\PROJ\dotfiles\config\herdr-app`, linked by `make link`). Edit them
  there or through the links; don't replace the links with regular files.
- Claude data: `~/.claude/herdr-usage/usage.json`, written when the Claude Code
  status line input has `rate_limits`. Updates only while a session is running.
  The strip dims when the data is older than 6 hours.
  Windows: `~/.claude/statusline-command.ps1` (make-linked from
  `ai/claude/windows/statusline-command.ps1`).
  macOS / Linux: `~/.claude/statusline-command.sh` (from
  `ai/claude/statusline-command.sh`; copy or link into place).
  Shape: `updated_at` (UTC unix seconds), `model` (`model.display_name`),
  `rate_limits` (input object as-is).
- Cursor data (macOS): `~/.cursor/herdr-usage/usage.json`, written by
  `~/.cursor/herdr-usage/write-herdr-usage.sh` (make-linked from
  `ai/cursor/macos/write-herdr-usage.sh`) via LaunchAgent
  `com.tonakai.herdr-cursor-usage` every 5 minutes. Auth is Keychain
  `cursor-access-token`, then Cursor `state.vscdb`. Shape: `updated_at`,
  `auto.used_percentage`, `api.used_percentage`, optional `resets_at`
  (billing cycle end, unix ms). On other OS the Cursor side shows "—".
