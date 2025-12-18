import React, { useState, useEffect } from 'react';
import { Edit } from 'lucide-react';
import { Table, TableBody, TableHeader } from '../ui/table';
import { ToolbarActions } from './ActionToolBar';
import CustomField from './CustomFields'
import { SearchBar } from './SearchBar';
import { TableHeaderRow } from './TableHeader';
import { TableRowComponent } from './TableRow';
import { useAppForm } from '@/hooks/app.form'
import { Pagination } from './Pagination';
import type { Field } from '@/types/form'
import { CustomTabs } from './CustomTab';
import { Switch } from '@/components/ui/switch'
import type { HeadCell, Row, TableProps } from '@/types/table';
import { Button } from '@/components/ui/button';
import TableCard from "@/components/table/stringTable";
import { Siteoverview } from "../Site/siteoverview";
import { CommonSelect } from '../ui/CommonSelect';
import {  Replace } from "lucide-react";
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Typography } from '@mui/material'
import Loader from '@/utils/common/components/loader'

export const DocumentTable = ({
  headcells,
  rows,
  pageName,
  labeldata,
  labeldatas,
  details,
  fields,
  tablabel,
  isdropdown,
  buttonLabel,
   initialValues,
  submitFunctionsdata,
  tabsData,
    options,
  functions = {},
  onTabChange = () => {},
  onAcknowledgeChange,
  onDownloaddata,
  ondelete,
  ondownloadreport,
  onCheckeddataChange,
  onEyechange,
  customSelectOptions,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  hide,
  editOptions = [pageName === 'FTP Configuartion' ? 'Config' : 'Edit'],
  onClick,
  clickableColumn,
  isTableLoading,
}: TableProps) => {
   const form = useAppForm({
      defaultValues: initialValues,
      onSubmit: ({ value }) => {
        submitFunctionsdata?.(value)
      },
    })
  const { addFn = () => {}, optionHandler = () => {},} = functions

  useEffect(() => {
    setHandledHeadCells(headcells)
  }, [headcells])

  const [currentPage, setCurrentPage] = React.useState(1)
  const [rowsPerPage, setRowsPerPage] = React.useState(5)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [selectedTab, setSelectedTab] = React.useState(tabsData[0]?.value)
  const [handledHeadCells, setHandledHeadCells] = React.useState(headcells)
  const [filteredRowsByFilter, setFilteredRowsByFilter] = React.useState<
    Array<Row>
  >([])
  const handleHeadCellsFromTable = (modifiedHeadcells: Array<HeadCell>) => {
    setHandledHeadCells(modifiedHeadcells)
  }

  const [sortConfig, setSortConfig] = React.useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)
const priorityOrder = { Low: 1, Medium: 2, High: 3 };
const sortedRows = React.useMemo(() => {
  if (!sortConfig?.key) return rows;

  return [...rows].sort((a, b) => {
    const key = sortConfig.key;

    // ✅ Custom priority sorting
    if (key === "priority") {
      const aVal = priorityOrder[a.priority] ?? 0;
      const bVal = priorityOrder[b.priority] ?? 0;

      return sortConfig.direction === "asc"
        ? aVal - bVal
        : bVal - aVal;
    }

    // ------- EXISTING CODE BELOW ---------
    const valA = a[key];
    const valB = b[key];

    const isEmpty = (v) =>
      v === null || v === undefined || v === "" || v === "-";

    const normalizeNum = (v) => (isEmpty(v) ? 0 : Number(v));

    const aNum = normalizeNum(valA);
    const bNum = normalizeNum(valB);

    const bothNumeric = !isNaN(aNum) && !isNaN(bNum);

    if (bothNumeric) {
      return sortConfig.direction === "asc" ?
        aNum - bNum : bNum - aNum;
    }

    const aStr = isEmpty(valA) ? "" : String(valA).toLowerCase();
    const bStr = isEmpty(valB) ? "" : String(valB).toLowerCase();

    if (aStr < bStr) return sortConfig.direction === "asc" ? -1 : 1;
    if (aStr > bStr) return sortConfig.direction === "asc" ? 1 : -1;

    return 0;
  });
}, [rows, sortConfig]);

  const filteredRows = React.useMemo(() => {
    let tempRows = sortedRows

    if (selectedTab === 'active') {
      tempRows = tempRows.filter((row) => row.status === 'Active')
    } else if (selectedTab === 'inactive') {
      tempRows = tempRows.filter((row) => row.status === 'Inactive')
    }

  return tempRows.filter((row) =>
  headcells.some((headcell) => {
    const value = row[headcell.id]
    console.log('CustomTable row:', row)

    const cellValue =
      typeof value === 'string' || typeof value === 'number'
        ? value.toString().toLowerCase()
        : ''
        
    return cellValue.includes(searchTerm.toLowerCase())
  }),
)

  }, [sortedRows, selectedTab, searchTerm, headcells])

  const handleSort = (columnId: string) => {
    console.log(columnId);
    
    setSortConfig((prev) => {
      if (prev?.key === columnId) {
        return {
          key: columnId,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        }
      }
      return { key: columnId, direction: 'asc' }
    })
  }

const idToLabelMap = handledHeadCells
  .filter(cell => cell.view)
  .reduce((acc, cell) => {
    acc[cell.id] = cell.label;
    return acc;
  }, {} as Record<string, string>);

const visibleHeadCells = handledHeadCells.filter(cell => cell.view);
const downloadableRows = filteredRows.map(row => {
  const newRow: Record<string, any> = {};
  
  visibleHeadCells.forEach(cell => {
    const key = cell.label;
    const id = cell.id;
    // Skip the action column when creating downloadable rows
    if (id in row && id !== 'action') {
      newRow[key] = row[id];
    }
  });

  return newRow;
});
  const totalPages = Math.ceil(
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.length / rowsPerPage
      : filteredRows.length / rowsPerPage,
  )

  const paginatedRows =
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter
      : filteredRows.slice(
          (currentPage - 1) * rowsPerPage,
          currentPage * rowsPerPage,
        )

  const handleFilterTable = (filteredRow: Array<Row>) => {
    setFilteredRowsByFilter(filteredRow)
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page)
  }

  const handlePageSizeChange = (value: string | number) => {
    setRowsPerPage(Number(value))
    setCurrentPage(1)
  }
  const  data= sessionStorage.getItem('userMapDetails');

if (!data) return;
  const userMapDetails = JSON.parse(data); // convert string → array

  const customerConfig = userMapDetails.find(
    (item: any) => item.activityName === 'alarms'
  );

const ackflag=customerConfig?.edit===1?true:false;



function optionPopup(row: Row) {
  return (
    <div className="flex items-center gap-2">

      {/* Edit Button — always shown */}
      <Button
        variant="ghost"
        disabled={!access.hasUpdateAccess}
        size="icon"
        className="cursor-pointer"
        onClick={() => optionHandler("Edit", row)}
      >
        <Edit className="w-4 h-4" />
      </Button>

      {/* Show Find & Replace button ONLY for Site Configuration */}
      {pageName === "Site Configuration" && (
        <Button
          variant="ghost"
          disabled={!access.hasUpdateAccess}
          size="icon"
          className="cursor-pointer"
          onClick={() => optionHandler("FindReplace", row)}
        >
<Replace className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}
console.log(access.hasUpdateAccess);

function optionackPopup(row: Row) {
  return (
    <Button
      variant="ghost"
         disabled={!ackflag}
      size="icon"
      className="cursor-pointer"
      
    >
      <Switch
                checked={!!row.ackflag} // force boolean
                onCheckedChange={(checked: boolean) => {
                  onAcknowledgeChange?.({ ...row, ackflag: checked })
                }}
                style={{
                  backgroundColor: row.ackflag ? '#4caf50' : '#f44336',
                  color: 'white',
                  borderRadius: '12px',
                }}
              />
    </Button>
  );
}

  function handleDownload(row: Row) {
    onDownloaddata?.(row)
  }
   function handleDelete(row:Row) {
    console.log(row,"row");
 
    ondelete?.(row)
  }
   function handleftpbutton(row: Row) {
    optionHandler?.('Edit',row)
  }
  function handleOnclick(row: Row) {
    onClick?.(row)
  }
 function handleChckbox(row: Row) {
  console.log(row);
  
    onCheckeddataChange?.(row)
  }
  function handleEyechange(row: Row) {
    onEyechange?.(row)
  }

  return (
    <div className="w-full text-gray-900  dark:text-gray-100">
 
    
        <Card className=" bg-white dark:bg-gray-900 dark:text-gray-100">
          <CardContent className="flex flex-col justify-between  w-full">
            {isTableLoading ? ( <div className="flex justify-center items-center ">
          <Loader />
        </div>):(
            <div
           
            >
              <Table key={pageName} className="dark:text-gray-100">
                <TableHeader>
                  <TableHeaderRow
                    headcells={handledHeadCells}
                    sortConfig={sortConfig}
                    onSort={handleSort}
                  />
                </TableHeader>
                <TableBody>
                  {paginatedRows.map((row, idx) => (
                    <TableRowComponent
                      key={idx}
                      row={row}
                      optionackPopup={optionackPopup}
                      headcells={handledHeadCells}

                      onDelete={handleDelete}
                      handlestatus={handleOnclick}
                      ondownloadreport={handleDownload}
                      ftpbutton={handleftpbutton}
                      clickableColumn={clickableColumn}
                      selectedRowId={''}
                
                    />
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={goToPage}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={handlePageSizeChange}
              />
            </div>)}
          </CardContent>
        </Card>
     

    </div>
  )
}