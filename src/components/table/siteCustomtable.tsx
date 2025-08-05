import React, { useState,useEffect } from 'react';
import { EllipsisVertical } from 'lucide-react';

import { Table, TableBody, TableHeader } from '../ui/table';
import { TableHeaderRow } from './TableHeader';
import { TableRowComponent } from './TableRow';
import { Pagination } from './Pagination';
import { CustomTabs } from './CustomTab'; 
import TableCard from "@/components/table/stringTable";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Typography } from '@mui/material';

import {Siteoverview} from "../Site/siteoverview"
import type { HeadCell, Row, TableProps } from '@/types/table';

export const SiteCutomtable = ({
  headcells,
  rows,
  pageName,
  labeldata,
  details,
  tabsData,
  tablabel,
  isdropdown,
  functions = {},
  onTabChange = () => {},
  customSelectOptions,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  editOptions = [pageName === "FTP Configuration" ? "Config" : "Edit"],
  onClick,
  clickableColumn,
}: TableProps) => {
  const {
    addFn = () => {},
    optionHandler = () => {},
  } = functions;
console.log(headcells,"headcells");

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTab, setSelectedTab] = useState<string | undefined>("overview");
 useEffect(() => {
  setHandledHeadCells(headcells);
}, [headcells]);
  
  const [handledHeadCells, setHandledHeadCells] = useState(headcells);
  console.log(handledHeadCells,"handledHeadCells");
  
  const [filteredRowsByFilter, setFilteredRowsByFilter] = useState<Array<Row>>([]);
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
  function handleHeadCellsFromTable(modifiedHeadcells: Array<HeadCell>) {
    setHandledHeadCells(modifiedHeadcells);
  }

  const sortedRows = React.useMemo(() => {
    if (!sortConfig) return rows;
    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key]?.toString().toLowerCase() || '';
      const bValue = b[sortConfig.key]?.toString().toLowerCase() || '';
      return sortConfig.direction === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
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
      headcells.some((headcell) =>
        row[headcell.id]?.toString().toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [sortedRows, selectedTab, searchTerm, headcells]);

  const paginatedRows =
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter
      : filteredRows.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const totalPages = Math.ceil(
    (filteredRowsByFilter.length > 0 ? filteredRowsByFilter.length : filteredRows.length) /
      rowsPerPage
  );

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

  const optionPopup = (row: Row) => (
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
                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                    : 'hover:bg-gray-50'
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

  return (
    <div className="w-full">
      {/* Page Title */}
      <Card>
        <CardContent className="flex justify-between items-center">
          <Typography style={{ fontSize: '15px', fontWeight: 'bold' }}>
            {pageName}
          </Typography>
        </CardContent>
      </Card>

      {/* Tabs and Filter */}
  <div className="py-2">
  {/* <Card>
    <CardContent className="flex flex-wrap justify-end items-center gap-4">
      {customSelectOptions?.options?.length > 0 && (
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

      {tablabel?.length > 0 && (
        <CustomTabs
          tabItems={tabsData}
          selectedTab={selectedTab}
          onTabChange={(val) => {
            setSelectedTab(val);
            onTabChange(val);
          }}
        />
      )}
    </CardContent>
  </Card> */}
   <Card>
  <CardContent className="flex flex-col items-center justify-center md:flex-row md:items-center md:justify-between">
    <div className="text-lg font-semibold flex items-center justify-center gap-10 md:mr-3">
      <div>

      </div>
      <div className=' gap-10 '>
     {customSelectOptions?.options?.length > 0 && (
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
    <div className="flex flex-col items-center justify-center gap-10  md:gap-4 md:flex-row md:items-center md:justify-between  w-full md:w-auto">
  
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
      </div>
      </CardContent>
      </Card>
</div>


     {selectedTab==="overview"?(<div><Siteoverview details={details}/></div>):selectedTab==="stringdata"?(<div><TableCard row={rows}/></div>):(
      <Card className="h-[70dvh]">
        <CardContent className="flex flex-col justify-between py-2 w-full">
          <div
            className={
              filteredRows.length > 10
                ? 'max-h-[600px] w-full overflow-auto'
                : 'overflow-visible'
            }
          >
            <Table key={pageName}>
              <TableHeader>
                <TableHeaderRow
                  headcells={handledHeadCells}
                  sortConfig={sortConfig}
                  onSort={handleSort}
                />
              </TableHeader>
              <TableBody >
                {paginatedRows.map((row, idx) => (
                  <TableRowComponent
                    key={idx}
                    row={row}
                    headcells={handledHeadCells}
                    optionPopup={optionPopup}
                    onClick={onClick}
                    clickableColumn={clickableColumn}
                  />
                ))}
              </TableBody>
            </Table>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={goToPage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handlePageSizeChange}
            />
          </div>
        </CardContent>
      </Card>)}
    </div>
  );
};
