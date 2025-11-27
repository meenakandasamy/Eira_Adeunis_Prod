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
  <TableRow className="bg-gray-100 dark:bg-gray-800">
    {headcells.map(
      (headcell) =>
        headcell.view &&
        headcell.id !== 'selectAll' && (
          <TableHead
            key={headcell.id}
            className="cursor-pointer select-none text-gray-800 dark:text-white dark:bg-gray-500 font-semibold border-b border-gray-200 dark:border-gray-700"
            onClick={() => onSort(headcell.id)}
          >
            <div className="flex items-center gap-1">
              {headcell.label}
              <ChevronUpIcon
                className={`w-3 h-3 transition-transform ${
                  sortConfig?.key === headcell.id
                    ? sortConfig.direction === 'desc'
                      ? 'rotate-180 text-gray-600 dark:text-gray-300'
                      : 'text-gray-600 dark:text-gray-300'
                    : 'text-gray-400 dark:text-gray-500 opacity-70'
                }`}
              />
            </div>
          </TableHead>
        ),
    )}
  </TableRow>
);
