// Loaded when a source accordion opens or a result approaches the viewport.
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { StreamLanguage, syntaxHighlighting } from "@codemirror/language"
import { octave } from "@codemirror/legacy-modes/mode/octave"
import { python } from "@codemirror/legacy-modes/mode/python"
import { Compartment, EditorState } from "@codemirror/state"
import { EditorView, keymap, lineNumbers } from "@codemirror/view"
import { classHighlighter } from "@lezer/highlight"

// Highlight the syntax used in the examples. Unlike Octave, Scilab uses
// double slashes for comments and percent signs for constants such as %pi.
const scilab = StreamLanguage.define({
  name: "scilab",
  token(stream) {
    if (stream.eatSpace()) return null
    if (stream.match("//")) {
      stream.skipToEnd()
      return "comment"
    }
    if (stream.match(/^%[a-z]\w*/i)) return "atom"
    if (
      stream.match(
        /^(?:function|endfunction|for|while|if|then|else|elseif|end|break|return|continue|select|case|do)\b/
      )
    )
      return "keyword"
    if (stream.match(/^(?:\d+\.?\d*|\.\d+)(?:[ed][+-]?\d+)?/i)) return "number"
    if (stream.match(/^[a-zA-Z_]\w*/)) return "variableName"
    // An apostrophe following an expression transposes it.
    if (
      stream.peek() === "'" &&
      /[\w)\]]/.test(stream.string.charAt(stream.pos - 1))
    ) {
      stream.next()
      return "operator"
    }
    if (stream.match(/^(?:"(?:[^"]|"")*"|'(?:[^']|'')*')/)) return "string"
    stream.next()
    return null
  },
})

const modes = {
  octave: StreamLanguage.define(octave),
  python: StreamLanguage.define(python),
  scilab,
}
const style = EditorView.theme({
  "&": {
    height: "var(--sample-height, auto)",
    fontSize: "0.9rem",
    backgroundColor: "var(--study-panel)",
    color: "var(--study-ink)",
  },
  "&.cm-focused": {
    outline: "2px solid var(--study-accent)",
    outlineOffset: "-2px",
  },
  ".cm-scroller": {
    fontFamily: "ui-monospace, monospace",
    lineHeight: "1.6",
    maxHeight: "var(--sample-height, min(55vh, 32rem))",
  },
  ".cm-content": { caretColor: "currentColor", padding: "10px 0" },
  ".cm-content ::selection": {
    color: "var(--study-on-accent)",
    backgroundColor: "var(--study-accent)",
  },
  ".cm-line": { padding: "0 10px" },
  ".cm-gutters": {
    backgroundColor: "var(--study-bg)",
    color: "var(--study-muted)",
    borderColor: "var(--study-border)",
  },
  ".cm-lineNumbers .cm-gutterElement": { padding: "0 8px" },
  ".tok-comment": { color: "var(--study-muted)" },
  ".tok-keyword, .tok-variableName2": { color: "var(--study-violet)" },
  ".tok-number, .tok-atom": { color: "var(--study-blue)" },
  ".tok-string": { color: "var(--study-green)" },
})

export function createLessonEditor(
  parent: HTMLElement,
  source: string,
  label: string,
  syntax: keyof typeof modes | "output",
  onChange: (changed: boolean) => void
) {
  const output = syntax === "output"
  const mode = new Compartment()
  const access = (editing: boolean) => [
    EditorState.readOnly.of(!editing),
    EditorView.editable.of(editing),
    EditorView.contentAttributes.of({
      "aria-label": label,
      "aria-readonly": String(!editing),
      tabindex: "0",
      spellcheck: "false",
    }),
  ]
  const view = new EditorView({
    parent,
    doc: source,
    extensions: [
      style,
      lineNumbers(),
      // Keep matrix columns aligned, even on narrow screens. Results have
      // neither edit commands nor a language parser for source code.
      output
        ? access(false)
        : [
            mode.of(access(false)),
            history(),
            keymap.of([...defaultKeymap, ...historyKeymap]),
            EditorView.lineWrapping,
            modes[syntax],
            syntaxHighlighting(classHighlighter),
            EditorView.updateListener.of((update) => {
              if (update.docChanged)
                onChange(update.state.doc.toString() !== source)
            }),
          ],
    ],
  })
  return {
    text: () => view.state.doc.toString(),
    edit(enabled: boolean) {
      if (output) return
      view.dispatch({ effects: mode.reconfigure(access(enabled)) })
      if (enabled) view.focus()
    },
    restore() {
      if (output) return
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: source },
        selection: { anchor: 0 },
        scrollIntoView: true,
      })
    },
    destroy: () => view.destroy(),
  }
}
