
import React ,{ useState, useEffect } from 'react';
import { EllipsisVertical } from 'lucide-react';
import { Table, TableBody, TableHeader } from '../ui/table';
import { ToolbarActions } from './ActionToolBar';
import { SearchBar } from './SearchBar';
import { TableHeaderRow } from './TableHeader';
import { TableRowComponent } from './TableRow';
import { Pagination } from './Pagination';
import { CustomTabs } from './CustomTab'; 
import type { HeadCell, Row, TableProps } from '@/types/table';
import { Button } from '@/components/ui/button';

import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Switch, Typography } from '@mui/material';

export const CustomTable = ({
  headcells,
  rows,
  pageName,
  labeldata,
  tablabel,
  isdropdown,
  tabsData,
  functions = {},
   onTabChange = () => {},
  customSelectOptions,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  hide,
  editOptions = [pageName === 'FTP Configuartion' ? 'Config' : 'Edit'],
  onClick,
  clickableColumn,
}: TableProps) => {
  const {
    addFn = () => {},
    optionHandler = () => {},
  } = functions;
 useEffect(() => {
  setHandledHeadCells(headcells);
}, [headcells]);
useEffect(() => {
  setFilteredRowsByFilter([]); 
  setCurrentPage(1); 
}, [rows])

  const [currentPage, setCurrentPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedTab, setSelectedTab] = React.useState(tabsData[0]?.value);
  const [handledHeadCells, setHandledHeadCells] = React.useState(headcells);
  const [filteredRowsByFilter, setFilteredRowsByFilter] = React.useState<Array<Row>>([]);

  const handleHeadCellsFromTable = (modifiedHeadcells: Array<HeadCell>) => {
    setHandledHeadCells(modifiedHeadcells);
  };

  const [sortConfig, setSortConfig] = React.useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const sortedRows = React.useMemo(() => {
    if (!sortConfig) return rows;

    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || bValue === undefined) return 0;

      const aStr = aValue.toString().toLowerCase();
      const bStr = bValue.toString().toLowerCase();

      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, sortConfig]);

const filteredRows = React.useMemo(() => {
  let tempRows = sortedRows;

  if (selectedTab === 'active') {
    tempRows = tempRows.filter((row) => row.status === 'Active');
  } else if (selectedTab === 'inactive') {
    tempRows = tempRows.filter((row) => row.status === 'Inactive');
  }

  return tempRows.filter((row) =>
    headcells.some((headcell) => {
      const cellValue = row[headcell.id] ? row[headcell.id].toString().toLowerCase() : '';
      return cellValue.includes(searchTerm.toLowerCase());
    }),
  );
}, [sortedRows, selectedTab, searchTerm, headcells]);
console.log(filteredRows);

  const handleSort = (columnId: string) => {
    setSortConfig((prev) => {
      if (prev?.key === columnId) {
        return {
          key: columnId,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key: columnId, direction: 'asc' };
    });
  };

  const excludedDownloadColumns = ['bankDetails', 'panDetails'];
  const downloadableRows = filteredRows.filter(
    (row) => !excludedDownloadColumns.some((column) => column in row),
  );

  const totalPages = Math.ceil(
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.length / rowsPerPage
      : filteredRows.length / rowsPerPage,
  );

  const paginatedRows =
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter
      : filteredRows.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleFilterTable = (filteredRow: Array<Row>) => {
    setFilteredRowsByFilter(filteredRow);
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handlePageSizeChange = (value: string | number) => {
    setRowsPerPage(Number(value));
    setCurrentPage(1);
  };

  function optionPopup(row: Row) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            disabled={!access.hasUpdateAccess}
            size="icon"
            className="cursor-pointer"
          >
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="end" className="w-32 cursor-pointer">
          {editOptions.map((option, index) => {
            const isDelete = option === 'Delete';
            return (
              <React.Fragment key={index}>
                {isDelete && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  className={
                    isDelete
                      ? 'bg-red-100 text-red-600 cursor-pointer hover:bg-red-200'
                      : 'cursor-pointer hover:bg-gray-50'
                  }
                  onClick={() => optionHandler(option, row)}
                >
                  {option}
                </DropdownMenuItem>
              </React.Fragment>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="w-full">
      {/* ✅ Conditional header and toolbar */}
      {pageName !== 'Quick Insights' && (
        <>
       <Card>
  <CardContent>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      {/* Left side: Page title */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <Typography style={{ fontSize: '15px', fontWeight: 'bold' }}>{pageName}</Typography>
      </div>

      {/* Conditionally render Tabs in the center or right */}
      {isdropdown && tablabel?.length > 0 && (
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
       
                     <CustomTabs
                       tabItems={tabsData}
                       selectedTab={selectedTab}
                       onTabChange={(val) => {
                         setSelectedTab(val);
                         onTabChange(val);
                       }}
                     />
                  
        </div>
      )}
      <div
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '10px',
        }}
      >
          {tabsData?.length > 0 && (
                      <CustomTabs
                     tabItems={tabsData}
                        selectedTab={selectedTab}
                        onTabChange={(val) => {
                          setSelectedTab(val);
                          onTabChange(val);
                        }}
                      />
                    )}

        <Typography>{labeldata}</Typography>

        {Array.isArray(customSelectOptions?.options) && (
          <select
            value={customSelectOptions.selectedValue}
            onChange={(e) => customSelectOptions.onChange(e.target.value)}
            className="border rounded px-2 py-1"
            style={{ width: '200px' }}
          >
            {customSelectOptions.options.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  </CardContent>
</Card>


          <div className="py-2">
            <Card>
              <CardContent className="flex justify-between">
                <SearchBar searchTerm={searchTerm} onChange={handleSearch} key={pageName + 'search'} />
                <ToolbarActions
                  access={access}
                  addFn={addFn}
                  hide={hide}
                  downloadableRows={downloadableRows}
                  pageName={pageName}
                  key={pageName + 'toolbar'}
                  headCells={headcells}
                  handleHeadCellsFromActions={handleHeadCellsFromTable}
                  handleFilter={handleFilterTable}
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* ✅ Table Section */}
      <Card className="h-[70dvh]">
        <CardContent className="flex flex-col justify-between py-2 w-full">
          <div className={filteredRows.length > 10 ? 'max-h-[600px] w-full overflow-auto' : 'overflow-visible'}>
            <Table key={pageName}>
              <TableHeader>
                <TableHeaderRow headcells={handledHeadCells} sortConfig={sortConfig} onSort={handleSort} />
              </TableHeader>
              <TableBody>
                {paginatedRows.map((row, idx) => (
                  <TableRowComponent
                    key={idx}
                    row={row}
                    headcells={handledHeadCells}
                    onAcknowledgeChange={(row) => {
    // Only called when switch turns true
    console.log("Acknowledged row:", row);
  }}
                    optionPopup={optionPopup}
                    onClick={onClick}
                    clickableColumn={clickableColumn}
                  />
                ))}
              </TableBody>
            </Table>

            {/* ✅ Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={goToPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handlePageSizeChange}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
