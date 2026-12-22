// Resolve actual imports (including NumPy submodules), but only request
// packages that the two static sites ship alongside the worker.
export async function loadLessonPackages(python, source) {
  const imports = python.pyodide_py.code.find_imports(source)
  try {
    if (!imports.includes("numpy")) return
  } finally {
    imports.destroy()
  }
  await python.loadPackage("numpy", {
    messageCallback() {},
    // The build checks the hash. If the browser checked it too, it would hold
    // the file back until the last byte, and a slow download would look dead.
    checkIntegrity: false,
  })
  if (!python.loadedPackages.numpy) throw new Error("NumPy unavailable")
}
