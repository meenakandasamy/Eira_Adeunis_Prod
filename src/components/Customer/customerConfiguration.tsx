import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type { ProductDTO, ProductUpdateDTO } from '@/models/productDTO';
import type { BaseProps } from '@/types/common';
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
// import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import {
FetchAllCustomers
} from '@/integrations/Services/customerService';
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 CustomerQuery,
  customerServices
} from '@/integrations/Services/customerService';

interface customer extends BaseProps { }
export default function CustomerConfiguration(props: customer): JSX.Element {
  interface Vendor {
    vendorId: number;
    vendorName: string;
    vendorCode?: string;
  }
  const headCells: Array<HeadCell> = [
    { id: 'companyName', label: 'Customer Name', defaultView: true, view: true, filterable: true },
    { id: 'emailId', label: 'Email Id', defaultView: true, view: true, filterable: true },
    { id: 'address', label: 'Address', defaultView: true, view: true, filterable: true },
    {
      id: 'state',
      label: 'State',
      defaultView: true,
      view: true, filterable: true
    },
    { id: 'contactPerson', label: 'Contact Person', defaultView: true, view: true, filterable: true },
    { id: 'mobileNumber', label: 'Phone Number', defaultView: true, view: true, filterable: true },
    
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
    hsnCode: '',
    productName: '',
    vendorName: '',
    productCategory: '',
    description: '',
    unitPrice: '',
    vendorId: '',
  };

//   const { hasCreateAccess, hasUpdateAccess, session } = props;
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [allVendor, setAllVendor] = useState<Array<Vendor>>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(
    null,
  );
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
console.log(tableValue);

 const { isLoading, isError } = useQueriesFn([
  {
    queryKey: CustomerQuery.GET_ALL_CUSTOMER,
    api: FetchAllCustomers,
    setState: (data: any[]) => {
      if (Array.isArray(data)) {
        const rows = data.map((item, index) => ({
          id: index,
          companyName: item.companyName || '',
          emailId: item.emailId || '',
          address: item.address || '',
          state: item.state || '',
          contactPerson: item.contactPerson || '',
          mobileNumber: item.mobileNumber || '',
        }));
        setTableValue(rows);
      } else {
        toast.error("Unexpected response format");
      }
    },
  },
]);


//   const putMutation = useMutationFn(
//     UpdateProductById,
//     ProductQuery.GET_ALL_PRODUCTS,
//   );
//   const postMutation = useMutationFn(
//     AddNewProduct,
//     ProductQuery.GET_ALL_PRODUCTS,
//   );

//   const deleteMutation = useMutationFn(
//     DeleteproductById,
//     ProductQuery.GET_ALL_PRODUCTS,
//   );

//   function onSubmit(data: ProductDTO): void {
//     const selectedVendor = allVendor.find(
//       (v) => v.vendorName === data.vendorName,
//     );

//     const {
//       vendorName,
//       productId, // remove
//       ...restData // keep the rest
//     } = data;
//     const payload: ProductDTO = {
//       ...restData,
//       vendorId: selectedVendor?.vendorId || 0,
//       unitPrice: Number(data.unitPrice),
//       // Ensure numeric fields are numbers, even if CustomForm sends them as string
//       createdBy: session.userId,
//       lastUpdatedBy: session.userId,
//       status: 1,
//     };
//     console.log('Data before validation:', payload);

//     postMutation.mutate(
//       { product: payload },
//       {
//         onSuccess: () => {
//           toast.success('Product added successfully!');
//           setIsOpen(false);
//           setFormFields(defaultValues); // Reset form fields
//         },
//         onError: (error: any) => {
//           toast.error(`Failed to add Product: ${error.message || error}`);
//           setFormFields(defaultValues);
//         },
//       },
//     );
//   }

//   function onUpdate(data: ProductUpdateDTO): void {
//     const selectedVendor = allVendor.find(
//       (v) => v.vendorName === data.vendorName,
//     );

//     const {
//       vendorName,
//       productId, // remove
//       ...restData // keep the rest
//     } = data;
//     const payload: ProductUpdateDTO = {
//       ...restData,
//       vendorId: selectedVendor?.vendorId || 0,
//       unitPrice: Number(data.unitPrice),
//       createdBy: session.userId,
//       lastUpdatedBy: session.userId,
//       status: data.status,
//     };
//     console.log('Data before validation:', payload);
//     console.log(data.productId);
//     putMutation.mutate(
//       { productId: data.productId?.toString() || '', product: payload },
//       {
//         onSuccess: () => {
//           toast.success('Product updated successfully!');
//           setIsOpen(false);
//           setFormFields(defaultValues); // Reset form fields
//         },
//         onError: (error: any) => {
//           toast.error(`Failed to update Product: ${error.message || error}`);
//           setFormFields(defaultValues);
//         },
//       },
//     );
//   }
  const fields: Array<Field> = [
    {
      name: '',
      label: 'HSN Code',
      type: 'text',
      placeholder: 'HSN Code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'productName',
      label: 'Product Name',
      type: 'text',
      placeholder: 'Product Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'productCategory',
      label: 'Product Category',
      type: 'select',
      placeholder: 'Product Category',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'vendorName',
      label: 'Vendor Name',
      type: 'select',
      placeholder: 'Vendor Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'unitPrice',
      label: 'Unit Price',
      type: 'number',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];
//   const options = {
//     productCategory: [
//       'Electronics',
//       'Manufacturing Components',
//       'Retail',
//       'Facilities Management',
//     ],
//     vendorName: allVendor.map((vendor) => vendor.vendorName),
//   };

//   const formStyles = {
//     label: 'text-sm font-bold text-black mb-1',
//     container:
//       'flex items-center justify-center min-h-screen p-4 overflow-auto',
//     form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
//     submitButton:
//       'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
//     cancelButton:
//       'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
//   };

  const handleOpen = () => {
    setFormFields(defaultValues); // Reset form fields for new entry
    setEdit(false); // Ensure it's in add mode
    setIsOpen(true);
  };
  const handleClose = () => {
    setIsOpen(false);
    setEdit(false); // Ensure edit mode is off when closing
    setFormFields(defaultValues); // Reset form fields to default
    setProductToDeleteId(null); // Clear vendorToDeleteId
    setShowDeleteConfirm(false); // Hide delete confirm modal
  };

  // Function to handle confirmation of delete
//   const handleConfirmDelete = () => {
//     if (productToDeleteId) {
//       deleteMutation.mutate(
//         { productId: productToDeleteId },
//         {
//           onSuccess: () => toast.success('Product deleted successfully!'),
//           onError: (error: any) =>
//             toast.error(`Failed to delete Product: ${error.message || error}`),
//           onSettled: () => {
//             setProductToDeleteId(null);
//             setShowDeleteConfirm(false);
//           },
//         },
//       );
//     }
//   };

  function handleOptionClick(option: string, row: any) {
    if (option === 'Delete') {
      setProductToDeleteId(row.productId?.toString() || null);
      setFormFields(row);
      setShowDeleteConfirm(true);
    } else if (option === 'Edit') {
      setFormFields(row);
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };

  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load products!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Site Configuartion"
          functions={allFunctions}
        //   access={{
        //     hasCreateAccess: hasCreateAccess,
        //     hasUpdateAccess: hasUpdateAccess,
        //   }}
          hide={{
           
            filter: false,
            hidden: false,
            download: false,
          }}
        />
      )}
    {isOpen && (
  <div className="fixed inset-0 flex items-center justify-center z-50">
    <Modal open={isOpen} onClose={handleClose}>
      <CustomForm
        initialValues={formFields}
        submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
        onClose={handleClose}
        fields={fields}
        styles={formStyles}
        label={edit ? 'Update Customer Details' : 'Create New Customer'}
        buttonLabel={edit ? 'Update' : 'Submit'}
      />
    </Modal>
  </div>
)}

      {/* Delete Confirmation Modal */}
      {/* <ConfirmationModal
        isOpen={showDeleteConfirm}
        onClose={handleClose}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        description={`Are you sure you want to delete Product ${formFields.productName}?`}
        confirmButtonText="Delete"
        cancelButtonText="Cancel"
        cancelButtonColor="gray"
      /> */}
    </div>
  );
}
