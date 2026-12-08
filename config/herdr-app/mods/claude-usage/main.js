import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { readTextFile, watchFolder, home, theme, checking, window } from "herdr";

// Right-bottom strip: Cursor Auto/API (macOS writer) + Claude Code 5h/7d
const claudeDir = () => `${home()}/.claude/herdr-usage`;
const cursorDir = () => `${home()}/.cursor/herdr-usage`;

function toMs(v) {
  if (v == null) return null;
  if (typeof v === "number") return v < 1e12 ? v * 1000 : v;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
}

function untilText(ms) {
  if (ms == null) return "";
  let m = Math.max(0, Math.round((ms - Date.now()) / 60000));
  const d = Math.floor(m / 1440); m -= d * 1440;
  const h = Math.floor(m / 60); m -= h * 60;
  if (d > 0) return `${d}d${h}h`;
  if (h > 0) return `${h}h${String(m).padStart(2, "0")}m`;
  return `${m}m`;
}

function isStale(updatedAt) {
  return !!updatedAt && Date.now() - toMs(updatedAt) > 6 * 3600 * 1000;
}

export default class ClaudeUsage extends View {
  init(_props, cx) {
    this.claude = null;
    this.cursor = null;
    this.load(cx);
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        try { await watchFolder(claudeDir()); } catch { return; }
        await this.readClaude();
        cx.notify();
      }
    });
    cx.spawn(async (cx) => {
      for (;;) {
        try { await watchFolder(cursorDir()); } catch { return; }
        await this.readCursor();
        cx.notify();
      }
    });
    cx.timer.every(60000, (cx) => { if (window()?.visible !== false) this.load(cx); });
  }

  async readClaude() {
    try {
      const text = await readTextFile(`${claudeDir()}/usage.json`);
      this.claude = text ? JSON.parse(text.replace(/^﻿/, "")) : null;
    } catch { /* keep previous */ }
  }

  async readCursor() {
    try {
      const text = await readTextFile(`${cursorDir()}/usage.json`);
      this.cursor = text ? JSON.parse(text.replace(/^﻿/, "")) : null;
    } catch { /* keep previous */ }
  }

  load(cx) {
    cx.spawn(async (cx) => {
      await Promise.all([this.readClaude(), this.readCursor()]);
      cx.notify();
    });
  }

  meter(t, label, lim) {
    if (!lim || lim.used_percentage == null) return null;
    const pct = Math.round(lim.used_percentage);
    const color = pct >= 90 ? t.blocked : pct >= 70 ? t.done : t.working;
    const resets = untilText(toMs(lim.resets_at));
    return h_flex().gap(5).items_center()
      .child(div().text_color(t.dim).child(label))
      .child(div().w(44).h(5).rounded(3).bg(t.border)
        .child(div().h_full().w(Math.max(2, Math.min(44, 44 * pct / 100))).rounded(3).bg(color)))
      .child(div().text_color(t.foreground).child(`${pct}%`))
      .when(!!resets, (el) => el.child(div().text_color(t.dim).child(`↻${resets}`)));
  }

  group(t, title, meters, resetsAt, stale) {
    const parts = meters.filter(Boolean);
    const resets = untilText(toMs(resetsAt));
    return h_flex().gap(14).items_center()
      .when(!!stale, (el) => el.opacity(0.55))
      .child(div().text_color(t.muted).child(title))
      .when(parts.length === 0, (el) => el.child(div().text_color(t.dim).child("—")))
      .children(parts)
      .when(!!resets && parts.length > 0, (el) => el.child(div().text_color(t.dim).child(`↻${resets}`)));
  }

  render() {
    const t = theme();
    const rl = this.claude?.rate_limits;
    const claudeMeters = rl
      ? [this.meter(t, "5h", rl.five_hour), this.meter(t, "7d", rl.seven_day)]
      : [];
    const cursorMeters = [
      this.meter(t, "Auto", this.cursor?.auto),
      this.meter(t, "API", this.cursor?.api),
    ];
    return h_flex().id("root").size_full().justify_end().items_center().gap(18).px(12)
      .text_size(11)
      .child(this.group(t, "Cursor", cursorMeters, this.cursor?.resets_at, isStale(this.cursor?.updated_at)))
      .child(this.group(t, "Claude", claudeMeters, null, isStale(this.claude?.updated_at)));
  }
}
