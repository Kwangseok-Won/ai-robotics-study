// Docusaurus rewrites dynamic imports in .ts on the server. Keep this import
// native so the ESM loader can locate its sibling binary via import.meta.url.
async function instantiate(url) {
  const module = await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ url
  )
  return module.default()
}

// Reuse the module across client-side lesson changes. Each lab owns its model
// and data. A failed ESM import is cached by the browser, so retry with a new URL.
let current
let failures = 0
export function loadMujoco(url) {
  if (current?.url === url) return current.promise
  const source = failures ? url + "?retry=" + failures : url
  const promise = instantiate(source).catch((error) => {
    failures++
    if (current?.promise === promise) current = undefined
    throw error
  })
  current = { url, promise }
  return promise
}
