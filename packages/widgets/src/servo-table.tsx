"use client"

import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { formatServo, type ServoRow, type ServoViewProps } from "./servo-data"

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const helper = createColumnHelper<typeof features, ServoRow>()
const columns = helper.columns([
  helper.accessor("time", { header: "시간 (s)" }),
  helper.accessor("angle", { header: "MuJoCo (°)" }),
  helper.accessor("ideal", { header: "이상적 (°)" }),
  helper.accessor("delta", { header: "차이 (°)" }),
])

export default function ServoTable({ rows, step, onSeek }: ServoViewProps) {
  const table = useTable({
    features,
    columns,
    data: rows,
    getRowId: (row) => String(row.step),
    initialState: { sorting: [{ id: "time", desc: false }] },
    enableMultiSort: false,
    enableSortingRemoval: false,
    sortDescFirst: false,
  })

  return (
    <>
      <table className="summary">
        <caption>주요 시점 비교</caption>
        <thead>
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id}>
              {group.headers.map((header) => {
                const { column } = header
                const order = column.getIsSorted()
                const next =
                  column.getNextSortingOrder() === "asc"
                    ? "오름차순"
                    : "내림차순"
                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={
                      order === "asc"
                        ? "ascending"
                        : order === "desc"
                          ? "descending"
                          : undefined
                    }
                  >
                    <button
                      type="button"
                      aria-label={`${column.columnDef.header} ${next} 정렬`}
                      onClick={column.getToggleSortingHandler()}
                    >
                      <table.FlexRender header={header} />
                      <span aria-hidden="true">
                        {order === "asc" ? "↑" : order === "desc" ? "↓" : "↕"}
                      </span>
                    </button>
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => {
            const selected = row.original.step === step
            const time = row.original.time.toFixed(2)
            return (
              <tr key={row.id} className={selected ? "selected" : undefined}>
                {row.getAllCells().map((cell) => (
                  <td key={cell.id}>
                    {cell.column.id === "time" ? (
                      <button
                        type="button"
                        aria-label={`${time}초로 이동`}
                        aria-current={selected ? "time" : undefined}
                        onClick={() => onSeek(row.original.step)}
                      >
                        {time}
                      </button>
                    ) : (
                      formatServo(cell.getValue<number>())
                    )}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
      <style jsx>{`
        table.summary {
          display: table;
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          max-width: 32rem;
          margin: 0.625rem auto 0;
          color: #173350;
          background: white;
          font-size: 0.875rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.3;
        }
        caption {
          text-align: left;
          font-weight: 700;
          padding-bottom: 0.4rem;
        }
        .summary tr,
        .summary th,
        .summary td {
          background: transparent;
          border: 0;
          color: inherit;
          padding: 2px;
          text-align: center;
          vertical-align: middle;
        }
        .summary tbody tr {
          border-top: 1px solid #d3e2ef;
        }
        .summary tbody tr.selected {
          background: #dcecff;
          font-weight: 700;
        }
        .summary button {
          width: 100%;
          min-height: 2.25rem;
          border: 0;
          padding: 0.2rem 0;
          background: #edf5fd;
          font-size: inherit;
        }
        .summary th:nth-child(2) {
          width: 31%;
        }
        .summary th button {
          font-size: 0.8rem;
          white-space: normal;
          word-break: keep-all;
          overflow-wrap: normal;
        }
        span {
          display: block;
          font-size: 1rem;
          line-height: 1;
        }
        .summary th[aria-sort] button {
          background: #c9e2fc;
        }
        .summary button[aria-current],
        .summary button:hover {
          background: #175dac;
          color: white;
        }
      `}</style>
    </>
  )
}
