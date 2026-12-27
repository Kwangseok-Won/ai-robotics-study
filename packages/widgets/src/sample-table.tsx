"use client"

import { useMemo } from "react"
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import {
  displayX,
  formatValue,
  heading,
  type Sample,
  type SampleView,
} from "./sample-data"

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})
const helper = createColumnHelper<typeof features, Sample>()
const getRowId = (row: Sample) => String(row.step)
export default function SampleTable({
  samples,
  columns: fields,
  step,
  onSeek,
  servo,
  labels,
}: SampleView) {
  const columns = useMemo(() => {
    // Keep the compact control comparison in its original order. A phone
    // has space for at most three wider measurements in other experiments.
    const indices = servo ? [0, 2, 3, 1] : fields.slice(0, 3).map((_, i) => i)
    return helper.columns(
      indices.map((i) =>
        helper.accessor(
          (row) => (i === 0 && labels ? row.label! : row.values[i]!),
          { id: String(i), header: heading(fields[i]!) }
        )
      )
    )
  }, [fields, servo, labels])
  const table = useTable({
    features,
    columns,
    data: samples,
    getRowId,
    initialState: { sorting: labels ? [] : [{ id: "0", desc: false }] },
    enableMultiSort: false,
    enableSortingRemoval: false,
    sortDescFirst: false,
  })

  return (
    <>
      <table className="summary" data-servo={servo}>
        <caption>{servo ? "주요 시점 비교" : "주요 값 비교"}</caption>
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
            const first = fields[0]!
            const value = displayX(row.original, first)
            return (
              <tr
                key={row.id}
                data-step={row.original.step}
                className={selected ? "selected" : undefined}
              >
                {row.getAllCells().map((cell) => (
                  <td key={cell.id}>
                    {cell.column.id === "0" ? (
                      <button
                        type="button"
                        aria-label={
                          servo
                            ? `${value}초로 이동`
                            : `${first.label} ${value}${first.unit ?? ""} 선택`
                        }
                        aria-current={
                          selected
                            ? first.unit === "초"
                              ? "time"
                              : true
                            : undefined
                        }
                        onClick={() => onSeek(row.original.step)}
                      >
                        {value}
                      </button>
                    ) : (
                      formatValue(
                        cell.getValue<number>(),
                        fields[Number(cell.column.id)]!.digits
                      )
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
          color: var(--study-ink);
          background: var(--study-bg);
          font-size: 0.875rem;
          font-variant-numeric: tabular-nums;
          line-height: 1.3;
        }
        caption {
          color: var(--study-ink);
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
          border-top: 1px solid var(--study-border);
        }
        .summary tbody tr.selected {
          background: var(--study-soft);
          font-weight: 700;
        }
        .summary button {
          width: 100%;
          min-height: 2.25rem;
          border: 0;
          padding: 0.2rem 0;
          background: var(--study-panel);
          color: var(--study-accent);
          font-size: inherit;
        }
        .summary[data-servo] th:nth-child(2) {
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
          color: var(--study-ink);
          background: var(--study-soft);
        }
        .summary button[aria-current],
        .summary th[aria-sort] button:hover,
        .summary button:hover {
          background: var(--study-accent);
          color: var(--study-on-accent);
        }
      `}</style>
    </>
  )
}
