# AG Grid Community development

Adapted from [ag-dev 1.3.1](NOTICE.md). Use the React wrapper in `packages/widgets`. For a dependency upgrade, see [ag-update](ag-update.md).

## Check the installed API

Read the exact `ag-grid-react` and `ag-grid-community` versions in `packages/widgets/package.json`. Verify the public types in that workspace's `node_modules`. For each affected feature, look up the React page at `https://www.ag-grid.com/archive/{major.minor.patch}/react-data-grid/{slug}/`. If the release is current and has no archive yet, use [the current React docs](https://www.ag-grid.com/react-data-grid/) after checking the version.

| Task | Documentation slugs |
| --- | --- |
| Community features and setup | `community-vs-enterprise`, `modules`, `dev-validation` |
| Rows and columns | `row-ids`, `data-update-row-data`, `column-definitions`, `column-state`, `value-formatters` |
| Sorting and filtering | `row-sorting`, `filter-quick`, `filter-text`, `filter-number` |
| Mobile and keyboard | `grid-size`, `column-sizing`, `touch`, `keyboard-navigation`, `accessibility` |
| Appearance and verification | `theming`, `theming-colors`, `testing`, `dom-virtualisation` |

## Build and verify

- Register the Community modules used by the grid. Start with `ClientSideRowModelModule` for local arrays. Add `QuickFilterModule` for `quickFilterText`. If an option seems inert, check missing module warnings before changing APIs. The lessons use TanStack Charts for charts.
- Always supply `getRowId` when data will be updated. It must be a **pure** function returning a **unique, stable string** per row. Use a sample identifier independent of the current sort order.
- Keep unchanged `columnDefs`, `defaultColDef`, callbacks and row data stable across React renders. Replace changed rows immutably. Keep numbers numeric for sorting and format them only for display.
- Enable `enableDevValidations()` before creating the first grid in a development build. Attach browser console capture before opening the page. Investigate grid errors and warnings during setup and interaction.
- Check keyboard focus, sorting and filtering with known lesson values on both sites. Test a phone viewport, touch scrolling and theme changes. Because virtualisation omits off-screen cells, scroll the target into view and wait for it before asserting its value.
