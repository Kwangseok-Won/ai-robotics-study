# Pyodide browser assets

The lesson sites ship five core files from the [Pyodide 314.0.8 npm package](https://registry.npmjs.org/pyodide/314.0.8)
and the [unmodified NumPy 2.4.6 wheel for that release](https://cdn.jsdelivr.net/pyodide/v314.0.8/full/numpy-2.4.6-cp314-cp314-pyemscripten_2026_0_wasm32.whl).
The worker loads the wheel from the same site when Python source imports
NumPy. The wheel targets CPython 3.14 on WebAssembly and has no additional
package dependencies.

Both the [asset copier](../../packages/widgets/scripts/copy-pyodide.mjs)
and [Node tests](../../packages/widgets/test/python.test.mjs) verify the
wheel against `packages.numpy` in the installed `pyodide-lock.json`. The
tests use this directory as the local package source.

When updating Pyodide, get the matching wheel from its release, check
the filename, dependencies and SHA-256, then refresh the
[notices](pyodide-notices.txt) and version test. The NumPy section includes
every `License-File` listed in the wheel's `.dist-info/METADATA`, in order,
from its `.dist-info/licenses/` directory.
