// import * as React from 'react';
// import { EllipsisVertical } from 'lucide-react';
// import { Table, TableBody, TableHeader } from '../ui/table';
// import { ToolbarActions } from './ActionToolBar';
// import { SearchBar } from './SearchBar';
// import { TableHeaderRow } from './TableHeader';
// import { TableRowComponent } from './TableRow';
// import { Pagination } from './Pagination';
// import type { HeadCell, Row, TableProps } from '@/types/table';
// import { Button } from '@/components/ui/button';
// import {
//   Tabs,
//   TabsList,
//   TabsTrigger,
//   TabsContent,
// } from '@/components/ui/tabs';
// import { Card, CardContent } from '@/components/ui/card';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { Typography } from '@mui/material';

// export const CustomTable = ({
//   headcells,
//   rows,
//   pageName,
//   labeldata,
//   tablabel,
//   isdropdown,
//   functions = {},
//   customSelectOptions,
//   access = { hasCreateAccess: true, hasUpdateAccess: true },
//   hide,

//   editOptions = [pageName==="FTP Configuartion"?"Config":'Edit'],
//   onClick,
//   clickableColumn,
// }: TableProps) => {
//   console.log(pageName);
  
//   const {
//     addFn = () => {},
//     // filterFn = () => {},
//     // downloadFn = () => {},
//     optionHandler = () => {},
//   } = functions;
//   console.log(rows);
  

//   const [currentPage, setCurrentPage] = React.useState(1);
//   const [rowsPerPage, setRowsPerPage] = React.useState(10);
//   const [searchTerm, setSearchTerm] = React.useState('');
//   const [selectedTab, setSelectedTab] = React.useState('total');
//   const [handledHeadCells, setHandledHeadCells] = React.useState(headcells);
//   const [filteredRowsByFilter, setFilteredRowsByFilter] = React.useState<
//     Array<Row>
//   >([]);
//   function handleHeadCellsFromTable(modifiedHeadcells: Array<HeadCell>) {
//     setHandledHeadCells(modifiedHeadcells);
//   }

//   const [sortConfig, setSortConfig] = React.useState<{
//     key: string;
//     direction: 'asc' | 'desc';
//   } | null>(null);

//   const sortedRows = React.useMemo(() => {
//     if (!sortConfig) return rows;

//     return [...rows].sort((a, b) => {
//       const aValue = a[sortConfig.key];
//       const bValue = b[sortConfig.key];

//       if (aValue === undefined || bValue === undefined) return 0;

//       const aStr = aValue.toString().toLowerCase();
//       const bStr = bValue.toString().toLowerCase();

//       if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
//       if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
//       return 0;
//     });
//   }, [rows, sortConfig]);

//   // Apply sorting before filtering
//  const filteredRows = React.useMemo(() => {
//   let tempRows = sortedRows;

//   // Apply tab-based filtering
//   if (selectedTab === 'active') {
//     tempRows = tempRows.filter((row) => row.status === 'Active');
//   } else if (selectedTab === 'inactive') {
//     tempRows = tempRows.filter((row) => row.status === 'Inactive');
//   }

//   // Apply search filtering
//   return tempRows.filter((row) =>
//     headcells.some((headcell) => {
//       const cellValue = row[headcell.id]
//         ? row[headcell.id].toString().toLowerCase()
//         : '';
//       return cellValue.includes(searchTerm.toLowerCase());
//     }),
//   );
// }, [sortedRows, selectedTab, searchTerm, headcells]);


//   const handleSort = (columnId: string) => {
//     setSortConfig((prev) => {
//       if (prev?.key === columnId) {
//         return {
//           key: columnId,
//           direction: prev.direction === 'asc' ? 'desc' : 'asc',
//         };
//       }
//       return { key: columnId, direction: 'asc' };
//     });
//   };

//   const excludedDownloadColumns = ['bankDetails', 'panDetails'];
//   const downloadableRows = filteredRows.filter(
//     (row) => !excludedDownloadColumns.some((column) => column in row),
//   );

//   const totalPages = Math.ceil(
//     filteredRowsByFilter.length > 0
//       ? filteredRowsByFilter.length / rowsPerPage
//       : filteredRows.length / rowsPerPage,
//   );

//   const paginatedRows =
//     filteredRowsByFilter.length > 0
//       ? filteredRowsByFilter
//       : filteredRows.slice(
//           (currentPage - 1) * rowsPerPage,
//           currentPage * rowsPerPage,
//         );
//   const handleFilterTable = (filteredRow: Array<Row>) => {
//     setFilteredRowsByFilter(filteredRow);
//   };

//   const goToPage = (page: number) => {
//     if (page >= 1 && page <= totalPages) setCurrentPage(page);
//   };

//   const handlePageSizeChange = (value: string | number) => {
//     setRowsPerPage(Number(value));
//     setCurrentPage(1);
//   };
//   console.log(isdropdown);
  

//   function optionPopup(row: Row) {
//     return (
//       <DropdownMenu>
//         <DropdownMenuTrigger asChild>
//           <Button
//             variant="ghost"
//             disabled={!access.hasUpdateAccess}
//             size="icon"
//             className="cursor-pointer"
//           >
//             <EllipsisVertical />
//           </Button>
//         </DropdownMenuTrigger>
//         <DropdownMenuContent align="end" className="w-32 cursor-pointer">
//           {editOptions.map((option, index) => {
//             const isDelete = option === 'Delete';
//             return (
//               <React.Fragment key={index}>
//                 {isDelete && <DropdownMenuSeparator />}
//                 <DropdownMenuItem
//                   className={
//                     isDelete
//                       ? 'bg-red-100 text-red-600 cursor-pointer hover:bg-red-200'
//                       : 'cursor-pointer hover:bg-gray-50'
//                   }
//                   onClick={() => optionHandler(option, row)}
//                 >
//                   {option}
//                 </DropdownMenuItem>
//               </React.Fragment>
//             );
//           })}
//         </DropdownMenuContent>
//       </DropdownMenu>
//     );
//   }

//   const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setSearchTerm(e.target.value);
//   };

//   return (
//     <div className="w-full">
//         <Card>
//           <CardContent >
// <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

//   <div style={{ flex: 1 }}>
//     <Typography style={{ fontSize: "15px", fontWeight: "bold" }}>
//       {pageName}
//     </Typography>
//   </div>
//   {tablabel?.length > 0 && (
//     <div
//       style={{
//         flex: 1,
//         display: 'flex',
//          alignItems: 'center', 
//         justifyContent: customSelectOptions ? 'center' : 'flex-end',
//       }}
//     >
//       <Tabs value={selectedTab} onValueChange={setSelectedTab}>
//         <TabsList>
//           <TabsTrigger value="total">Total {tablabel}</TabsTrigger>
//           <TabsTrigger value="active">Active {tablabel}</TabsTrigger>
//           <TabsTrigger value="inactive">Inactive {tablabel}</TabsTrigger>
//         </TabsList>
//       </Tabs>
//     </div>
//   )}

//   {/* Right: Dropdown if options exist */}
//   <div style={{ 
//     flex: 1, 
//     display: 'flex', 
//     justifyContent: 'flex-end', 
//     alignItems: 'center', 
//     gap: '10px' 
//   }}>
//     <Typography>{labeldata}</Typography>
//     {Array.isArray(customSelectOptions?.options) && (
//       <select
//         value={customSelectOptions.selectedValue}
//         onChange={(e) => customSelectOptions.onChange(e.target.value)}
//         className="border rounded px-2 py-1"
//         style={{ width: '200px' }}
//       >
//         {customSelectOptions.options.map((option, index) => (
//           <option key={index} value={option}>
//             {option}
//           </option>
//         ))}
//       </select>
//     )}
//   </div>
// </div>


// </CardContent>
// </Card>


//       <div className="py-2">
//         <Card>
//           <CardContent className="flex justify-between">
//             <SearchBar
//               searchTerm={searchTerm}
//               onChange={handleSearch}
//               key={pageName + 'search'}
//             />
//             <ToolbarActions
//               access={access}
//               addFn={addFn}
//               hide={hide}
//               downloadableRows={downloadableRows}
//               pageName={pageName}
//               key={pageName + 'toolbar'}
//               headCells={headcells}
//               handleHeadCellsFromActions={handleHeadCellsFromTable}
//               handleFilter={handleFilterTable}
//             />
//           </CardContent>
//         </Card>
//       </div>

//       {/* Main Table */}
//       <Card className="h-[70dvh]">
//         <CardContent className="flex flex-col justify-between py-2 w-full">
//           <div
//             className={
//               filteredRows.length > 10
//                 ? 'max-h-[600px] w-full overflow-auto'
//                 : 'overflow-visible'
//             }
//           >
//             <Table key={pageName}>
//               <TableHeader>
//                 <TableHeaderRow
//                   headcells={handledHeadCells}
//                   sortConfig={sortConfig}
//                   onSort={handleSort}
//                 />
//               </TableHeader>
//               <TableBody>
//                 {paginatedRows.map((row, idx) => (
//                   <TableRowComponent
//                     key={idx}
//                     row={row}
//                     headcells={handledHeadCells}
//                     optionPopup={optionPopup}
//                     onClick={onClick}
//                     clickableColumn={clickableColumn}
//                   />
//                 ))}
//               </TableBody>
//             </Table>

//             {/* Pagination */}
//             <Pagination
//               currentPage={currentPage}
//               totalPages={totalPages}
//               onPageChange={goToPage}
//               rowsPerPage={rowsPerPage}
//               onRowsPerPageChange={handlePageSizeChange}
//             />
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// };
import * as React from 'react';
import { EllipsisVertical } from 'lucide-react';
import { Table, TableBody, TableHeader } from '../ui/table';
import { ToolbarActions } from './ActionToolBar';
import { SearchBar } from './SearchBar';
import { TableHeaderRow } from './TableHeader';
import { TableRowComponent } from './TableRow';
import { Pagination } from './Pagination';
import type { HeadCell, Row, TableProps } from '@/types/table';
import { Button } from '@/components/ui/button';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Typography } from '@mui/material';

export const CustomTable = ({
  headcells,
  rows,
  pageName,
  labeldata,
  tablabel,
  isdropdown,
  functions = {},
  customSelectOptions,
  access = { hasCreateAccess: true, hasUpdateAccess: true },
  hide,
  editOptions = [pageName === 'FTP Configuartion' ? 'Config' : 'Edit'],
  onClick,
  clickableColumn,
}: TableProps) => {
  const {
    addFn = () => {},
    optionHandler = () => {},
  } = functions;

  const [currentPage, setCurrentPage] = React.useState(1);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [selectedTab, setSelectedTab] = React.useState('total');
  const [handledHeadCells, setHandledHeadCells] = React.useState(headcells);
  const [filteredRowsByFilter, setFilteredRowsByFilter] = React.useState<Array<Row>>([]);

  const handleHeadCellsFromTable = (modifiedHeadcells: Array<HeadCell>) => {
    setHandledHeadCells(modifiedHeadcells);
  };

  const [sortConfig, setSortConfig] = React.useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

  const sortedRows = React.useMemo(() => {
    if (!sortConfig) return rows;

    return [...rows].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue === undefined || bValue === undefined) return 0;

      const aStr = aValue.toString().toLowerCase();
      const bStr = bValue.toString().toLowerCase();

      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [rows, sortConfig]);

  // Apply sorting before filtering
  const filteredRows = React.useMemo(() => {
    let tempRows = sortedRows;

    if (selectedTab === 'active') {
      tempRows = tempRows.filter((row) => row.status === 'Active');
    } else if (selectedTab === 'inactive') {
      tempRows = tempRows.filter((row) => row.status === 'Inactive');
    }

    return tempRows.filter((row) =>
      headcells.some((headcell) => {
        const cellValue = row[headcell.id] ? row[headcell.id].toString().toLowerCase() : '';
        return cellValue.includes(searchTerm.toLowerCase());
      }),
    );
  }, [sortedRows, selectedTab, searchTerm, headcells]);

  const handleSort = (columnId: string) => {
    setSortConfig((prev) => {
      if (prev?.key === columnId) {
        return {
          key: columnId,
          direction: prev.direction === 'asc' ? 'desc' : 'asc',
        };
      }
      return { key: columnId, direction: 'asc' };
    });
  };

  const excludedDownloadColumns = ['bankDetails', 'panDetails'];
  const downloadableRows = filteredRows.filter(
    (row) => !excludedDownloadColumns.some((column) => column in row),
  );

  const totalPages = Math.ceil(
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter.length / rowsPerPage
      : filteredRows.length / rowsPerPage,
  );

  const paginatedRows =
    filteredRowsByFilter.length > 0
      ? filteredRowsByFilter
      : filteredRows.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleFilterTable = (filteredRow: Array<Row>) => {
    setFilteredRowsByFilter(filteredRow);
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) setCurrentPage(page);
  };

  const handlePageSizeChange = (value: string | number) => {
    setRowsPerPage(Number(value));
    setCurrentPage(1);
  };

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
          {editOptions.map((option, index) => {
            const isDelete = option === 'Delete';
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
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="w-full">
      {/* ✅ Conditional header and toolbar */}
      {pageName !== 'Quick Insights' && (
        <>
          <Card>
            <CardContent>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                  <Typography style={{ fontSize: '15px', fontWeight: 'bold' }}>{pageName}</Typography>
                </div>
                {tablabel?.length > 0 && (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: customSelectOptions ? 'center' : 'flex-end',
                    }}
                  >
                    <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                      <TabsList>
                        <TabsTrigger value="total">Total {tablabel}</TabsTrigger>
                        <TabsTrigger value="active">Active {tablabel}</TabsTrigger>
                        <TabsTrigger value="inactive">Inactive {tablabel}</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                )}
                <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '10px' }}>
                  <Typography>{labeldata}</Typography>
                  {Array.isArray(customSelectOptions?.options) && (
                    <select
                      value={customSelectOptions.selectedValue}
                      onChange={(e) => customSelectOptions.onChange(e.target.value)}
                      className="border rounded px-2 py-1"
                      style={{ width: '200px' }}
                    >
                      {customSelectOptions.options.map((option, index) => (
                        <option key={index} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="py-2">
            <Card>
              <CardContent className="flex justify-between">
                <SearchBar searchTerm={searchTerm} onChange={handleSearch} key={pageName + 'search'} />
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
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* ✅ Table Section */}
      <Card className="h-[70dvh]">
        <CardContent className="flex flex-col justify-between py-2 w-full">
          <div className={filteredRows.length > 10 ? 'max-h-[600px] w-full overflow-auto' : 'overflow-visible'}>
            <Table key={pageName}>
              <TableHeader>
                <TableHeaderRow headcells={handledHeadCells} sortConfig={sortConfig} onSort={handleSort} />
              </TableHeader>
              <TableBody>
                {paginatedRows.map((row, idx) => (
                  <TableRowComponent
                    key={idx}
                    row={row}
                    headcells={handledHeadCells}
                    optionPopup={optionPopup}
                    onClick={onClick}
                    clickableColumn={clickableColumn}
                  />
                ))}
              </TableBody>
            </Table>

            {/* ✅ Pagination */}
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
    </div>
  );
};
