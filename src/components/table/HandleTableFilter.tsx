import React from 'react';
import type { HeadCell, Row } from '@/types/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export const HandleTableFilter = ({
  headCells,
  rows,
  handleFilter,
  children,
}: {
  headCells: Array<HeadCell>;
  rows: Array<Row>;
  handleFilter: (value: Array<Row> | []) => void;
  children: React.ReactNode;
}) => {
  const [rowsValue, setRowsValue] = React.useState<Record<string, any>>({});
  const [filteredRows, setFilteredRows] = React.useState<Array<Row>>([]);
  const [isOpenPopover, setIsOpenPopover] = React.useState<boolean>(false);
  const handleFilterState = (name: string, value: any) => {
    const newValues = {
      ...rowsValue,
      [name]: value,
    };
    setRowsValue(newValues);
    const filtered = rows.filter((row) =>
      Object.entries(newValues).every(([key, val]) => {
        // Flexible match: case-insensitive, includes partial string
        if (val === '' || val === null || val === undefined) return true;
        return String(row[key])
          .toLowerCase()
          .includes(String(val).toLowerCase());
      }),
    );
    setFilteredRows(filtered);
  };

  function poCountViewer() {
    return Object.keys(rowsValue).length === 0 ? null : filteredRows.length;
  }
  // console.log(poCountViewer(), 'poCountViewer()');
  const handleApply = () => {
    handleFilter(filteredRows);
    setIsOpenPopover(false);
    // console.log(`${poCountViewer()} PO's Found`);
  };
  const handleClose = () => {
    setIsOpenPopover(false);
    setRowsValue({});
    setFilteredRows(rows);
    handleFilter(rows);
  };
  console.log(Object.keys(rowsValue), 'rowsValue');

  return (
    <>
      <Popover open={isOpenPopover} onOpenChange={setIsOpenPopover}>
        <PopoverTrigger asChild>
          <div>{children}</div>
        </PopoverTrigger>
        <PopoverContent className="w-100 max-h-150 overflow-y-auto p-0 mr-4">
          <div className="grid gap-4">
            <div className="sticky top-0 bg-white z-10 border-b px-4 py-2">
              <h4 className="leading-none font-medium">Filter</h4>
              <p className="text-muted-foreground text-sm">
                Set the dimensions for the layer.
              </p>
            </div>
            <div className="grid gap-2  pl-5 pr-5 space-y-1">
              {headCells
                .filter((cell) => cell.filterable)
                .map(
                  (cell) =>
                    cell.id !== 'action' && (
                      <div className="grid grid-cols-3 items-center gap-7.5">
                        <Label htmlFor="width">{cell.label}</Label>
                        <Input
                          id={cell.id}
                          type="text"
                          defaultValue={rowsValue[cell.id] || ''}
                          onChange={(e) =>
                            handleFilterState(cell.id, e.target.value)
                          }
                          className="col-span-2 h-8"
                        />
                      </div>
                    ),
                )}
            </div>
            <div className="sticky bottom-0 bg-white z-10 border-b px-4 py-2 gap-2 flex justify-end">
              <p className="justify-start">
                {poCountViewer() == 0
                  ? 'No Result Found'
                  : poCountViewer() !== null
                    ? `${poCountViewer()} PO's Found`
                    : ''}
              </p>
              <Button
                className="bg-red-500 hover:bg-red-600 cursor-pointer"
                onClick={handleClose}
              >
                Clear
              </Button>
              <Button
                className="bg-blue-500 hover:bg-blue-600 cursor-pointer"
                onClick={handleApply}
              >
                Apply
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
};
