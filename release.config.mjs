export default {
  branches: ["main"],
  dryRun: true,
  // Only calculate a version and prepare notes for the static sites.
  plugins: [
    ["@semantic-release/commit-analyzer", { preset: "conventionalcommits" }],
    [
      "@semantic-release/release-notes-generator",
      { preset: "conventionalcommits" },
    ],
  ],
}
