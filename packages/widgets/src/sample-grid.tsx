"use client"

import { useEffect, useMemo, useState } from "react"
import {
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  QuickFilterModule,
  RenderApiModule,
  RowApiModule,
  RowSelectionModule,
  enableDevValidations,
  themeQuartz,
  type ColDef,
  type GetRowIdParams,
  type GridApi,
  type RowSelectionOptions,
} from "ag-grid-community"
import { AgGridProvider, AgGridReact } from "ag-grid-react"
import {
  formatValue,
  heading,
  type Sample,
  type SampleView,
} from "./sample-data"

if (process.env.NODE_ENV !== "production") enableDevValidations()

const modules = [
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  QuickFilterModule,
  RenderApiModule,
  RowApiModule,
  RowSelectionModule,
]
// A stable theme preserves the grid's current filter, selection and scroll
// position when the reader changes the palette or its brightness.
const gridTheme = themeQuartz.withParams({
  browserColorScheme: "inherit",
  backgroundColor: "var(--study-bg)",
  foregroundColor: "var(--study-ink)",
  subtleTextColor: "var(--study-muted)",
  accentColor: "var(--study-accent)",
  chromeBackgroundColor: "var(--study-panel)",
  borderColor: "var(--study-border)",
  selectedRowBackgroundColor: "var(--study-soft)",
  selectedRowTextColor: "var(--study-ink)",
})

const rowSelection: RowSelectionOptions<Sample> = {
  mode: "singleRow",
  checkboxes: false,
  enableClickSelection: "enableSelection",
}
const getRowId = ({ data }: GetRowIdParams<Sample>) => String(data.step)
const localeText = {
  noMatchingRows: "일치하는 행이 없습니다.",
  noRowsToShow: "표시할 데이터가 없습니다.",
  ariaRowSelect: "스페이스바로 이 행을 선택합니다.",
  ariaRowSelectOnly: "스페이스바로 이 행을 선택합니다.",
  ariaSortableColumn: "Enter 키로 정렬합니다.",
}
const defaultColDef: ColDef<Sample> = {
  cellDataType: false,
  flex: 1,
  getQuickFilterText: () => "",
}
const servoIds = ["time", "delta", "angle", "ideal", "speed"]

export default function SampleGrid({
  samples,
  columns,
  title,
  step,
  onSeek,
  servo,
  labels,
}: SampleView) {
  const [query, setQuery] = useState("")
  const [api, setApi] = useState<GridApi<Sample>>()
  const defs = useMemo(
    () =>
      columns.map((column, i): ColDef<Sample> => {
        const name = heading(column)
        const category = i === 0 && !!labels
        const format = (v: number | string) =>
          typeof v === "number" ? formatValue(v, column.digits) : v
        return {
          colId: servo
            ? servoIds[i]
            : i === 0
              ? "x"
              : i === 1
                ? "y"
                : String(i),
          headerName: name,
          minWidth: Math.max(
            114,
            68 +
              Array.from(name).reduce(
                (width, c) => width + (/[가-힣]/.test(c) ? 15 : 9),
                0
              )
          ),
          type: category ? undefined : "numericColumn",
          valueGetter: ({ data }) => (category ? data?.label : data?.values[i]),
          valueFormatter: ({ value }) => (value == null ? "" : format(value)),
          ...(i === 0
            ? {
                getQuickFilterText: ({ value }) =>
                  value == null ? "" : format(value),
              }
            : {}),
        }
      }),
    [columns, labels, servo]
  )

  useEffect(() => {
    if (!api || api.isDestroyed()) return
    if (step < 0) api.deselectAll()
    else api.getRowNode(String(step))?.setSelected(true)
  }, [api, step])
  const x = columns[0]!
  return (
    <div className="mj-readout">
      <label className="mj-row">
        {x.label} 검색{x.unit && ` (${x.unit})`}
        <input
          type="search"
          inputMode={labels || samples[0]!.x < 0 ? "text" : "decimal"}
          placeholder={`예) ${samples[0]!.label ?? formatValue(samples[0]!.x, x.digits)}`}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
      </label>
      <div>
        행을 누르거나 방향키로 이동해 스페이스바를 누르세요. 검색과 정렬은 이
        표에만 적용됩니다. 표를 옆으로 밀면 나머지 열을 볼 수 있습니다.
      </div>
      <div className="grid-area">
        <AgGridProvider modules={modules}>
          <AgGridReact<Sample>
            theme={gridTheme}
            onGridReady={({ api }) =>
              api.setGridAriaProperty(
                "label",
                servo ? "0.01초 간격의 joint 오차와 각속도" : title
              )
            }
            localeText={localeText}
            rowData={samples}
            getRowId={getRowId}
            columnDefs={defs}
            defaultColDef={defaultColDef}
            quickFilterText={query.trim().replace(",", ".").replace("−", "-")}
            rowSelection={rowSelection}
            onFirstDataRendered={({ api }) => setApi(api)}
            // Activating the highlighted row should also pause playback and
            // align a frame between samples to the exact selected instant.
            onRowClicked={({ data }) => {
              if (data) onSeek(data.step)
            }}
            onCellKeyDown={({ data, event }) => {
              if (
                data &&
                event instanceof KeyboardEvent &&
                event.key === " " &&
                !event.repeat
              )
                onSeek(data.step)
            }}
          />
        </AgGridProvider>
      </div>
      <style jsx>{`
        .grid-area {
          margin-top: 0.5rem;
          height: 20rem;
          overflow-wrap: normal;
        }
        label {
          margin-bottom: 0.5rem;
        }
        input {
          border: 1px solid var(--study-line);
          border-radius: 0.5rem;
          background: var(--study-bg);
          padding: 0.45rem;
          color: var(--study-ink);
          width: 8rem;
          max-width: 100%;
          font-size: 1rem;
        }
        input::placeholder {
          color: var(--study-muted);
          opacity: 1;
        }
      `}</style>
    </div>
  )
}
