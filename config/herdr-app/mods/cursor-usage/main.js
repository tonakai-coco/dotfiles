import { View, div } from "gpui-kit";
import { h_flex } from "gpui-base";
import { readTextFile, watchFolder, home, theme, checking, window } from "herdr";

// macOS writer (~/.cursor/herdr-usage/write-herdr-usage.sh) が書く Auto / API 使用率を表示する
const dirOf = () => `${home()}/.cursor/herdr-usage`;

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

export default class CursorUsage extends View {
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
    cx.timer.every(60000, (cx) => { if (window()?.visible !== false) this.load(cx); });
  }

  async read() {
    try {
      const text = await readTextFile(`${dirOf()}/usage.json`);
      this.data = text ? JSON.parse(text.replace(/^﻿/, "")) : null;
    } catch { /* keep previous */ }
  }

  load(cx) {
    cx.spawn(async (cx) => { await this.read(); cx.notify(); });
  }

  meter(t, label, lim) {
    if (!lim || lim.used_percentage == null) return null;
    const pct = Math.round(lim.used_percentage);
    const color = pct >= 90 ? t.blocked : pct >= 70 ? t.done : t.working;
    return h_flex().gap(5).items_center()
      .child(div().text_color(t.dim).child(label))
      .child(div().w(44).h(5).rounded(3).bg(t.border)
        .child(div().h_full().w(Math.max(2, Math.min(44, 44 * pct / 100))).rounded(3).bg(color)))
      .child(div().text_color(t.foreground).child(`${pct}%`));
  }

  render() {
    const t = theme();
    const parts = this.data
      ? [this.meter(t, "Auto", this.data.auto), this.meter(t, "API", this.data.api)].filter(Boolean)
      : [];
    const resets = untilText(toMs(this.data?.resets_at));
    const stale = this.data?.updated_at && Date.now() - toMs(this.data.updated_at) > 6 * 3600 * 1000;
    return h_flex().id("root").size_full().justify_end().items_center().gap(14).pl(12).pr(8)
      .text_size(11)
      .when(!!stale, (el) => el.opacity(0.55))
      .child(div().text_color(t.muted).child("Cursor"))
      .when(parts.length === 0, (el) => el.child(div().text_color(t.dim).child("—")))
      .children(parts)
      .when(!!resets && parts.length > 0, (el) => el.child(div().text_color(t.dim).child(`↻${resets}`)));
  }
}
