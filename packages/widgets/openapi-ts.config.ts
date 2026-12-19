import { defineConfig } from "@hey-api/openapi-ts"

export default defineConfig({
  input: "../../tools/search/openapi.json",
  output: "src/generated/search",
  plugins: [
    "@hey-api/typescript",
    { name: "zod", compatibilityVersion: "mini", requests: false },
  ],
})
