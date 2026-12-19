// Docusaurus 3.10 calls decodeURIComponent without a guard while scrolling
// after client navigation. A truncated percent escape must not unmount the
// entire lesson. Ignore just that scroll target in the pending router location.
// Leave the actual URL untouched so the reader can correct it.
export function onRouteUpdate({ location }) {
  if (!location.hash.includes("%")) return
  try {
    decodeURIComponent(location.hash.slice(1))
  } catch {
    location.hash = ""
  }
}
