import { CirclePlus, Download, Eye, Filter,Trash2  ,Upload} from 'lucide-react';
import { HeadCellsHandler } from './HeadcellsHandler';
import { HandleTableFilter } from './HandleTableFilter';
import type { HeadCell, Row } from '@/types/table';
import { exportToExcel } from '@/lib/downloadExcel';
import CustomTooltip from '@/utils/common/components/CustomTooltip';


export const ToolbarActions = ({
  access,
  addFn,
  hide,
  downloadableRows,
  downloadexceltemplate,
  pageName,
  headCells,
  handleHeadCellsFromActions,
  handleFilter,
   ExcelUpload,
   handleDelete,

}: {
  access: any;
  addFn: () => void;
  hide?: any;
  downloadableRows: Array<Row>;
  downloadexceltemplate?:any;
  pageName: string;
  headCells: Array<HeadCell>;
  handleHeadCellsFromActions: (modifiedHeadcells: Array<HeadCell>) => void;
  handleFilter: (value: Array<Row> | []) => void;
  ExcelUpload: () => void;
  handleDelete?:()=>void
  onUploadFile?: (file: File) => Promise<void>;
}) => (
  <div className="flex items-center gap-4 text-gray-700 dark:text-gray-200">
    {/* Add */}
    {!hide?.add && (
      <CustomTooltip
        content="Add"
        children={
          <CirclePlus
            className={`h-4 w-4 ${
              access.hasCreateAccess
                ? 'text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer'
                : 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
            }`}
              style={{ cursor: access.hasCreateAccess ? 'pointer' : 'not-allowed' }}

            onClick={() => access.hasCreateAccess && addFn()}
          />
        }
      />
    )}

    {/* Hide Columns */}
    {!hide?.hidden && (
      <HeadCellsHandler
        headCells={headCells}
        handleHeadCellsFromActions={handleHeadCellsFromActions}
      >
        <CustomTooltip
          content="Hide"
          children={
            <Eye className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer" />
          }
        />
      </HeadCellsHandler>
    )}

  
    {/* Download */}
    {!hide?.download && (
      <CustomTooltip
        content="Download"
        children={
          <Download
            className="h-4 w-4 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
             style={{ cursor:'pointer' }}
            onClick={() => exportToExcel(downloadableRows, pageName)}
          />
          
        }
      />
    )}
       {!hide?.Delete && (
      <CustomTooltip
        content="Delete"
        children={
          <Trash2 
            className="h-4 w-4 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
             style={{ cursor: 'pointer' }}
          onClick={() => handleDelete?.()}
          />
        }
      />
    )}
{!hide?.downloadTemplate && (
  <CustomTooltip
    content={
      access.hasDownloadAccess
        ? 'Download Template'
        : 'You do not have download access'
    }
  >
    <Download
      className={`h-4 w-4 ${
        access.hasDownloadAccess
          ? 'text-blue-600 cursor-pointer hover:text-blue-700'
          : 'text-gray-400 cursor-not-allowed pointer-events-none'
      }`}
      onClick={() => {
        if (!access.hasDownloadAccess) return
        exportToExcel(downloadexceltemplate, pageName)
      }}
    />
  </CustomTooltip>
)}


 {!hide?.uploadDownload && (
  <CustomTooltip
    content={
      access.hasUploadAccess
        ? 'Upload'
        : 'You do not have upload access'
    }
  >
    <Upload
      className={`h-4 w-4 ${
        access.hasUploadAccess
          ? 'text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer'
          : 'text-gray-400 dark:text-gray-500 cursor-not-allowed pointer-events-none'
      }`}
      onClick={() => {
        if (!access.hasUploadAccess) return
        ExcelUpload()
      }}
    />
  </CustomTooltip>
)}

  
  {/* {!hide?.uploadDownload && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1">
              <CustomTooltip content="More">
                <Upload    className="h-4 w-4 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer" />
              </CustomTooltip>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => exportToExcel(downloadexceltemplate, pageName)}>
              <Download className="mr-2 h-4 w-4" /> Download Template
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() =>  ExcelUpload()}>
      
          <Upload className="mr-2 h-4 w-4"  /> Upload
       
    
      </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )} */}
  </div>
)
