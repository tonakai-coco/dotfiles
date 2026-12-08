// 1つのファイルを読み取り専用で表示するペイン。props: { file: 絶対パス }
// メニュー（menu-plus）の「Herdr の中で開く」から開く。
import { View, div, svg } from "gpui-kit";
import { v_flex, h_flex, Editor, EditorState } from "gpui-base";
import { props, readTextFile, theme, settings } from "herdr";

const LANG = { ts: "js", tsx: "js", mts: "js", cts: "js", jsx: "js", mjs: "js", cjs: "js", toml: "yaml", yml: "yaml",
  jsonc: "json", svelte: "html", vue: "html", md: "markdown", ps1: "bash", sh: "bash", txt: "text" };
const LIMIT = 400000;

const baseName = (p) => p.replace(/[\/]+$/, "").split(/[\/]/).pop() || p;

export default class FileView extends View {
  init(_props, cx) {
    this.code = null;
    this.error = null;
    this.load(cx);
  }

  load(cx) {
    const file = props()?.file;
    this.code?.release();
    this.code = null;
    this.error = file ? null : "表示するファイルがありません";
    if (!file) return;
    cx.spawn(async (cx) => {
      try {
        const text = await readTextFile(file);
        if (text === null) this.error = "ファイルが見つかりません";
        else if (text.includes("\0")) this.error = "バイナリファイルのため表示できません";
        else {
          const t = theme(), ext = baseName(file).includes(".") ? baseName(file).split(".").pop().toLowerCase() : "text";
          this.code = EditorState.new({
            language: LANG[ext] ?? ext, readonly: true, soft_wrap: ext === "md" || ext === "txt",
            value: text.length > LIMIT ? text.slice(0, LIMIT) + "\n… (ここから先は省略)" : text,
            syntax: { keyword: t.ansi5, string: t.ansi2, comment: t.dim, function: t.ansi4, type: t.ansi3, number: t.ansi1, constant: t.ansi6,
              heading: t.ansi4, link: t.ansi6 },
          });
        }
      } catch {
        this.error = "読み込めませんでした（大きすぎる・バイナリ・権限がないなど）";
      }
      cx.notify();
    });
  }

  close() {
    this.code?.release();
  }

  render() {
    const t = theme();
    const file = props()?.file ?? "";
    const font = settings();
    return v_flex().id("file-view").size_full().min_h(0).overflow_hidden().bg(t.background).text_color(t.foreground).text_size(12.5)
      .child(h_flex().h(30).flex_none().px(12).gap(8).items_center().border_b(1).border_color(t.border)
        .child(svg("mods/workspace-chrome/file-text.svg").size(14).flex_none().text_color(t.muted))
        .child(div().flex_none().font_medium().child(baseName(file)))
        .child(div().flex_1().min_w(0).truncate().text_size(11.5).text_color(t.dim).tooltip(file).child(file))
        .child(div().id("file-view-reload").flex_none().px(6).py(2).rounded(5).text_size(11.5).text_color(t.muted)
          .cursor_pointer().hover((s) => s.bg(t.hover).text_color(t.foreground)).tooltip("読み直す")
          .on_click((_e, cx) => { this.load(cx); cx.notify(); }).child("↻")))
      .child(this.code
        ? Editor.new(this.code).font_family(font.font_family).text_size(font.font_size).flex_1().min_h(0)
        : div().p(12).text_color(t.dim).child(this.error ?? "読み込み中…"));
  }
}
