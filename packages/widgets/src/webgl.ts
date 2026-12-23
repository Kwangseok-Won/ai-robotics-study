/** Whether this browser draws with WebGL 2. The context of the test is released at once. */
export function webGLAvailable() {
  if (typeof document === "undefined") return false
  const gl = document.createElement("canvas").getContext("webgl2")
  gl?.getExtension("WEBGL_lose_context")?.loseContext()
  return !!gl
}
