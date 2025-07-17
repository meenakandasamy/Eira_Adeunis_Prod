import { TableCell, TableRow } from '../ui/table';
import type { HeadCell, Row } from '@/types/table';
import { formatDate } from '@/utils/common/DateUtil';

export const TableRowComponent = ({
  row,
  headcells,
  optionPopup,
  onClick,
  clickableColumn,
}: {
  row: Row;
  headcells: Array<HeadCell>;
  optionPopup: (data: Row) => React.ReactNode;
  onClick?: (row: Row) => void;
  clickableColumn?: string;
}) => (
  <TableRow>
    {headcells.map(
      (headcell) =>
        headcell.view &&
        headcell.id !== 'selectAll' && (
          <TableCell
            key={headcell.id}
            onClick={
              clickableColumn === headcell.id
                ? (e) => {
                    e.stopPropagation();
                    onClick?.(row);
                  }
                : undefined
            }
            style={
              clickableColumn === headcell.id
                ? { cursor: 'pointer', color: '#2563eb' }
                : {}
            }
            className={
              clickableColumn === headcell.id
                ? 'hover:text-blue-700 hover:underline'
                : ''
            }
          >
            {headcell.id === 'action'
              ? optionPopup(row)
              : row[headcell.id] == null
                ? '-'
                : headcell.id.includes('Date') && row[headcell.id]
                  ? formatDate(row[headcell.id], 'yyyy-mm-dd')
                  :headcell.id === 'performanceRatio'
        ? (
            <span
              className={
                row[headcell.id] == 0
                  ? 'text-red-500 font-semibold'
                  : 'text-green-600 font-semibold'
              }
            >
              {row[headcell.id]}
            </span>
          )
        : row[headcell.id]}
          </TableCell>
        ),
    )}
  </TableRow>
);
