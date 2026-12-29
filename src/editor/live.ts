import { StateEffect, StateField, type EditorState } from "@codemirror/state";
import { Decoration, EditorView, WidgetType } from "@codemirror/view";
import { blocks } from "../markdown/parser";
import { interact, clean, diagrams } from "../preview/render";
class Rendered extends WidgetType {
  constructor(
    readonly markup: string,
    readonly pos: number,
  ) {
    super();
  }
  eq(w: Rendered) {
    return w.markup === this.markup && w.pos === this.pos;
  }
  toDOM(view: EditorView) {
    const div = document.createElement("div");
    div.className = "article block";
    div.append(...Array.from(clean(this.markup).querySelector("body")!.childNodes));
    interact(div, () => {
      view.dispatch({ selection: { anchor: this.pos } });
      view.focus();
    });
    void diagrams(div).then(() => view.requestMeasure());
    return div;
  }
}
function decorate(state: EditorState, parts = blocks(state.doc.toString())) {
  const { from, to } = state.selection.main;
  const items = [];
  let last = -1;
  for (const p of parts) {
    if (p.end < p.start || p.end > state.doc.lines) continue;
    const a = state.doc.line(p.start).from,
      b = state.doc.line(p.end).to;
    if (a <= last || b <= a || (a <= to && b >= from)) continue;
    items.push(Decoration.replace({ widget: new Rendered(p.html, a), block: true }).range(a, b));
    last = b;
  }
  return { parts, set: Decoration.set(items) };
}
export const refreshMath = StateEffect.define<null>();
export const live = StateField.define({
  create: (s) => decorate(s),
  update: (prev, tr) =>
    tr.docChanged || tr.effects.some((e) => e.is(refreshMath))
      ? decorate(tr.state)
      : tr.selection
        ? decorate(tr.state, prev.parts)
        : prev,
  provide: (field) => EditorView.decorations.from(field, (v) => v.set),
});
