"use client"

import { useEffect, useState } from "react"
import {
  CellStyleModule,
  ClientSideRowModelModule,
  LocaleModule,
  QuickFilterModule,
  RenderApiModule,
  RowApiModule,
  RowSelectionModule,
  enableDevValidations,
  type ColDef,
  type GetRowIdParams,
  type GridApi,
  type RowSelectionOptions,
} from "ag-grid-community"
import { AgGridProvider, AgGridReact } from "ag-grid-react"
import { formatServo, type ServoRow, type ServoViewProps } from "./servo-data"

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
const rowSelection: RowSelectionOptions<ServoRow> = {
  mode: "singleRow",
  checkboxes: false,
  enableClickSelection: "enableSelection",
}
const getRowId = ({ data }: GetRowIdParams<ServoRow>) => String(data.step)
const localeText = {
  noMatchingRows: "일치하는 시각이 없습니다.",
  noRowsToShow: "표시할 데이터가 없습니다.",
  ariaRowSelect: "스페이스바로 이 시각을 선택합니다.",
  ariaRowSelectOnly: "스페이스바로 이 시각을 선택합니다.",
  ariaSortableColumn: "Enter 키로 정렬합니다.",
}
const defaultColDef: ColDef<ServoRow, number> = {
  // Keep numeric sorting but do not let inferred data types replace our formatter.
  cellDataType: false,
  flex: 1,
  minWidth: 110,
  type: "numericColumn",
  getQuickFilterText: () => "",
  valueFormatter: ({ value }) => (value == null ? "" : formatServo(value)),
}
const columns: ColDef<ServoRow, number>[] = [
  {
    field: "time",
    headerName: "시간 (초)",
    valueFormatter: ({ value }) => value?.toFixed(2) ?? "",
    getQuickFilterText: ({ value }) => value?.toFixed(2) ?? "",
  },
  { field: "delta", headerName: "차이 (°)" },
  { field: "angle", headerName: "MuJoCo (°)", minWidth: 132 },
  { field: "ideal", headerName: "이상적 (°)", minWidth: 124 },
  { field: "speed", headerName: "각속도 (°/s)", minWidth: 140 },
]

export default function ServoGrid({ rows, step, onSeek }: ServoViewProps) {
  const [query, setQuery] = useState("")
  const [api, setApi] = useState<GridApi<ServoRow>>()
  useEffect(() => {
    api?.getRowNode(String(step))?.setSelected(true)
  }, [api, step])

  return (
    <div className="mj-readout">
      <label className="mj-row">
        시간 검색 (초)
        <input
          type="search"
          inputMode="decimal"
          placeholder="예) 0.50"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
      </label>
      <div>
        행을 누르거나 방향키로 이동해 스페이스바를 누르세요. 검색과 정렬은 이
        표에만 적용됩니다.
      </div>
      <div className="grid-area">
        <AgGridProvider modules={modules}>
          <AgGridReact<ServoRow>
            onGridReady={({ api }) =>
              api.setGridAriaProperty(
                "label",
                "0.01초 간격의 joint 오차와 각속도"
              )
            }
            localeText={localeText}
            rowData={rows}
            getRowId={getRowId}
            columnDefs={columns}
            defaultColDef={defaultColDef}
            quickFilterText={query.trim().replace(",", ".")}
            rowSelection={rowSelection}
            onFirstDataRendered={({ api }) => setApi(api)}
            onRowSelected={({ node, data, source }) => {
              if (data && source !== "api" && node.isSelected())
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
          border: 1px solid #8baecc;
          border-radius: 0.5rem;
          background: white;
          padding: 0.45rem;
          color: #173350;
          width: 8rem;
          max-width: 100%;
          font-size: 1rem;
        }
      `}</style>
    </div>
  )
}
