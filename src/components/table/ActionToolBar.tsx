import { CirclePlus, Download, Eye, Filter,Trash2  } from 'lucide-react';
import { HeadCellsHandler } from './HeadcellsHandler';
import { HandleTableFilter } from './HandleTableFilter';
import type { HeadCell, Row } from '@/types/table';
import { exportToExcel } from '@/lib/downloadExcel';
import CustomTooltip from '@/utils/common/components/CustomTooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { Upload } from 'lucide-react';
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
  
  <div className="flex items-center gap-4">
    {!hide?.add && (
      <CustomTooltip
        content="Add"
        children={
          <CirclePlus
            color={access.hasCreateAccess ? 'blue' : 'gray'}
            className={`h-4 w-4 ${access.hasCreateAccess ? 'hover:text-blue-500 cursor-pointer' : 'cursor-not-allowed'}`}
            onClick={() => access.hasCreateAccess && addFn()}
          />
        }
      />
    )}
    {!hide?.hidden && (
      <HeadCellsHandler
        headCells={headCells}
        handleHeadCellsFromActions={handleHeadCellsFromActions}
      >
        <CustomTooltip
          content="Hide"
          children={
            <Eye
              color="blue"
              className="h-4.5 w-4.5 cursor-pointer hover:text-blue-500"
            />
          }
        />
      </HeadCellsHandler>
    )}

    {!hide?.filter && (
      <HandleTableFilter
        headCells={headCells}
        rows={downloadableRows}
        handleFilter={handleFilter}
      >
        <CustomTooltip
          content="Filter"
          children={
            <Filter
              color="blue"
              className="h-4 w-4 cursor-pointer hover:text-blue-500"
            />
          }
        />
      </HandleTableFilter>
    )}
    {!hide?.download && (
      <CustomTooltip
        content="Download"
        children={
          <Download
            color="blue"
            className="h-4 w-4 cursor-pointer hover:text-blue-500"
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
            color={access.hasCreateAccess ? 'blue' : 'gray'}
            className={`h-4 w-4 ${access.hasCreateAccess ? 'hover:text-blue-500 cursor-pointer' : 'cursor-not-allowed'}`}
          onClick={() => handleDelete?.()}
          />
        }
      />
    )}
  {!hide?.uploadDownload && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1">
              <CustomTooltip content="More">
                <Upload color="blue" className="h-4 w-4 cursor-pointer hover:text-blue-500" />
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
      )}
  </div>
);
