import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type {   CustomerUpdateDTO,
  CustomerDTO, } from '@/modal/customerDTO';
import type { BaseProps } from '@/types/common';
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import { ErrorCodeQuery } from '@/integrations/Services/errorcodeService';
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable'; import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import {
FetchAllCustomers,
UpdateCustomerById,
  AddNewCustomer,
  FetchAllsSubscription,
} from '@/integrations/Services/customerService';
import { errorCodeServices } from '@/integrations/Services/errorcodeService';

//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 CustomerQuery,

} from '@/integrations/Services/customerService';
import {
 SiteQuery,
 siteServices,

} from '@/integrations/Services/siteService';


interface customer extends BaseProps { }
export default function ErrorCode(props: customer): JSX.Element {
  interface Subscription {
    subscriptionId: number;
    subscriptionName: string;
    
  }
    interface errorcodes {
    countryId: number;
customerName?: string;
  }
  interface categoryListByCustomerId {
    categoryId: number;
equipmentCategory?: string;
  }
  interface EquipmentTypeList {
    equipmentTypeId: number;
equipmentType?: string;
  }
  const headCells: Array<HeadCell> = [
       { id: 'errorCode', label: 'Error Code', defaultView: true, view: true, filterable: true },
    { id: 'customerName', label: 'customer Name', defaultView: true, view: true, filterable: true },
    { id: 'equipmentCategory', label: 'equipment Category', defaultView: true, view: true, filterable: true },
    { id: 'equipmentType', label: 'equipment Type', defaultView: true, view: true, filterable: true },
    { id: 'Description', label: 'Description', defaultView: true, view: true, filterable: true },
    { id: 'ErrorMessage', label: ' Error Message', defaultView: true, view: true, filterable: true },
    { id: 'ErrorType', label: 'Error Type', defaultView: true, view: true, filterable: true },
    { id: 'Priority', label: 'Priority', defaultView: true, view: true, filterable: true },
    { id: 'ApprovedBy', label: 'Approved By', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },


  ];

 const defaultValues = {
  errorCode: '',
  customerName: '',
  equipmentCategory: '',
  equipmentType: '',
  Description: '',
  ErrorMessage: '',
  ErrorType: '',
  Priority: '',
  ApprovedBy: '',
  status: 'Active',
};


  const { hasCreateAccess, hasUpdateAccess, } = props;
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
   const [countrytype, setCountrytype] = useState<Array<country>>([]);
const [Subscription, setAllSubscription] = useState<Array<Subscription>>([])
    const [errorCodes, setErrorCodes] = useState<Array<errorcodes>>([]);
    const [categoryList, setCategoryList] = useState<Array<categoryListByCustomerId>>([]);
    const [equipmentTypeList, setEquipmentTypeList] = useState<Array<EquipmentTypeList>>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(
    null,
  );
  
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
console.log(tableValue);

 const { isLoading, isError } = useQueriesFn([
 
  {
    queryKey: ErrorCodeQuery.GET_ALL_ERROR_CODES, // You need to define this in constants
    api: errorCodeServices.FetchAllErrorCodes,
    setState: setErrorCodes, 
  },
  
  {
    queryKey: ErrorCodeQuery.GET_ALL_CATEGORIES, // You need to define this in constants
    api: errorCodeServices.FetchCategoryListByCustomerId,
    setState: setCategoryList, 
  },
  
  {
    queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES, // You need to define this in constants
    api: errorCodeServices.FetchAllEquipmentTypeList,
    setState: setEquipmentTypeList, 
  },
] )

//   const putMutation = useMutationFn(
//     UpdateCustomerById,
//     CustomerQuery.  GET_ALL_CUSTOMER,
//   );
//   const postMutation = useMutationFn(
//     AddNewCustomer,
//     CustomerQuery.  GET_ALL_CUSTOMER,
//   );

 
function onSubmit(data: CustomerDTO): void {
  console.log('Raw submitted data:', data);

  const subscription = Subscription.find(
    (v) => v.subscriptionName === data.subscriptionName
  );
  console.log(subscription);
  
const { subscriptionName, ...restData } = data;
  const payload: CustomerDTO = {
   ...data,
    subscriptionId: subscription?.subscriptionId || 0,
     createdBy:"5",
    lastUpdatedBy: "5",
    customerLogoPath: '',
    customeradditionalfield: [],
    companyId: "2",
    status: data.status === 'Active' ? 1 : 0,
    
  };

  console.log('Data before validation:', payload);

  postMutation.mutate(
    { customer: payload },
    {
      onSuccess: () => {
        toast.success('Product added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to add Product: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
}


 
  function onUpdate(data: CustomerUpdateDTO): void {
  const subscription = Subscription.find(
    (v) => v.subscriptionName === data.subscriptionName
  );

  
    const payload: CustomerDTO = {
   ...data,
    subscriptionId: subscription?.subscriptionId || 0,
     createdBy:"5",
    lastUpdatedBy: "5",
    customerLogoPath: '',
    customeradditionalfield: [],
    companyId: "2",
    status: data.status === 'Active' ? 1 : 0,
    
  };
    console.log('Data before validation:', payload);
   
    putMutation.mutate(
      {  CustomerId: data.companyId?.toString() || '', Customer: payload },
      {
        onSuccess: () => {
          toast.success('Product updated successfully!');
          setIsOpen(false);
          setFormFields(defaultValues); // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Product: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      },
    );
  }
  const fields: Array<Field> = [
    {
      name: 'errorCode',
      label: 'Error Code',
      type: 'text',
      placeholder: 'Error Code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'customerName',
      label: 'Customer Name',
      type: 'select',
      placeholder: 'Customer Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'equipmentCategory',
      label: 'Equipment Category',
      type: 'select',
      placeholder: 'Equipment Category',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'equipmentType',
      label: 'Equipment Type',
      type: 'select',
      placeholder: 'Equipment Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'Description',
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
      name: 'ErrorMessage',
      label: 'Error Message ',
      type: 'text',
      placeholder: 'Error Message ',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'ErrorType',
      label: 'Error Type',
      type: 'text',
      placeholder: 'Error Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'Priority',
      label: 'Priority ',
      type: 'select',
      placeholder: 'address',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'ApprovedBy',
      label: 'Approved By',
      type: 'text',
      placeholder: 'Approved By',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Status ',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];
  const options = {
    status: [
      'Active',
      'In Active',
     
    ],
    Priority: [
      'High',
      'Medium',
        'Low',
     
    ],
    subscriptionName: Subscription.map((vendor) => vendor.subscriptionName),
     country: countrytype.map((country) => country.countryName),
     customerName: errorCodes.map((customer) => customer.customerName),
     equipmentCategory:categoryList.map((category) => category.equipmentCategory),
    equipmentType: equipmentTypeList.map((equipment) => equipment.equipmentType),
  };

  const formStyles = {
    label: 'text-sm font-bold text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  };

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
        <> <h2 className="text-xl font-semibold text-gray-800 mb-4">Error Code</h2>
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Site Configuartion"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          hide={{
           
            filter: false,
            hidden: false,
            download: false,
          }}
        />
        </>
      )}
    {isOpen && (
  <div className="fixed inset-0 flex items-center justify-center z-50">
    <Modal open={isOpen} onClose={handleClose}>
      <CustomForm
        initialValues={formFields}
        submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
        onClose={handleClose}
        fields={fields}
        options={options}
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
