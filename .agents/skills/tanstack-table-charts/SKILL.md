---
name: tanstack-table-charts
description: Build or debug interactive robotics lesson tables and plots with TanStack Table for React and TanStack Charts, including linked selections and accessible mobile views.
---

Read the relevant installed `skills/<topic>/SKILL.md` files before changing a widget. Use the repository root for the paths below. If dependencies are missing, follow the workspace setup in `AGENTS.md`.

- **React Table** in `packages/widgets/node_modules/@tanstack/react-table` covers `getting-started` and reactive reads in `table-state`.
- **Table Core** covers `core`, `table-features` for sorting and filtering, and `table-state` for shared state. Resolve this transitive dependency from the React adapter with the command below.
- **Charts** in `packages/widgets/node_modules/@tanstack/charts` covers `design-a-chart`, `prepare-chart-data`, `compose-marks-and-views` and `configure-scales-guides-color`. For linked views, read `coordinate-charts-with-tanstack` and `build-chart-interactions`. For verification, check `design-responsive-charts`, `ship-accessible-charts` and `debug-and-verify-charts`.

Print the Table Core directory without loading package code or assuming a pnpm store layout.

```sh
node -p "require('node:path').dirname(require.resolve('@tanstack/table-core/package.json', { paths: [require('node:fs').realpathSync('packages/widgets/node_modules/@tanstack/react-table')] }))"
```

Resolve references relative to each package skill. Use the local guides as API documentation. For linked views, check that sorting preserves sample identity, plotted units match the table and keyboard users can inspect the same values on both sites.
