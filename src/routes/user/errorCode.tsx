// import { createFileRoute, useNavigate } from '@tanstack/react-router';
// import { useState } from 'react';
// import { Button } from '@/components/ui/button';
// import { CustomTable } from '@/components/table/customTable';
// import type { HeadCell, Row } from '@/types/table';

// type Customer = {
//   id: number;
//   name: string;
//   email: string;
//   city: string;
//   mobile: string;
//   designation: string;
//   userType: string;
//   customer: string;
//   site: string;
//   equipment: string;
//   equipmentType: string;
//   equipmentConfig: string;
//   manufacturer: string;
//   errorCode: string;
//   status: string;
//   customAlert: string;
// };

// export const Route = createFileRoute('/user/errorCode')({
//   component: ErrorCode,
// });

// function ErrorCode() {
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [editingId, setEditingId] = useState<number | null>(null);
//   const navigate = useNavigate();

//   const handleEdit = (item: Customer) => {
//     setEditingId(item.id);
//     // Optionally store in state or localStorage for editing in another route
//     navigate({ to: '/user/new-error-code' }); // Can pass state if needed
//   };

//   const handleDelete = (id: number) => {
//     setCustomers((prev) => prev.filter((item) => item.id !== id));
//   };

//   const headcells: HeadCell[] = [
//     { id: 'errorCode', label: 'Error Code', numeric: false },
//     { id: 'customer', label: 'Customer Name', numeric: false },
//     { id: 'equipmentType', label: 'Equipment Type', numeric: false },
//     { id: 'status', label: 'Status', numeric: false },
//     { id: 'priority', label: 'Priority', numeric: false },
//     { id: 'actions', label: 'Actions', numeric: false },
//   ];

//   const optionHandler = (option: string, row: Row) => {
//     if (option === 'Edit') handleEdit(row as Customer);
//     if (option === 'Delete') handleDelete(row.id as number);
//   };

//   return (
//     <div className="space-y-6">
//       <div className="flex justify-between items-center">
//         <h2 className="text-xl font-bold">Error Code</h2>

//       </div>

//       <CustomTable
//         headcells={headcells}
//         rows={customers}
//         pageName="Error Code"
//         functions={{
//           addFn: () => navigate({ to: '/user/new-error-code' }),
//           optionHandler,
//         }}
//         access={{ hasCreateAccess: true, hasUpdateAccess: true }}
//         editOptions={['Edit', 'Delete']}
//       />
//     </div>
//   );
// }
// src/routes/user/errorCode.tsx
import { createFileRoute } from '@tanstack/react-router';
import  ErrorCode  from '../../components/ErrorCode/errorCode';
function RouteComponent() {
  return <ErrorCode   hasCreateAccess={true} hasUpdateAccess={true}/>;
}

export const Route = createFileRoute('/user/errorCode')({
  component: RouteComponent,
});
