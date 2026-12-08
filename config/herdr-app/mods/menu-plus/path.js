// ターミナルで選択した文字列をファイルパスとして解釈し、開く・表示する・コピーする。
// 対象はこのコンピューターのターミナルだけ（別マシンのパスは開けないため）。

import { exec, home, panes, terminals, terminalRows, window, notify } from "herdr";

const isWindows = () => window()?.platform === "windows";

// 選択範囲の文字列。行をまたぐ選択は折り返しならそのままつなぎ、改行なら改行を入れる。
export function selectedText(terminal) {
  const sel = terminals().find((t) => t.address === terminal)?.selection;
  if (!sel) return null;
  let [a, b] = [sel.start, sel.end];
  if (b.row < a.row || (b.row === a.row && b.col < a.col)) [a, b] = [b, a];
  if (b.row - a.row > 8) return null; // パスにしては長すぎる
  const read = terminalRows(terminal, a.row, b.row - a.row + 1);
  if (!read) return null;
  let out = "";
  read.rows.forEach((row, i) => {
    const r = a.row + i;
    let col = 0;
    for (const cell of row.cells) {
      const inside = (r > a.row || col >= a.col) && (r < b.row || col <= b.col);
      if (inside) out += cell.text || " ";
      col += cell.wide ? 2 : 1;
    }
    if (r < b.row && !row.wrapped) out += "\n";
  });
  return out;
}

// 選択文字列からパスを取り出す。引用符・括弧・行番号（:12:3、#L12）を外す。
export function cleanPath(text) {
  let s = (text ?? "").trim();
  if (!s || s.includes("\n") || s.length > 1024) return null;
  s = s.replace(/^[`'"“‘(<\[]+/, "").replace(/[`'"”’)>\],;。、]+$/, "");
  s = s.replace(/^file:\/\/\/?/i, "");
  s = s.replace(/#L\d+(?:-L?\d+)?$/, "").replace(/(:\d+){1,2}$/, "");
  if (!s || /^[a-z][a-z0-9+.-]*:\/\//i.test(s)) return null; // URL は対象外
  return s;
}

// 端末のいまのフォルダを基準に絶対パスへ。Windows では Git Bash 形式（/c/...）も直す。
export function absolute(path, cwd) {
  const win = isWindows();
  let p = path;
  if (p === "~" || p.startsWith("~/") || p.startsWith("~\\")) p = home() + p.slice(1);
  if (win) {
    const m = /^\/([a-zA-Z])(\/.*)?$/.exec(p);
    if (m) p = `${m[1].toUpperCase()}:${m[2] ?? "/"}`;
  }
  const abs = win ? /^[a-zA-Z]:[\\/]|^\\\\/.test(p) : p.startsWith("/");
  if (!abs) {
    if (!cwd) return null;
    p = `${cwd.replace(/[\\/]+$/, "")}/${p.replace(/^\.[\\/]/, "")}`;
  }
  return win ? p.replace(/\//g, "\\") : p;
}

// "file" | "dir" | null（存在しない）
export async function kindOf(path) {
  if (isWindows()) {
    const q = path.replace(/['‘’‚‛]/g, "$&$&");
    const r = await exec("powershell", ["-NoProfile", "-Command",
      "& { param($p) if (Test-Path -LiteralPath $p -PathType Container) { 'dir' } elseif (Test-Path -LiteralPath $p -PathType Leaf) { 'file' } } '" + q + "'"], { timeout: 10000 });
    const out = r.stdout.trim();
    return out === "dir" || out === "file" ? out : null;
  }
  const r = await exec("sh", ["-c", 'if [ -d "$1" ]; then echo dir; elif [ -e "$1" ]; then echo file; fi', "kind", path], { timeout: 10000 });
  const out = r.stdout.trim();
  return out === "dir" || out === "file" ? out : null;
}

// 右クリックされたターミナルの選択文字列を、存在するパスとして解決する。
export async function resolveSelection(target) {
  if (!target?.terminal || target.terminal.includes("/")) return null; // 別マシン
  const raw = cleanPath(selectedText(target.terminal));
  if (!raw) return null;
  const pane = panes().find((p) => p.pane === target.pane);
  const cwd = pane?.cwd ?? terminals().find((t) => t.address === target.terminal)?.cwd ?? null;
  const fixed = absolute(raw, null);
  if (fixed) {
    const kind = await kindOf(fixed).catch(() => null);
    return kind ? { path: fixed, kind } : null;
  }
  if (!cwd) return null;
  // 相対パスは、端末のいまのフォルダ、そのリポジトリのルートの順に探す
  const top = await exec("git", ["rev-parse", "--show-toplevel"], { cwd, timeout: 5000 }).catch(() => null);
  const root = top?.code === 0 && top.stdout.trim() ? absolute(top.stdout.trim(), null) ?? cwd : cwd;
  for (const base of [...new Set([cwd, root])]) {
    const path = absolute(raw, base);
    const kind = path && await kindOf(path).catch(() => null);
    if (kind) return { path, kind };
  }
  // エージェントはサブフォルダを基準にしたパスを出すことがある。リポジトリの中から末尾が一致するものを探す
  return findBySuffix(root, raw).catch(() => null);
}

// base の下で、末尾が suffix と一致するファイル・フォルダ（node_modules と .git は除く）。最初の1つ
async function findBySuffix(base, suffix) {
  const parts = suffix.split(/[\\/]+/).filter((s) => s && s !== ".");
  const name = parts.at(-1);
  if (!name || parts.includes("..")) return null;
  if (isWindows()) {
    const tail = "\\" + parts.join("\\");
    const q = (s) => "'" + s.replace(/['‘’‚‛]/g, "$&$&") + "'";
    const r = await exec("powershell", ["-NoProfile", "-Command",
      "[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false); & { param($b, $n, $s) " +
      "Get-ChildItem -LiteralPath $b -Recurse -Filter $n -ErrorAction SilentlyContinue | " +
      "Where-Object { $_.FullName -notlike '*\\node_modules\\*' -and $_.FullName -notlike '*\\.git\\*' -and $_.FullName.EndsWith($s, [StringComparison]::OrdinalIgnoreCase) } | " +
      "Select-Object -First 1 | ForEach-Object { $(if ($_.PSIsContainer) { 'dir' } else { 'file' }) + [char]9 + $_.FullName } } " +
      [base, name, tail].map(q).join(" ")], { timeout: 8000 });
    const [kind, path] = r.stdout.trim().split("\t");
    return path && (kind === "dir" || kind === "file") ? { path, kind } : null;
  }
  const tail = "/" + parts.join("/");
  const r = await exec("sh", ["-c",
    'find "$1" \\( -name node_modules -o -name .git \\) -prune -o -name "$2" -print 2>/dev/null | while IFS= read -r p; do case "$p" in *"$3") if [ -d "$p" ]; then printf "dir\\t%s\\n" "$p"; else printf "file\\t%s\\n" "$p"; fi; break;; esac; done',
    "find", base, name, tail], { timeout: 8000 });
  const [kind, path] = r.stdout.trim().split("\n")[0].split("\t");
  return path && (kind === "dir" || kind === "file") ? { path, kind } : null;
}

const fail = (title, e) => notify({ title, body: String(e?.message ?? e ?? ""), level: "error" });

// 既定のアプリで開く（フォルダはファイルマネージャーで開く）
export async function openDefault(path) {
  const platform = window()?.platform;
  try {
    if (platform === "windows") await exec("explorer", [path]); // explorer は成功しても 1 を返す
    else if (platform === "macos") await exec("open", [path]);
    else await exec("xdg-open", [path]);
  } catch (e) { fail("開けませんでした", e); }
}

// ファイルマネージャーで場所を表示する
export async function reveal(path, kind) {
  const platform = window()?.platform;
  try {
    if (platform === "windows") await exec("explorer", [kind === "dir" ? path : `/select,${path}`]);
    else if (platform === "macos") await exec("open", ["-R", path]);
    else await exec("xdg-open", [kind === "dir" ? path : path.replace(/\/[^/]*$/, "") || "/"]);
  } catch (e) { fail("表示できませんでした", e); }
}

export const revealLabel = () => {
  const platform = window()?.platform;
  return platform === "windows" ? "エクスプローラーで表示" : platform === "macos" ? "Finder で表示" : "フォルダーで表示";
};
