import type { BaseProps } from './common';

export type HeadCell = {
  id: string;
  label: string;
  view?: boolean;
  defaultView?: boolean;
  filterable?: boolean;
  sortable?: number;
};

export type Tab = {
  label: string;
  value: string;
};

export type Row = {
  [key: string]: any;
};

export type CellRenderer = (args: {
  row: Row;
  value: any;
  headcell: HeadCell;
}) => React.ReactNode;

type allFns = {
  addFn?: () => void;
  filterFn?: () => void;
  downloadFn?: () => void;
  ExcelUpload?: () => void;
  handleDelete?:()=>void
  optionHandler?: (option: any, row: any) => void;
  /**
   * Optional options map used by controls like MultiSelect.
   * Keyed by field name to an array of values/objects.
   */
  options?: Record<string, Array<string | number | { label: string; value: string | number }>>;
};

type hide = {
  add?: boolean;
  filter?: boolean;
  hidden?: boolean;
  download?: boolean;
  Delete?:boolean;
  uploadDownload?:boolean
  downloadTemplate?:boolean
};

export type TableProps = {
  headcells: Array<HeadCell>;
  options?: Record<string, Array<string | number>>
  details?:Array<Row>
isTableLoading?:boolean;
isreset?:boolean;
    buttonLabel?: string;
   disabled?:boolean;
   ondelete?:(row: Row) => void
     downloadlabel?: string;
isTableLoading?:boolean;
istooltip?:boolean;
   submitFunctionsdata?: (value: any) => void;
    initialValues?: Record<string, any>;
  rows: Array<Row>;
  styles?: Record<string, string>;
  pageName: string;
   fields: Array<Field>;
    exceldata?: Array<Field>;
    fieldsdata?: Array<Field>;
  labeldata?:string;
   labeldatas?:string;
    selectedTab?: string;
    setSelectedTab?:string
    selectedRowId?:number
    ondownloadreport?:(row: Row) => void
      ondownloadreportdata?:Array<Row>
  tabsData:Array<Tab>;
  isdropdown?:boolean;
  isapicall?:boolean;
  roleId?: number;
  tablabel?:String
  functions?: allFns;
  access: { hasCreateAccess: boolean; hasUpdateAccess: boolean ;hasUploadAccess?: boolean,hasDownloadAccess?:boolean};
  hide?: hide;
  enblepay?: boolean;
  editOptions?: Array<string>;
  onClick?: (row: Row) => void;
  downloadreport?:(row:Row)=>void
  onAcknowledgeChange?: (val: any) => void;
  onDownloaddata?: (row: Row) => void
  onCheckeddataChange?:(val: any) => void;
  onEyechange?:(val:Row)=>void
  clickableColumn?: string;
  onTabChange?: (val: String) => void;
  fields?: Array<{
    name: string;
    label: string;
    type: string;
    disabled:boolean,
    options?: string[];
  }>;

  cellRenderers?: Record<string, CellRenderer>;

  customSelectOptions?: {
    options: string[];
     optionsdata?: string[];
    selectedValue: string;
    selectedValuedata?:string
    onChange: (value: string) => void;
    onChangedata?:(value:string)=>void
    disabled?:boolean
   
  };
  secondarySelectOptions?: {
    options: Array<{ label: string; value: string }>
    selectedValue: string
    onChange: (value: string) => void
    label?: string
  }
};
