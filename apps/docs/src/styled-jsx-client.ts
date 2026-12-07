// Client module (docusaurus.config.ts): Docusaurus evaluates it before React
// hydrates the page. src/theme/Root.tsx writes the styled-jsx CSS of the server
// render after the page content, where the client renders nothing. This moves
// those <style> elements into <head>, where styled-jsx keeps its CSS in the
// browser, so the HTML inside #__docusaurus matches the client render. React 19
// leaves extra elements at the end of the root alone, but when hydration fails
// (React error #418) it empties the root and renders it again, and CSS left there
// would go with it until styled-jsx inserts it again. styled-jsx finds the moved
// elements by their id ("__jsx-...") and does not insert the same CSS twice.
if (typeof document !== "undefined") {
  const root = document.getElementById("__docusaurus")
  for (const style of root?.querySelectorAll(':scope > style[id^="__jsx-"]') ??
    []) {
    document.head.appendChild(style)
  }
}

export {}
