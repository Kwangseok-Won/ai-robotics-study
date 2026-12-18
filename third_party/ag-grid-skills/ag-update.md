# AG Grid Community upgrade plan

Adapted from [ag-update 1.2.0](NOTICE.md). This skill produces a plan in the response. It leaves the checkout unchanged and runs no installers or codemods.

1. Identify workspace manifests that declare `ag-grid-community` or `ag-grid-react`, starting with `packages/widgets/package.json`. Check installed versions against `pnpm-lock.yaml`. Exclude generated files and dependencies under `node_modules`.
2. Record the current and requested target versions. If no target was specified, identify the latest compatible stable release from official package metadata and label it as a proposal. Keep the wrapper and Community package on the same exact version. Check React, React DOM and TypeScript compatibility.
3. Review each intervening major release at `https://www.ag-grid.com/react-data-grid/upgrading-to-ag-grid-{major}/` and check the release notes for minor and patch changes. Search affected source and tests for removed imports, modules, theme settings, options, events and APIs. Distinguish an unavailable source from a release without changes.
4. Group findings by version. Mark changes **BREAKING** when code will fail without edits. Mark changes **BEHAVIOUR** when valid code will behave differently. For each, name the affected file and API, link the source and describe the mitigation. For changed defaults, explain what learners will see and how to keep the previous behaviour.
5. Include a verification plan covering dependency alignment, type checks, tests, both static builds and the interaction checks in [ag-dev](ag-dev.md). Keep any requested implementation separate from this assessment.
