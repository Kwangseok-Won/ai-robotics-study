// Keep the 3D engines out of both site bundles. Only the chosen renderer
// and its dependencies are fetched, with native ESM caching across views.
export function loadTwin(url) {
  return import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url)
}
