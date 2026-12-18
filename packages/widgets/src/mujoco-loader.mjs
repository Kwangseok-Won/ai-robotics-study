// Docusaurus turns dynamic imports in .ts files into require() on the server.
// Keep this native import in ESM so both apps resolve the loader at click time.
// The loader then fetches its sibling mujoco.wasm relative to import.meta.url.
export async function loadMujoco(url) {
  const module = await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ url
  )
  return module.default()
}
