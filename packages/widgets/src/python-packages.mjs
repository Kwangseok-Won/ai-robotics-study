// Resolve actual imports (including NumPy submodules), but only request
// packages that the two static sites ship alongside the worker.
export async function loadLessonPackages(python, source) {
  const imports = python.pyodide_py.code.find_imports(source)
  try {
    if (!imports.includes("numpy")) return
  } finally {
    imports.destroy()
  }
  await python.loadPackage("numpy", { messageCallback() {} })
  if (!python.loadedPackages.numpy) throw new Error("NumPy unavailable")
}
