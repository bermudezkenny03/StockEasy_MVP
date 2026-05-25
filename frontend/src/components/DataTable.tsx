import { useEffect, useState } from 'react';
import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Icon } from './Icons';

type DataTableProps<TData> = {
  columns: ColumnDef<TData>[];
  data: TData[];
  emptyMessage?: string;
  getRowId?: (row: TData, index: number) => string;
  initialPageSize?: number;
  pageSizeOptions?: number[];
};

function DataTable<TData>({
  columns,
  data,
  emptyMessage = 'No hay registros para mostrar.',
  getRowId,
  initialPageSize = 10,
  pageSizeOptions = [10, 20, 50],
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    initialState: {
      pagination: {
        pageSize: initialPageSize,
      },
    },
    getRowId,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  useEffect(() => {
    table.setPageIndex(0);
  }, [data, table]);

  const pageIndex = table.getState().pagination.pageIndex;
  const pageSize = table.getState().pagination.pageSize;
  const totalRows = table.getPrePaginationRowModel().rows.length;
  const firstRow = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const lastRow = Math.min(totalRows, (pageIndex + 1) * pageSize);

  return (
    <div className="data-table">
      <div className="table-wrapper data-table-wrapper">
        <table>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const sorted = header.column.getIsSorted();

                  return (
                    <th key={header.id} style={{ width: header.getSize() }}>
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          className={`data-table-sort ${sorted ? 'is-sorted' : ''}`}
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span>{flexRender(header.column.columnDef.header, header.getContext())}</span>
                          {sorted === 'asc' && <Icon name="ArrowUp" size={14} className="sort-icon" />}
                          {sorted === 'desc' && <Icon name="ArrowDown" size={14} className="sort-icon" />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td className="data-table-empty" colSpan={table.getAllLeafColumns().length}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="data-table-footer">
        <span className="data-table-count">
          {firstRow}-{lastRow} de {totalRows}
        </span>

        <label className="data-table-page-size">
          <span>Filas</span>
          <select value={pageSize} onChange={(event) => table.setPageSize(Number(event.target.value))}>
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="data-table-pagination">
          <button
            className="icon-button"
            type="button"
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
            title="Primera pagina"
          >
            <Icon name="ChevronsLeft" size={16} />
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            title="Pagina anterior"
          >
            <Icon name="ChevronLeft" size={16} />
          </button>
          <span className="data-table-page-status">
            Pagina {pageIndex + 1} de {table.getPageCount() || 1}
          </span>
          <button
            className="icon-button"
            type="button"
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            title="Pagina siguiente"
          >
            <Icon name="ChevronRight" size={16} />
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
            title="Ultima pagina"
          >
            <Icon name="ChevronsRight" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default DataTable;
