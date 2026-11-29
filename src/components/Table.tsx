import type { ReactNode } from 'react';

export interface Column<T> {
  header: string;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  renderActions?: (item: T) => ReactNode;
  rowClassName?: (item: T) => string;
}

export default function Table<T extends { id: number | string }>({
  columns,
  data,
  renderActions,
  rowClassName,
}: TableProps<T>) {
  return (
    <div className="table-responsive">
      <table className="table table-hover align-middle">
        <thead className="table-light">
          <tr>
            {columns.map((col, index) => (
              <th key={index}>{col.header}</th>
            ))}
            {renderActions && <th>Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (renderActions ? 1 : 0)} className="text-center text-muted py-3">
                Nenhum registro encontrado.
              </td>
            </tr>
          ) : (
            data.map((item) => (
              <tr key={item.id} className={rowClassName?.(item)}>
                {columns.map((col, index) => (
                  <td key={index}>
                    {col.render ? col.render(item) : (col.accessor ? String(item[col.accessor] ?? '') : '')}
                  </td>
                ))}
                {renderActions && <td>{renderActions(item)}</td>}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
