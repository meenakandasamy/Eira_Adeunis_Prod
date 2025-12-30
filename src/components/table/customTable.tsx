import React, { useState, useEffect } from 'react'
import { Edit } from 'lucide-react'
import { Table, TableBody, TableHeader } from '../ui/table'
import { ToolbarActions } from './ActionToolBar'
import CustomField from './CustomFields'
import { SearchBar } from './SearchBar'
import { TableHeaderRow } from './TableHeader'
import { TableRowComponent } from './TableRow'
import { useAppForm } from '@/hooks/app.form'
import { Pagination } from './Pagination'
import type { Field } from '@/types/form'
import { CustomTabs } from './CustomTab'
import { Switch } from '@/components/ui/switch'
import type { HeadCell, Row, TableProps } from '@/types/table'
import { Button } from '@/components/ui/button'
import TableCard from '@/components/table/stringTable'
import { Siteoverview } from '../Site/siteoverview'
import { CommonSelect } from '../ui/commonSelect'
import { Replace } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Typography } from '@mui/material'
import Loader from '@/utils/common/components/loader'

export const CustomTable = ({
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
  secondarySelectOptions,
  tabsData,
  options,
  istooltip,
  functions = {},
  onTabChange = () => {},
  onAcknowledgeChange,
  onDownloaddata,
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
  roleId,
}: TableProps) => {
  console.log('CustomTable received roleId:', roleId, typeof roleId)
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      submitFunctionsdata?.(value)
    },
  })
  const {
    addFn = () => {},
    optionHandler = () => {},
    handleDelete = () => {},
  } = functions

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
const priorityOrder: Record<any, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
}
  const sortedRows = React.useMemo(() => {
    if (!sortConfig?.key) return rows

    return [...rows].sort((a, b) => {
      const key = sortConfig.key

      // ✅ Custom priority sorting
      if (key === 'priority') {
        const aVal = priorityOrder[a.priority] ?? 0
        const bVal = priorityOrder[b.priority] ?? 0

        return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal
      }

      // ------- EXISTING CODE BELOW ---------
      const valA = a[key]
      const valB = b[key]

      const isEmpty = (v: any) =>
        v === null || v === undefined || v === '' || v === '-'

      const normalizeNum = (v: any) => (isEmpty(v) ? 0 : Number(v))

      const aNum = normalizeNum(valA)
      const bNum = normalizeNum(valB)

      const bothNumeric = !isNaN(aNum) && !isNaN(bNum)

      if (bothNumeric) {
        return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum
      }

      const aStr = isEmpty(valA) ? '' : String(valA).toLowerCase()
      const bStr = isEmpty(valB) ? '' : String(valB).toLowerCase()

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
    console.log(columnId)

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
    .filter((cell) => cell.view)
    .reduce(
      (acc, cell) => {
        acc[cell.id] = cell.label
        return acc
      },
      {} as Record<string, string>,
    )

  const visibleHeadCells = handledHeadCells.filter((cell) => cell.view)
  const downloadableRows = filteredRows.map((row) => {
    const newRow: Record<string, any> = {}

    visibleHeadCells.forEach((cell) => {
      const key = cell.label
      const id = cell.id
      // Skip the action column when creating downloadable rows
      if (id in row && id !== 'action') {
        newRow[key] = row[id]
      }
    })

    return newRow
  })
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
  const data = sessionStorage.getItem('userMapDetails')

  if (!data) return
  const userMapDetails = JSON.parse(data) // convert string → array

  const customerConfig = userMapDetails.find(
    (item: any) => item.activityName === 'alarms',
  )

  const ackflag = customerConfig?.edit === 1 ? true : false

function optionPopup(row: Row) {
  return (
    <div className="flex items-center gap-2">
      {/* Edit Button with Tooltip */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              disabled={!access.hasUpdateAccess}
              size="icon"
              className="cursor-pointer"
              onClick={() => optionHandler('Edit', row)}
            >
              <Edit className="w-4 h-4" />
            </Button>
          </TooltipTrigger>

          <TooltipContent>
            <span>Edit</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Show Find & Replace button ONLY for Site Configuration */}
      {pageName === 'Site Configuration' && roleId === 303 && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                disabled={!access.hasUpdateAccess}
                size="icon"
                className="cursor-pointer"
                onClick={() => optionHandler('FindReplace', row)}
              >
                <Replace className="w-4 h-4" />
              </Button>
            </TooltipTrigger>

            <TooltipContent>
              <span>Subscription</span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  )
}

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
    )
  }

  function handleDownload(row: Row) {
    onDownloaddata?.(row)
  }
  function handleReport(row: Row) {
    console.log(row, 'row')

    ondownloadreport?.(row)
  }
  function handleftpbutton(row: Row) {
    optionHandler?.('Edit', row)
  }
  function handleOnclick(row: Row) {
    onClick?.(row)
  }
  function handleChckbox(row: Row) {
    console.log(row)

    onCheckeddataChange?.(row)
  }
  function handleEyechange(row: Row) {
    onEyechange?.(row)
  }
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
    setCurrentPage(1)
  }

  return (
    <div className="w-full text-gray-900 dark:text-gray-100">
      {pageName !== 'Quick Insights' && (
        <>
          {/* Header Card */}
          <Card className="dark:bg-gray-800 dark:border-gray-500">
            <CardContent className="flex flex-col items-center justify-center gap-16 md:flex-row md:items-center md:justify-between">
              {/* Page Name */}
              <div className="text-lg font-semibold flex items-center justify-center md:mr-3 mb-3 md:mb-0">
                {pageName}
              </div>

              {/* Tabs */}
              {tabsData?.length > 0 && (
                <div className="w-full  flex justify-center md:w-auto">
                  <CustomTabs
                    tabItems={tabsData}
                    selectedTab={selectedTab}
                    onTabChange={(val: any) => {
                      setSelectedTab(val)
                      setCurrentPage(1)
                      onTabChange(val)
                    }}
                  />
                </div>
              )}

              <div className="flex items-center gap-4 w-full md:w-auto mt-4 md:mt-0">
                {/* Label */}
                <Typography className="text-sm whitespace-nowrap">
                  {labeldata}
                </Typography>
                {Array.isArray(customSelectOptions?.options) && (
                  <CommonSelect
                    value={customSelectOptions.selectedValue}
                    options={customSelectOptions.options}
                    onChange={customSelectOptions.onChange}
                    //  disabled={customSelectOptions.disabled}
                  />
                )}
                {pageName === 'Expected Data' &&
    secondarySelectOptions &&
    Array.isArray(secondarySelectOptions.options) && (
      <>
        <Typography className="text-sm whitespace-nowrap">
          {secondarySelectOptions.label ?? 'Year:'}
        </Typography>

        <CommonSelect
          value={secondarySelectOptions.selectedValue}
          options={secondarySelectOptions.options}
          onChange={secondarySelectOptions.onChange}
        />
      </>
    )}
                {/* SiteMap  customerName */}
                {/* 
                <Typography className="text-sm whitespace-nowrap">
                  {labeldatas}
                </Typography>
                {Array.isArray(customSelectOptions?.optionsdata) && (
            <CommonSelect
            labeldata={labeldatas}
  value={customSelectOptions.selectedValuedata}
  options={customSelectOptions.optionsdata}
  onChange={customSelectOptions.onChangedata}
  disabled={customSelectOptions.disabled}
/>
)} */}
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
                    handleDelete={handleDelete}
                    ExcelUpload={function (): void {
                      throw new Error('Function not implemented.')
                    }}
                  />
                </CardContent>
              </Card>
            )}
          </div>

          <div className="py-1">
            {pageName === 'Subscription' && (
              <Card className="dark:bg-gray-800 dark:border-gray-500">
                <CardContent className="flex flex-col gap-4 items-center sm:flex-row sm:justify-between sm:items-center">
                  <CustomField
                    fields={fields}
                    options={options}
                    buttonLabel={buttonLabel}
                    form={form}
                    submitFunctionsdata={submitFunctionsdata}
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
          <Siteoverview details={details ?? []} />
        </div>
      ) : selectedTab === 'stringdata' ? (
        <div>
          <TableCard row={rows} />
        </div>
      ) : (
        <Card className=" bg-white dark:bg-gray-900 dark:text-gray-100">
          <CardContent className="flex flex-col justify-between  w-full">
            {isTableLoading ? (
              <div className="flex justify-center items-center h-[80vh]">
                <Loader />
              </div>
            ) : (
              <div className="flex flex-col h-full">
                <div
                  className={
                    filteredRows.length > 10
                      ? 'max-h-[600px] w-full overflow-auto flex-1'
                      : 'overflow-visible flex-1'
                  }
                  style={{ fontSize: 'inherit' }}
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
                          optionPopup={optionPopup}
                          onClick={handleOnclick}
                          handlestatus={handleOnclick}
                          downloaddata={handleDownload}
                          ftpbutton={handleftpbutton}
                          clickableColumn={clickableColumn}
                          istooltip={istooltip}
                          selectedRowId={''}
                          ondownloadreport={handleReport}
                          optioneyePopup={handleEyechange}
                          onCheckeddataChange={handleChckbox}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>{' '}
                {/* Close scrollable div here */}
                {/* Pagination - OUTSIDE the scrollable div */}
                <div className="sticky bottom-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 pt-2">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={goToPage}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={handlePageSizeChange}
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
