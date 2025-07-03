import { ChevronUpIcon } from 'lucide-react';
import { TableHead, TableRow } from '../ui/table';
import type { HeadCell } from '@/types/table';

export const TableHeaderRow = ({
  headcells,
  sortConfig,
  onSort,
}: {
  headcells: Array<HeadCell>;
  sortConfig: any;
  onSort: (columnId: string) => void;
}) => (
  <TableRow>
    {headcells.map(
      (headcell) =>
        headcell.view &&
        headcell.id !== 'selectAll' && (
          <TableHead
            key={headcell.id}
            className="text-black cursor-pointer select-none"
            onClick={() => onSort(headcell.id)}
          >
            <div className="flex items-center gap-1">
              {headcell.label}
              <ChevronUpIcon
                className={`w-3 h-3 ${
                  sortConfig?.key === headcell.id
                    ? sortConfig.direction === 'desc'
                      ? 'rotate-180 text-gray-500'
                      : 'text-gray-500'
                    : 'text-gray-300 opacity-50'
                } transition-transform`}
              />
            </div>
          </TableHead>
        ),
    )}
  </TableRow>
);
