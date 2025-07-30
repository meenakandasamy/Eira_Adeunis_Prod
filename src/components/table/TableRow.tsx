import { TableCell, TableRow } from '../ui/table';
import type { HeadCell, Row } from '@/types/table';
import { formatDate } from '@/utils/common/DateUtil';
import { Switch } from '@/components/ui/switch';


export const TableRowComponent = ({
  row,
  headcells,
  optionPopup,
  onClick,
  clickableColumn,
  onAcknowledgeChange
}: {
  row: Row;
  headcells: Array<HeadCell>;
  optionPopup: (data: Row) => React.ReactNode;
  onClick?: (row: Row) => void;
  clickableColumn?: string;
    onAcknowledgeChange?: (row: Row) => void; 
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
               : headcell.id === 'ackFlag' ? (
              <Switch
                checked={!!row[headcell.id]}
                onChange={(e) => {
                  const checked = e.target.checked;
                  if (checked) {
                    onAcknowledgeChange?.(row);
                  }
                  // Optionally handle switch false here if needed
                }}
                color="primary"
              />
            ) :row[headcell.id] == null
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
