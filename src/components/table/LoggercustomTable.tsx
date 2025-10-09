import React, { useState, useEffect, useMemo } from 'react'
import { EllipsisVertical } from 'lucide-react'
import { Table, TableBody, TableHeader } from '../ui/table'
import type { Field } from '@/types/form'
import { useAppForm } from '@/hooks/app.form'
import { TableHeaderRow } from './TableHeader'
import { TableRowComponent } from './TableRow'
import { Pagination } from './Pagination'
import { CustomTabs } from './CustomTab'
import { ToolbarActions } from './ActionToolBar'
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

import { toast } from 'sonner'
import ExcelJS from 'exceljs'

export const LoggerTable = ({
  headcells,
  rows,
  styles,
  pageName,
  labeldata: _labeldata,
  details,
  tabsData,
  fields,
  exceldata,
  fieldsdata: _fieldsdata,
  initialValues,
  options,
  hide,
  selectedTab,
  submitFunctionsdata,
  functions = {},
  onTabChange = () => {},
  onAcknowledgeChange,
  customSelectOptions: _customSelectOptions,
  buttonLabel,
  disabled,
  downloadlabel: _downloadlabel,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  editOptions = [pageName === 'FTP Configuartion' ? 'Config' : 'Edit'],
  onClick,
  clickableColumn,
}: TableProps) => {
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      submitFunctionsdata?.(value)
    },
  })

  const {
    addFn = () => {},
    optionHandler = () => {},
    ExcelUpload = () => {},
  } = functions

  const [handledHeadCells, setHandledHeadCells] =
    useState<Array<HeadCell>>(headcells)
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, _setSearchTerm] = useState('')
  const [filteredRowsByFilter, setFilteredRowsByFilter] = useState<Array<Row>>(
    [],
  )

  useEffect(() => {
    setHandledHeadCells(headcells)
  }, [headcells])

  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)

  const sortedRows = useMemo(() => {
    if (!sortConfig) return rows
    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key]
      const bValue = b[sortConfig.key]
      if (aValue === undefined || bValue === undefined) return 0
      const aStr = aValue.toString().toLowerCase()
      const bStr = bValue.toString().toLowerCase()
      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [rows, sortConfig])

  const filteredRows = useMemo(() => {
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
    (filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.length
      : filteredRows.length) / rowsPerPage,
  )

  const paginatedRows =
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.slice(
          (currentPage - 1) * rowsPerPage,
          currentPage * rowsPerPage,
        )
      : filteredRows.slice(
          (currentPage - 1) * rowsPerPage,
          currentPage * rowsPerPage,
        )

  const handleFilterTable = (filteredRow: Array<Row>) => {
    setFilteredRowsByFilter(filteredRow)
    setCurrentPage(1)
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
            className="cursor-pointer dark:text-gray-200"
          >
            <EllipsisVertical />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-32 cursor-pointer bg-white dark:bg-gray-800"
        >
          {editOptions?.map((option, index) => {
            const isDelete = option === 'Delete'
            return (
              <React.Fragment key={index}>
                {isDelete && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  className={
                    isDelete
                      ? 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300 cursor-pointer hover:bg-red-200 dark:hover:bg-red-800'
                      : 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 dark:text-gray-200'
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

  const disabledStyle = { opacity: 0.6, cursor: 'not-allowed' }

  return (
    <div className="w-full dark:bg-gray-900 dark:text-gray-100">
      {pageName !== 'Quick Insights' && (
        <>
          <Card className="dark:bg-gray-800 dark:border-gray-500">
            <CardContent className="flex flex-col items-center justify-center gap-16 md:flex-row md:items-center md:justify-between">
              <div className="text-lg font-semibold flex items-center justify-center md:mr-3 dark:text-gray-100">
                {pageName}
              </div>

              {tabsData?.length > 0 && (
                <div className="w-full flex justify-center md:w-auto">
                  <CustomTabs
                    tabItems={tabsData}
                    selectedTab={selectedTab}
                    onTabChange={(val) => {
                      if (val) onTabChange(val as unknown as any)
                    }}
                  />
                </div>
              )}
              <div>
                <ToolbarActions
                  access={access}
                  addFn={addFn}
                  hide={hide}
                  downloadableRows={downloadableRows}
                  pageName={pageName}
                  key={pageName + 'toolbar'}
                  headCells={headcells}
                  downloadexceltemplate={exceldata}
                  handleHeadCellsFromActions={setHandledHeadCells}
                  handleFilter={handleFilterTable}
                  ExcelUpload={ExcelUpload}
                  onUploadFile={async (file) => {
                    const arrayBuffer = await file.arrayBuffer()
                    const workbook = new ExcelJS.Workbook()
                    await workbook.xlsx.load(arrayBuffer)
                    toast.success(
                      `Parsed ${workbook.worksheets[0].rowCount - 1} rows`,
                    )
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              e.stopPropagation()
              form.handleSubmit()
            }}
          >
            <div className="py-2">
              <Card className="dark:bg-gray-800 dark:border-gray-500">
                <CardContent className="flex flex-col gap-2 items-center sm:flex-row sm:items-center">
                  {fields?.map((fieldItem: Field) => (
                    <div
                      key={fieldItem.name}
                      className="dark:text-gray-200  w-1/3"
                    >
                      <form.AppField name={fieldItem.name} validators={{}}>
                        {(fieldProps) =>
                          fieldItem.type === 'text' ? (
                            <fieldProps.TextField
                              label={fieldItem.label}
                              placeholder={fieldItem.placeholder}
                              // styles={
                              //   fieldItem.disabled
                              //     ? disabledStyle
                              //     : fieldItem.styles
                              // }
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value)
                                form.setFieldValue(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'select' ? (
                            <fieldProps.SelectField
                              label={fieldItem.label}
                              values={options?.[fieldItem.name] ?? []}
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value, form)
                                form.setFieldValue(name, value)
                              }}
                              styles={fieldItem.styles}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'button' ? (
                            <form.AppForm>
                              <form.buttonField
                                label={buttonLabel || 'Submit'}
                                disabled={disabled}
                                className={
                                  styles?.submitButton ||
                                  'w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500'
                                }
                                buttonType="submit"
                              />
                            </form.AppForm>
                          ) : null
                        }
                      </form.AppField>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </form>
        </>
      )}

      {selectedTab === 'overview' ? (
        <Siteoverview details={details ?? []} />
      ) : selectedTab === 'stringdata' ? (
        <TableCard row={rows} />
      ) : (
        <Card className="h-[70dvh] dark:bg-gray-800 dark:border-gray-500">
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
                <TableBody>
                  {paginatedRows.map((row, idx) => (
                    <TableRowComponent
                      key={idx}
                      row={row}
                      onAcknowledgeChange={onAcknowledgeChange}
                      headcells={handledHeadCells}
                      optionPopup={optionPopup}
                      onClick={onClick}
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
