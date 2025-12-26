import { TableCell, TableRow } from '../ui/table'
import React from 'react'
import type { HeadCell, Row, CellRenderer } from '@/types/table'
import { formatDate } from '@/utils/common/DateUtil'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { Eye, Download, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
export const TableRowComponent = ({
  row,
  headcells,
  optionPopup,
  optioneyePopup,
  optionackPopup,
  ondownloadreport,
  onClick,
  downloaddata,
  onDelete,
  clickableColumn,
  handlestatus,
  ftpbutton,
  onAcknowledgeChange,
  onCheckeddataChange,
  cellRenderers,
  selectedRowId,
  onDownloaddata,
  istooltip,
}: {
  row: Row
  selectedRowId: string
  headcells: Array<HeadCell>
  optionPopup?: (data: Row) => React.ReactNode
  optionackPopup?: (data: Row) => React.ReactNode
  optioneyePopup?: (data: Row) => void
  ondownloadreport?: (data: Row) => void
  handlestatus?: (data: Row) => void
  downloaddata?: (data: any) => void
  ftpbutton?: (data: Row) => void
  onClick?: (row: Row) => void
  onDelete?: (row: Row) => void
  istooltip?: boolean
  clickableColumn?: string
  onAcknowledgeChange?: (row: Row) => void
  downloadExcel?: (row: Row) => void
  onDownloaddata?: (row: any) => void
  onCheckeddataChange?: (row: Row) => void
  onCheckedChange?: (row: Row) => void
  onCheckboxChanges?: (row: Row) => void

  cellRenderers?: Record<string, CellRenderer>
}) => (
  <TooltipProvider>
    <Tooltip>
      <TooltipTrigger asChild>
        <TableRow>
          {headcells.map(
            (headcell) =>
              headcell.view &&
              headcell.id !== 'selectAll' && (
                <TableCell
                  key={headcell.id}
                  onClick={
                    clickableColumn === headcell.id
                      ? (e) => {
                          e.stopPropagation()
                          onClick?.(row)
                        }
                      : undefined
                  }
                  style={
                    clickableColumn === headcell.id
                      ? { cursor: 'pointer', color: '#2563eb' }
                      : {}
                  }
                  className={
                    clickableColumn === headcell.id
                      ? 'hover:text-blue-700 hover:underline'
                      : ''
                  }
                >
                  {headcell.id === 'action' ? (
                    React.isValidElement(row.action) ? (
                      row.action
                    ) : (
                      (optionPopup?.(row) ?? '-')
                    )
                  ) : cellRenderers?.[headcell.id] ? (
                    cellRenderers[headcell.id]({
                      row,
                      value: row[headcell.id],
                      headcell,
                    })
                  ) : headcell.id === 'statussiteName' ? (
                    <span
                      className={`${
                        row.siteStatus === 'Active'
                          ? 'text-green-600 font-semibold'
                          : row.siteStatus === 'offline'
                            ? 'text-gray-400 font-semibold'
                            : row.siteStatus === 'down'
                              ? 'text-red-400 font-semibold'
                              : 'text-gray-400 font-semibold'
                      } cursor-pointer`}
                      onClick={() => handlestatus?.(row)}
                    >
                      {row.statussiteName}
                    </span>
                  ) : headcell.id === 'inverter' ? (
                    <span>
                      <Badge
                        variant="outline"
                        className="dark:border-gray-600 dark:text-gray-200"
                      >
                        {row.inverter}
                      </Badge>
                    </span>
                  ) : headcell.id === 'ftpbutton' ? (
                    <div className="flex items-center gap-2">
                      <button
                        className="px-3 py-2 text-sm font-medium text-white bg-blue-500 rounded-lg hover:bg-blue-600"
                        onClick={() => ftpbutton?.(row)}
                      >
                        {row.isDirectoryCreated === 0 ? 'Config' : 'Edit'}
                      </button>
                    </div>
                  ) : headcell.id === 'ackflag' ? (
                    React.isValidElement(row.ackflag) ? (
                      row.ackflag
                    ) : (
                      (optionackPopup?.(row) ?? '-')
                    )
                  ) : // (
                  //   <Switch
                  //     checked={!!row.ackflag} // force boolean
                  //     onCheckedChange={(checked: boolean) => {
                  //       onAcknowledgeChange?.({ ...row, ackflag: checked })
                  //     }}
                  //     style={{
                  //       backgroundColor: row.ackflag ? '#4caf50' : '#f44336',
                  //       color: 'white',
                  //       borderRadius: '12px',
                  //     }}
                  //   />
                  // )
                  headcell.id === 'check' ? (
                    <Checkbox
                      checked={row.check}
                      onChange={(e) => {
                        const checked = e
                        onCheckeddataChange?.({ ...row, check: checked })
                      }}
                    />
                  ) : headcell.label === 'check' ? (
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={row.check}
                        onChange={(e) => {
                          const checked = e
                          onCheckeddataChange?.({ ...row, check: checked })
                        }}
                      />
                      <Eye
                        className="w-4 h-4 cursor-pointer text-gray-600 hover:text-blue-500"
                        onClick={() => optioneyePopup?.(row)}
                      />
                    </div>
                  ) : headcell.id === 'actiondownload' ? (
                    <div className="flex items-center gap-2">
                      {React.isValidElement(row.action)
                        ? row.action
                        : (optionPopup?.(row) ?? '-')}
      <Tooltip>
    <TooltipTrigger asChild>
                      <Download
                        className={`w-4 h-4 ${
                          row.status === 'Inactive'
                            ? 'cursor-not-allowed text-gray-400'
                            : 'cursor-pointer text-gray-900 hover:text-blue-500'
                        }`}
                        onClick={() => {
                          if (row.status !== 'Inactive') {
                            downloaddata?.(row)
                          }
                        }}
                      />
                        </TooltipTrigger>

    <TooltipContent>
      <p>Download Report</p>
    </TooltipContent>
  </Tooltip>
                    </div>
                  ) : headcell.id === 'dataloggerdownload' ? (
                    <div className="flex items-center gap-2">
                      {React.isValidElement(row.action)
                        ? row.action
                        : (optionPopup?.(row) ?? '-')}

                      <Tooltip>
    <TooltipTrigger asChild>
      <Download
        className="w-4 h-4 cursor-pointer text-gray-900 hover:text-blue-500"
        onClick={() => {
          onDownloaddata?.(row)
        }}
      />
    </TooltipTrigger>

    <TooltipContent>
      <p>Download  Paramters</p>
    </TooltipContent>
  </Tooltip>
                    
                    </div>
                  ) : headcell.id === 'documentaction' ? (
                    <div className="flex items-center gap-2">
    {/* Delete */}
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Trash2
            className="w-4 h-4 cursor-pointer text-gray-900 hover:text-red-500"
            onClick={() => onDelete?.(row)}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>Delete document</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>

    {/* Download */}
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Download
            className="w-4 h-4 cursor-pointer text-gray-900 hover:text-blue-500"
            onClick={() => ondownloadreport?.(row)}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>Download document</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  </div>
                  ) : !row[headcell.id] && row[headcell.id] !== 0 ? (
                    '-'
                  ) : headcell.id.includes('Date') && row[headcell.id] ? (
                    // Check if already in DD-MM-YYYY format (doesn't contain time)
                    typeof row[headcell.id] === 'string' &&
                    /^\d{2}-\d{2}-\d{4}$/.test(row[headcell.id]) ? (
                      row[headcell.id]
                    ) : (
                      formatDate(row[headcell.id], 'dd-mm-yyyy')
                    )
                  ) :
                  headcell.id === 'performanceRatio' ? (
                    <span
                      className={
                        row[headcell.id] == 0
                          ? 'text-red-500 font-semibold'
                          : 'text-green-600 font-semibold'
                      }
                    >
                      {row[headcell.id]}
                    </span>
                  ) : (
                    row[headcell.id]
                  )}
                </TableCell>
              ),
          )}
        </TableRow>
      </TooltipTrigger>

      {istooltip && row.tooltipvalue.length > 0 && (
        <TooltipContent>
          <p>{row.tooltipvalue}</p>
        </TooltipContent>
      )}
    </Tooltip>
  </TooltipProvider>
)
