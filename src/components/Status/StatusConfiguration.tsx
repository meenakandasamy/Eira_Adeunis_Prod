import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type {   statusUpdateDTO,
  statusDTO, } from '@/modal/statusDTO';

import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { commonQuery, commonServices } from '@/integrations/Services/commonService';
import {
FetchAllstatuss,
UpdatestatusById,
AddNewstatus
} from '@/integrations/Services/statusService';
import {
FetchAllCustomerr
} from '@/integrations/Services/commonService';
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 statusQuery,
  statusServices
} from '@/integrations/Services/statusService';

interface userProps extends BaseProps { }
export default function UserConfiguration(props: userProps): JSX.Element {
 
    interface customerdata {
    customerId: number;
customerName?: string;
  }

  const headCells: Array<HeadCell> = [
    { id: 'statusMasterName', label: 'Site Name ', defaultView: true, view: true, filterable: true },
   
      { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
    statusMasterName:'',
    customerName:'',
    status:'Active',
    statusMasterId:"",
  };

   const { hasCreateAccess, hasUpdateAccess,  } = props;
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [customerdata,setCustomer]= useState<Array<customerdata>>([]);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: statusQuery. GET_ALL_STATUS,
      api: FetchAllstatuss,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
    },
     {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: FetchAllCustomerr,
      setState: setCustomer,
    },
  
    

  ]);


  const putMutation = useMutationFn(
    UpdatestatusById,
   statusQuery.GET_ALL_STATUS,
  );
  const postMutation = useMutationFn(
    AddNewstatus,
  statusQuery.GET_ALL_STATUS,
  );

function onSubmit(data: statusDTO): void {
  console.log('Form Data:', data);

  const customer = customerdata.find(v => v.customerName === data.customerName);

const {customerName,statusMasterId,...filter}=data
  const payload: statusDTO = {
    ...filter, // Assuming filter is defined
    customerId: customer?.customerId || '',
    status: data?.status === "Active" ? 1 : 0,
    createdBy:"2"
  };

  console.log('Payload for submission:', payload);

  postMutation.mutate(
    { Status: payload },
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


  function onUpdate(data: statusUpdateDTO): void {
    console.log(data);
    
  

 const customer = customerdata.find(v => v.customerName === data.customerName);

const {customerName,lastUpdatedDate,createdBy,statusParameterMaping,userName,statusMasterIdcreatedDate,...filter}=data
  const payload: statusUpdateDTO = {
    ...filter, // Assuming filter is defined
    customerId: customer?.customerId || '',
    status: data?.status === "Active" ? 1 : 0,
    lastUpdatedBy:"2"
    
  };
    console.log('Data before validation:', payload);

    putMutation.mutate(
      { StatusId: data.statusMasterId?.toString() || '', Status: payload },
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
      name: 'statusMasterName',
      label: 'Status MasterName',
      type: 'text',
      placeholder: 'Site Name',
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
      placeholder: 'Sector Type',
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
      placeholder: 'Unit Price',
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
      'Inactive',
    ],
  
      customerName: customerdata.map((type) => type.customerName || ''),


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
    setFormFields(defaultValues); 
    setEdit(false); 
    setIsOpen(true);
  };
  const handleClose = () => {
    setIsOpen(false);
    setEdit(false); 
    setFormFields(defaultValues); 

  };


  function handleOptionClick(option: string, row: any) {
     if (option === 'Edit') {
      console.log(row);
      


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
<>
         <h2 className="text-xl font-semibold text-gray-800 mb-4">Status Configuration</h2>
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
          <Modal
            open={isOpen}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
              label={edit ? 'Update Site Details' : 'Create New Site'}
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
