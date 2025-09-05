import React, { useState, useEffect } from 'react'
import { EllipsisVertical } from 'lucide-react'
import { Table, TableBody, TableHeader } from '../ui/table'
import { ToolbarActions } from './ActionToolBar'
import { SearchBar } from './SearchBar'
import { TableHeaderRow } from './TableHeader'
import { TableRowComponent } from './TableRow'
import { Pagination } from './Pagination'
import { CustomTabs } from './CustomTab'
import type { HeadCell, Row, TableProps } from '@/types/table'
import { Button } from '@/components/ui/button'
import TableCard from '@/components/table/stringTable'
import { Siteoverview } from '../Site/siteoverview'

import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Typography } from '@mui/material'

export const CustomTable = ({
  headcells,
  rows,
  pageName,
  labeldata,
  labeldatas,
  details,
  tablabel,
  isdropdown,
  tabsData,
  functions = {},
  onTabChange = () => {},
  onAcknowledgeChange,
  onDownloaddata,
  customSelectOptions,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  hide,
  editOptions = [pageName === 'FTP Configuartion' ? 'Config' : 'Edit'],
  onClick,
  clickableColumn,
}: TableProps) => {
  const { addFn = () => {}, optionHandler = () => {} } = functions

  useEffect(() => {
    setHandledHeadCells(headcells)
  }, [headcells])

  const [currentPage, setCurrentPage] = React.useState(1)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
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

  const sortedRows = React.useMemo(() => {
    if (!sortConfig) return rows

    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key]
      const bValue = b[sortConfig.key]

      if (aValue == null || bValue == null) return 0 // covers both null and undefined

      const aStr = String(aValue).toLowerCase()
      const bStr = String(bValue).toLowerCase()

      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [rows, sortConfig])

  const filteredRows = React.useMemo(() => {
    let tempRows = sortedRows

    if (selectedTab === 'active') {
      tempRows = tempRows.filter((row) => row.status === 'Active')
    } else if (selectedTab === 'inactive') {
      tempRows = tempRows.filter((row) => row.status === 'Inactive')
    }

    return tempRows.filter((row) =>
      headcells.some((headcell) => {
        const cellValue = row[headcell.id]
          ? row[headcell.id].toString().toLowerCase()
          : ''
        return cellValue.includes(searchTerm.toLowerCase())
      }),
    )
  }, [sortedRows, selectedTab, searchTerm, headcells])

  const handleSort = (columnId: string) => {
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

  const excludedDownloadColumns = ['bankDetails', 'panDetails']
  const downloadableRows = filteredRows.filter(
    (row) => !excludedDownloadColumns.some((column) => column in row),
  )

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

        <DropdownMenuContent
          align="end"
          className="w-32 cursor-pointer bg-white dark:bg-gray-800 dark:text-gray-100"
        >
          {editOptions.map((option, index) => {
            const isDelete = option === 'Delete'
            return (
              <React.Fragment key={index}>
                {isDelete && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  className={
                    isDelete
                      ? 'bg-red-100 text-red-600 cursor-pointer hover:bg-red-200 dark:hover:bg-red-700'
                      : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700'
                  }
                  onClick={() => optionHandler(option, row)}
                >
                  {option}
                </DropdownMenuItem>
              </React.Fragment>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  function handleAcknowledgeChange(row: Row) {
    onAcknowledgeChange?.(row)
  }
  function handleDownload(row: Row) {
    onDownloaddata?.(row)
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  return (
    <div className="w-full text-gray-900 dark:text-gray-100">
      {pageName !== 'Quick Insights' && (
        <>
          {/* Header Card */}
          <Card className="dark:bg-gray-800 dark:border-gray-500">
            <CardContent className="flex flex-col items-center justify-center gap-16 md:flex-row md:items-center md:justify-between">
              {/* Page Name */}
              <div className="text-lg font-semibold flex items-center justify-center md:mr-3">
                {pageName}
              </div>

              {/* Tabs */}
              {tabsData?.length > 0 && (
                <div className="w-full  flex justify-center md:w-auto">
                  <CustomTabs
                    tabItems={tabsData}
                    selectedTab={selectedTab}
                    onTabChange={(val) => {
                      setSelectedTab(val)
                      onTabChange(val)
                    }}
                  />
                </div>
              )}

              <div className="flex items-center gap-4 w-full md:w-auto">
                {/* Label */}
                <Typography className="text-sm whitespace-nowrap">
                  {labeldata}
                </Typography>

                {/* First Dropdown */}
                {Array.isArray(customSelectOptions?.options) && (
                  <select
                    value={customSelectOptions.selectedValue}
                    onChange={(e) =>
                      customSelectOptions.onChange(e.target.value)
                    }
                    className="border rounded px-2 py-1 w-full sm:max-w-[200px] md:max-w-[250px] dark:bg-[var(--background)] lg:max-w-[300px]"
                  >
                    {customSelectOptions.options.map((option, index) => (
                      <option>{option}</option>
                    ))}
                  </select>
                )}
                <Typography className="text-sm whitespace-nowrap">
                  {labeldatas}
                </Typography>
                {Array.isArray(customSelectOptions?.optionsdata) && (
                  <select
                    value={customSelectOptions?.selectedValuedata ?? ''}
                    onChange={(e) =>
                      customSelectOptions?.onChangedata?.(e.target.value)
                    }
                    className="border rounded px-2 py-1 w-full sm:max-w-[200px] md:max-w-[250px] dark:bg-[var(--background)] lg:max-w-[300px]"
                  >
                    {customSelectOptions.optionsdata.map(
                      (optionsdata, index) => (
                        <option key={index} value={optionsdata}>
                          {optionsdata}
                        </option>
                      ),
                    )}
                  </select>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Toolbar Card */}
          <div className="py-2">
            {pageName !== 'Site Summary' && pageName !== 'Alarms' && (
              <Card className="dark:bg-gray-800 dark:border-gray-500">
                <CardContent className="flex flex-col gap-4 items-center sm:flex-row sm:justify-between sm:items-center">
                  <SearchBar
                    searchTerm={searchTerm}
                    onChange={handleSearch}
                    key={pageName + 'search'}
                  />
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
                    ExcelUpload={function (): void {
                      throw new Error('Function not implemented.')
                    }}
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </>
      )}

      {/* Table Area */}
      {selectedTab === 'overview' ? (
        <div>
          <Siteoverview details={details} />
        </div>
      ) : selectedTab === 'stringdata' ? (
        <div>
          <TableCard row={rows} />
        </div>
      ) : (
        <Card className="h-[70dvh] dark:bg-gray-800 dark:border-gray-500 bg-white  dark:text-gray-100">
          <CardContent className="flex flex-col justify-between py-2 w-full">
            <div
              className={
                filteredRows.length > 10
                  ? 'max-h-[600px] w-full overflow-auto'
                  : 'overflow-visible'
              }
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
                      onAcknowledgeChange={handleAcknowledgeChange}
                      headcells={handledHeadCells}
                      optionPopup={optionPopup}
                      onClick={onClick}
                      Downloaddata={handleDownload}
                      clickableColumn={clickableColumn}
                      selectedRowId={''}
                      optioneyePopup={function (data: Row): void {
                        throw new Error('Function not implemented.')
                      }}
                      onCheckeddataChange={function (row: Row): void {
                        throw new Error('Function not implemented.')
                      }}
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
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
