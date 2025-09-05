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
// removed unused imports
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
  console.log(disabled)

  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      submitFunctionsdata?.(value)
    },
  })
  console.log(exceldata, 'exceldata')

  const {
    addFn = () => {},
    optionHandler = () => {},
    ExcelUpload = () => {},
  } = functions
  const handleHeadCellsFromTable = (modifiedHeadcells: Array<HeadCell>) => {
    setHandledHeadCells(modifiedHeadcells)
  }

  const [handledHeadCells, setHandledHeadCells] =
    useState<Array<HeadCell>>(headcells)
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(10)
  const [searchTerm, _setSearchTerm] = useState('')
  const [filteredRowsByFilter, setFilteredRowsByFilter] = useState<Array<Row>>(
    [],
  )

  // Sync handledHeadCells when headcells prop changes
  useEffect(() => {
    setHandledHeadCells(headcells)
  }, [headcells])

  // Sort config state
  const [sortConfig, setSortConfig] = useState<{
    key: string
    direction: 'asc' | 'desc'
  } | null>(null)

  // Sort rows memoized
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

  // Filter rows by tab and search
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

  // Sort handler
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

  // Exclude certain columns for downloads
  const excludedDownloadColumns = ['bankDetails', 'panDetails']
  const downloadableRows = filteredRows.filter(
    (row) => !excludedDownloadColumns.some((column) => column in row),
  )
  console.log(downloadableRows)

  // Pagination calculations
  const totalPages = Math.ceil(
    (filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.length
      : filteredRows.length) / rowsPerPage,
  )

  // Paginate rows based on filter or full filtered rows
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

  // Filtered rows setter from external filter
  const handleFilterTable = (filteredRow: Array<Row>) => {
    setFilteredRowsByFilter(filteredRow)
    setCurrentPage(1)
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page)
  }

  // Rows per page change handler
  const handlePageSizeChange = (value: string | number) => {
    setRowsPerPage(Number(value))
    setCurrentPage(1)
  }

  console.log(exceldata, 'exceldata in LoggerTable')
  console.log(fields, 'fields in LoggerTable')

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
          {editOptions?.map((option, index) => {
            const isDelete = option === 'Delete'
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
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }

  function handleAcknowledgeChange(row: Row) {
    console.log(row)
    onAcknowledgeChange?.(row)
  }

  console.log(fields, 'fieldfieldss')

  // removed unused handleSearch

  const handleUpload = async (file: File) => {
    console.log(file, 'File uploaded:', file.name)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const workbook = new ExcelJS.Workbook()
      await workbook.xlsx.load(arrayBuffer)
      const worksheet = workbook.worksheets[0]
      if (!worksheet) {
        toast.error('No worksheet found in the uploaded file')
        return
      }

      // Read headers
      const headerRow = worksheet.getRow(1)
      const headers: string[] = []
      headerRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
        headers[colNumber - 1] = String(cell.value ?? `col_${colNumber}`)
      })

      // Parse rows
      const parsedRows: Array<Record<string, any>> = []
      worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
        if (rowNumber === 1) return
        const rowData: Record<string, any> = {}
        row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
          const key = headers[colNumber - 1] ?? `col_${colNumber}`
          rowData[key] = (cell.value as any) ?? null
        })
        parsedRows.push(rowData)
      })

      console.log('Excel upload parsed rows:', parsedRows)
      toast.success(`Parsed ${parsedRows.length} row(s) from ${file.name}`)
    } catch (err) {
      console.error('Failed to parse Excel file:', err)
      toast.error('Failed to parse Excel file')
    }
  }

  const disabledStyle = { opacity: 0.6, cursor: 'not-allowed' }
  function handlecheckboxchanges(row: Row) {
    console.log(row)
    // onCheckeddataChange?.(row);
  }
  function handleoptioneyePopup(row: Row) {
    console.log(row)
  }

  return (
    <div className="w-full">
      {pageName !== 'Quick Insights' && (
        <>
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-16 md:flex-row md:items-center md:justify-between">
              {/* pageName */}
              <div className="text-lg font-semibold flex items-center justify-center md:mr-3">
                {pageName}
              </div>

              {/* customTabs */}
              {tabsData?.length > 0 && (
                <div className="w-full flex justify-center md:w-auto">
                  <CustomTabs
                    tabItems={tabsData}
                    selectedTab={selectedTab}
                    onTabChange={(val) => {
                      if (val) {
                        // setSelectedTab(val);
                        onTabChange(val as unknown as any)
                      }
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
                  handleHeadCellsFromActions={handleHeadCellsFromTable}
                  handleFilter={handleFilterTable}
                  ExcelUpload={ExcelUpload}
                  onUploadFile={handleUpload}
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
              <Card>
                <CardContent className="flex flex-col  gap-7 items-center sm:flex-row sm:items-center">
                  {fields?.map((fieldItem: Field) => (
                    <div key={fieldItem.name}>
                      <form.AppField name={fieldItem.name} validators={{}}>
                        {(fieldProps) =>
                          fieldItem.type === 'text' ? (
                            <fieldProps.TextField
                              label={fieldItem.label}
                              placeholder={fieldItem.placeholder}
                              // styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                              onChange={(name, value) => {
                                // name is not used directly here
                                fieldItem.onChange?.(name, value)
                                form.setFieldValue(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'number' ? (
                            <fieldProps.TextField
                              label={fieldItem.label}
                              placeholder={fieldItem.placeholder}
                              type="numberText"
                              //styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value, form)
                                form.setFieldValue(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'select' ? (
                            <fieldProps.SelectField
                              label={fieldItem.label}
                              values={options?.[fieldItem.name] ?? []}
                              placeholder={fieldItem.placeholder}
                              styles={
                                fieldItem.disabled
                                  ? disabledStyle
                                  : fieldItem.styles
                              }
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value, form)
                                form.setFieldValue(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'date' ? (
                            <fieldProps.DatePicker
                              label={fieldItem.label}
                              styles={
                                fieldItem.disabled
                                  ? disabledStyle
                                  : fieldItem.styles
                              }
                              onChange={(_name: string, date: Date) => {
                                fieldItem.onChange?.(fieldItem.name, date, form)
                                form.setFieldValue(fieldItem.name, date)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'time' ? (
                            <fieldProps.TimePicker
                              label={fieldItem.label}
                              //styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value, form)
                                form.setFieldValue(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'productMultiSelect' ? (
                            <div className="grid grid-cols-2 w-[210%] gap-18 p-4 border border-dashed border-gray-400 rounded-md">
                              <fieldProps.MultiSelect
                                label={fieldItem.label}
                                options={
                                  (functions.options?.[fieldItem.name] ||
                                    []) as Array<string | number>
                                }
                                styles={
                                  fieldItem.disabled
                                    ? disabledStyle
                                    : fieldItem.styles
                                }
                                selected={
                                  fieldItem.value! as Array<string | number>
                                }
                                onChange={(value) => {
                                  fieldItem.onChange?.(fieldItem.name, value)
                                }}
                                placeholder={
                                  fieldItem.placeholder || 'Select options'
                                }
                                disabled={fieldItem.disabled}
                              />
                            </div>
                          ) : fieldItem.type === 'multiSelect' ? (
                            <fieldProps.MultiSelect
                              label={fieldItem.label}
                              options={
                                (functions.options?.[fieldItem.name] ||
                                  []) as Array<string | number>
                              }
                              styles={
                                fieldItem.disabled
                                  ? disabledStyle
                                  : fieldItem.styles
                              }
                              selected={
                                fieldItem.value! as Array<string | number>
                              }
                              onChange={(value) => {
                                fieldItem.onChange?.(fieldItem.name, value)
                              }}
                              placeholder={
                                fieldItem.placeholder || 'Select options'
                              }
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'toggle' ? (
                            <fieldProps.ToggleField
                              label={fieldItem.label}
                              placeholder={fieldItem.placeholder}
                              //styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value)
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'toggletext' ? (
                            <fieldProps.TextFieldWithToggle
                              label={fieldItem.label}
                              styles={fieldItem.styles}
                              toggleValue={
                                form.getFieldValue(`${fieldItem.name}Toggle`) ??
                                false
                              }
                              onToggleChange={(_name, value) => {
                                form.setFieldValue(
                                  `${fieldItem.name}Toggle`,
                                  value,
                                )
                                fieldItem.onChange?.(
                                  `${fieldItem.name}Toggle`,
                                  value,
                                )
                              }}
                              disabled={fieldItem.disabled}
                            />
                          ) : fieldItem.type === 'file' ? (
                            <fieldProps.MultiPdfUploader
                              label={fieldItem.label}
                              styles={fieldItem.styles}
                              type={fieldItem.type}
                              onChange={(name, value) => {
                                fieldItem.onChange?.(name, value)
                              }}
                              placeholder={
                                fieldItem.placeholder || 'Choose File'
                              }
                            />
                          ) : fieldItem.type === 'button' ? (
                            <form.AppForm>
                              <form.buttonField
                                label={buttonLabel || 'Submit'}
                                disabled={disabled}
                                className={
                                  styles?.submitButton ||
                                  'w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50'
                                }
                                buttonType="submit"
                              />
                            </form.AppForm>
                          ) : null
                        }
                      </form.AppField>
                    </div>
                  ))}
                  {/* {downloadlabel && (
                  <DownloadUploadDialog
                    trigger={
                      <form.AppForm>
                        <form.buttonField
                          label={downloadlabel || 'Download'}
                          className={
                            styles?.submitButton ||
                            'w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50'
                          }
                          buttonType="button"
                        />
                      </form.AppForm>
                    }
                    onDownload={() => exportToExcel(exceldata, pageName)}
                    onUpload={handleUpload}
                    downloadLabel="Download Excel"
                    uploadLabel="Upload Files"
                    dialogTitle={`${pageName} - Download & Upload`}
                  />
                )} */}
                </CardContent>
              </Card>
            </div>
          </form>
        </>
      )}

      {selectedTab === 'overview' ? (
        <div>
          <Siteoverview details={details ?? []} />
        </div>
      ) : selectedTab === 'stringdata' ? (
        <div>
          <TableCard row={rows} />
        </div>
      ) : (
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
                <TableBody>
                  {paginatedRows.map((row, idx) => (
                    <TableRowComponent
                      key={idx}
                      row={row}
                      onAcknowledgeChange={handleAcknowledgeChange}
                      onCheckeddataChange={handlecheckboxchanges}
                      headcells={handledHeadCells}
                      optionPopup={optionPopup}
                      optioneyePopup={handleoptioneyePopup}
                      onClick={onClick}
                      clickableColumn={clickableColumn}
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
