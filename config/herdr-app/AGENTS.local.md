# Local setup notes

- Layout `my-main` is a clone of shipped `main`. The 8px `work-bottom` row was
  replaced by a 22px block `claude-usage` (mod `mods/claude-usage`), which shows
  Claude Code's 5h / 7d rate-limit usage at the bottom right.
- The sidebar uses `mods/sheet-side-plus`, a clone of shipped `sheet-side`
  (all four sidebar blocks in `my-main` point to it). Its `spaces.js` lists each
  space's agents one per line under the space row (status mark, program icon,
  title, time since the last status change; click focuses the pane). Helpers
  `clean`, `age`, `appIcon`, `mark` are exported from its `agents.js` for that.
- These personal items are symlinks into the dotfiles repo
  (`C:\PROJ\dotfiles\config\herdr-app`, linked by `make link`). Edit them
  there or through the links; don't replace the links with regular files.
- Data source: `~/.claude/herdr-usage/usage.json`, written by the Claude Code
  status line script (`~/.claude/statusline-command.ps1`, a symlink to
  `C:\PROJ\dotfiles\ai\claude\windows\statusline-command.ps1`) from the
  `rate_limits` field of its input. It updates only while a Claude Code session
  is running; the strip dims when the data is older than 6 hours.
