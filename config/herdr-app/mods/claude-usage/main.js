import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { readTextFile, watchFolder, home, theme, checking, window } from "herdr";

// Claude Code のステータスラインが書き出す使用量（5時間 / 7日のレート制限）を表示する
const dirOf = () => `${home()}/.claude/herdr-usage`;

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

export default class ClaudeUsage extends View {
  init(_props, cx) {
    this.data = null;
    this.load(cx);
    if (checking()) return;
    cx.spawn(async (cx) => {
      for (;;) {
        try { await watchFolder(dirOf()); } catch { return; }
        await this.read();
        cx.notify();
      }
    });
    // 残り時間の表示更新と、フォルダ監視が使えないときの保険
    cx.timer.every(60000, (cx) => { if (window()?.visible !== false) this.load(cx); });
  }

  async read() {
    try {
      const text = await readTextFile(`${dirOf()}/usage.json`);
      this.data = text ? JSON.parse(text.replace(/^﻿/, "")) : null;
    } catch { /* 書き込み途中などは前の値を残す */ }
  }

  load(cx) {
    cx.spawn(async (cx) => { await this.read(); cx.notify(); });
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

  render() {
    const t = theme();
    const rl = this.data?.rate_limits;
    const parts = rl ? [this.meter(t, "5h", rl.five_hour), this.meter(t, "7d", rl.seven_day)].filter(Boolean) : [];
    const stale = this.data?.updated_at && Date.now() - toMs(this.data.updated_at) > 6 * 3600 * 1000;
    return h_flex().id("root").size_full().justify_end().items_center().gap(14).px(12)
      .text_size(11)
      .when(!!stale, (el) => el.opacity(0.55))
      .child(div().text_color(t.muted).child("Claude"))
      .when(parts.length === 0, (el) => el.child(div().text_color(t.dim).child("—")))
      .children(parts);
  }
}
