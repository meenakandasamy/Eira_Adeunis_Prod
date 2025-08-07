import type { BaseProps } from './common';

export type HeadCell = {
  id: string;
  label: string;
  view?: boolean;
  defaultView?: boolean;
  filterable?: boolean;
  sortable?: number;
};
export type Tab ={
  label: string;
    value: string;
}

export type Row = {
  [key: string]: any;
};

type allFns = {
  addFn?: () => void;
  filterFn?: () => void;
  downloadFn?: () => void;
  optionHandler?: (option: any, row: any) => void;
};

type hide = {
  add?: boolean;
  filter?: boolean;
  hidden?: boolean;
  download?: boolean;
};
export type TableProps = {
  headcells: Array<HeadCell>;
  details:Array<Row>
  rows: Array<Row>;
  pageName: string;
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
  onAcknowledgeChange?:(val:any)=>void,
  clickableColumn?: string;
  onTabChange?:(val:Row)=>void;
  customSelectOptions?: {
    options: string[];
    selectedValue: string;
    onChange: (value: string) => void;
  };
};
