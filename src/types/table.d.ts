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
  uploadDownload?:boolean
};

export type TableProps = {
  headcells: Array<HeadCell>;
  options: Record<string, any[]>;
  details:Array<Row>
    buttonLabel?: string;
   disabled?:boolean;
     downloadlabel?: string;
   submitFunctionsdata: (value: any) => void;
    initialValues: Record<string, any>;
  rows: Array<Row>;
  styles?: Record<string, string>;
  pageName: string;
   fields: Array<Field>;
    exceldata: Array<Field>;
    fieldsdata: Array<Field>;
  labeldata:string;
    selectedTab?: string;
    setSelectedTab?:string
  tabsData:Array<Tab>;
  isdropdown:boolean;
  tablabel:String
  functions?: allFns;
  access: { hasCreateAccess: boolean; hasUpdateAccess: boolean };
  hide?: hide;
  enblepay?: boolean;
  editOptions?: Array<string>;
  onClick?: (row: Row) => void;
  onAcknowledgeChange?: (val: any) => void;
  onCheckeddataChange?:(val: any) => void;
  clickableColumn?: string;
  onTabChange?: (val: Row) => void;

  /**
   * Provide custom renderers keyed by `HeadCell.id` to override how a cell renders.
   * Example usage:
   * cellRenderers: {
   *   status: ({ value }) => <span className={value === 'Active' ? 'text-green-600' : 'text-red-500'}>{value}</span>
   * }
   */
  fields?: Array<{
    name: string;
    label: string;
    type: string;
    options?: string[];
  }>;

  cellRenderers?: Record<string, CellRenderer>;

  customSelectOptions?: {
    options: string[];
    selectedValue: string;
    onChange: (value: string) => void;
    /**
     * Responsive behavior props
     */
    mobileFullWidth?: boolean; // if true => takes 100% width on small screens
    dropdownMaxHeight?: number; // restrict dropdown height for small screens
    textSize?: { base: string; sm?: string; lg?: string }; // responsive font sizes
  };
};
