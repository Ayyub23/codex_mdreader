import { Compartment, EditorState } from "@codemirror/state";
import { basicSetup } from "codemirror";
import { EditorView, keymap } from "@codemirror/view";
import { markdown } from "@codemirror/lang-markdown";
import { html } from "@codemirror/lang-html";
import { historyField, indentWithTab } from "@codemirror/commands";
import { live } from "./live";
const mode = new Compartment();
function extensions(isHTML: boolean, instant: boolean) {
  return [
    isHTML ? html() : markdown(),
    instant ? [live, EditorView.editorAttributes.of({ class: "instant" })] : [],
  ];
}
export function configure(view: EditorView, isHTML: boolean, instant: boolean) {
  const snap = view.scrollSnapshot();
  view.dispatch({ effects: [mode.reconfigure(extensions(isHTML, instant)), snap] });
}
export function create(
  parent: HTMLElement,
  text: string,
  isHTML: boolean,
  instant: boolean,
  change: (s: string) => void,
  restored?: unknown,
) {
  const sep = text.match(/\r\n|\n|\r/)?.[0] || "\n";
  const config = {
    doc: text,
    selection: {
      anchor:
        instant && text.includes(sep + sep)
          ? text
              .split(sep + sep, 1)[0]
              .split(sep)
              .join("\n").length + 1
          : 0,
    },
    extensions: [
      basicSetup,
      EditorState.lineSeparator.of(sep),
      keymap.of([indentWithTab]),
      EditorView.lineWrapping,
      EditorState.phrases.of({
        Find: "查找",
        Replace: "替换",
        next: "下一个",
        previous: "上一个",
        replace: "替换",
        "replace all": "全部替换",
        "match case": "区分大小写",
        "by word": "全词",
        regexp: "正则",
        all: "全部",
      }),
      mode.of(extensions(isHTML, instant)),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) change(u.state.sliceDoc());
      }),
    ],
  };
  const state = restored
    ? EditorState.fromJSON(restored, config, { history: historyField })
    : EditorState.create(config);
  return new EditorView({ parent, state });
}
export function capture(view: EditorView) {
  return view.state.toJSON({ history: historyField });
}
