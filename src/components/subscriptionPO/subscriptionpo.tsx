import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row ,Tab} from '@/types/table';

import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import type { Field } from '@/types/form'

interface status extends BaseProps {}

  export const Subcriptionpo = (props: status): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
   const router = useRouter()
   const isOEM = String(sessionStorage.getItem("userTypeName")) == "OEM";
     const customerId = Number(sessionStorage.getItem("customerId"));
     const companyId = sessionStorage.getItem("companyId");
          const userId = Number(sessionStorage.getItem("userId"));
    interface customerdata {
    customerId: number;
customerName?: string;
  }
      interface status {
    value: number;
label?: string;
  }

 const headCells: Array<HeadCell> = [
 
  { id: 'poNumber', label: 'PO Number', defaultView: true, view: true, filterable: true },
  { id: 'fromDate', label: 'From Date', defaultView: true, view: true, filterable: true },
  { id: 'toDate', label: 'To Date', defaultView: true, view: true, filterable: true },
  { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
  { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
];


  const defaultValues = {
    statusMasterName:'',
    customerName:'',
    status:'Active',
    statusMasterId:"",
    customerId:0,
    statusId:0
    
  };
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
   const [status, setStatus] = useState<Array<status>>([]);
  const [edit, setEdit] = useState<boolean>(false);
    const [apicall, setisApicall] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [customerdata,setCustomer]= useState<Array<customerdata>>([]);

  const { isLoading, isError } = useQueriesFn([
  
    //  {
    //   queryKey: commonQuery.GET_ALL_STATUS,
    //   api: commonServices. FetchStatusList,
    //   setState: setStatus
      
    // },
 
  ]);
//  const StateCallQuery = [
//     {
//       queryKey: statusQuery. GET_ALL_STATUS,
//       api:session.userTypeName==='OEM'?FetchAllstatuss:FetchCustomerId,
//       setState: (data: Array<Row>) => {
//     const modified = data.map((item) => ({
//       ...item,
//       status: item.status === 1 ? "Active" : "Inactive",
//     }));
//     setTableValue(modified);
//   },
//   id:session.userTypeName==='OEM'?session.companyId:session.customerId,
//     },
//      {
//       queryKey: commonQuery. GET_ALL_CUSTOMER,
//       api: FetchAllCustomerr,
//       setState: setCustomer,
//         id:companyId,
//   },

   
//  ]
//  useQueriesFnWithId( StateCallQuery )
//   const putMutation = useMutationFn(
//     UpdatestatusById,
//    statusQuery.GET_ALL_STATUS,
//   );
//   const postMutation = useMutationFn(
//     AddNewstatus,
//   statusQuery.GET_ALL_STATUS,
//   );


function onSubmit(data: statusDTO): void {
    setisApicall(true)

const {customerName,statusMasterId,...filter}=data
  const payload: statusDTO = {
    ...filter, // Assuming filter is defined
 customerId:session.userTypeName==="End Customer"?session.customerId:data.customerId,
    status: Number(1),
    createdBy:String(userId),
  };
  console.log(payload,"payload");
  
  postMutation.mutate(
    { Status: payload },
    {
      onSuccess: () => {
        toast.success('Status Master added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
                    setisApicall(false)

      },
      onError: (error: any) => {
                    setisApicall(false)

        toast.error(`Failed to add Status Master: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
}


  function onUpdate(data: statusUpdateDTO): void {
        setisApicall(true)

const {customerName,...filter}=data
  const payload: statusUpdateDTO = {
    ...filter, 
   customerId:session.userTypeName==="End Customer"?session.customerId:data.customerId,
   status: Number(data?.statusId),
    lastUpdatedBy:String(userId)
    
  };
  console.log(payload);
  
    putMutation.mutate(
      { StatusId: data.statusMasterId || '', Status: payload },
      {
        onSuccess: () => {
          toast.success('Status Master updated successfully!');
          setIsOpen(false);
          setFormFields(defaultValues); // Reset form fields
                      setisApicall(false)

        },
        onError: (error: any) => {
                      setisApicall(false)

          toast.error(`Failed to update Status Master: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      },
    );
  }
    const handleSiteNameClick = (row: Row) => {
  
  router.navigate({
    to: '/user/statusMaster',
    search: {

      statusMasterId:Number(row.statusMasterId) // Pass only what's needed
    },
  });
};
const fields: Array<Field> = [
  {
    name: 'siteName',
    label: 'Site Name',
    type: 'text',
    placeholder: 'Enter Site Name',
    required: true,
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },

  {
    name: 'plan',
    label: 'Plan',
    type: 'select',
    required: true,
    options: ['1 year', '2 years', '5 years'],
    placeholder: 'Select Plan',
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },

  {
    name: 'poNumber',
    label: 'PO Number',
    type: 'text',
    placeholder: 'Enter PO Number',
    required: true,
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },

  {
    name: 'fromDate',
    label: 'From Date',
    type: 'date',
    required: true,
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },

  {
    name: 'toDate',
    label: 'To Date',
    type: 'date',
    required: true,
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
    options: ['Active', 'Inactive'],
    required: true,
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },

  {
    name: 'document',
    label: 'Upload Document',
    type: 'file',
    required: false,
    placeholder: 'Upload PDF / Image',
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },
];

  const options = {
   status: status.map((state) => state.label ),
customerName: customerdata
  .map((type) => type.customerName || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),


  };

  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
     form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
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
      
  const filteredValues: any = {};
    Object.keys(defaultValues).forEach((key) => {
      filteredValues[key] = row[key] ?? defaultValues[key]; 
    });
  const statusId = status.find(
        (c) => c.label === row.status,
      )?.value
       setFormFields({...filteredValues,statusId:statusId})
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };
//  const tabs:Array<Tab>=[
     
//     { label: 'Total Status Master', value: 'total' },
//     { label: 'Active Status Master', value: 'active' },
//     { label: 'Inactive Status Master', value: 'inactive' },
 
  
//     ]
  return (
  <div className="m-2.5">
    {isLoading ? ( // Show loader when loading or table is empty
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load Status!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        isdropdown={false}
        pageName="Subscription PO"
        tablabel="Status"
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        tabsData={[]}
        hide={{
          add: !hasCreateAccess,
          filter: false,
          hidden: false,
          download: false,
          uploadDownload: true,
          downloadTemplate: true,
          Delete: true,
        }}
        onClick={handleSiteNameClick}
        clickableColumn="statusMasterName"
      />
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
                           isapicall={apicall}
            styles={formStyles}
            label={
              edit
                ? 'Update Subscription PO'
                : 'Create New Subscription PO'
            }
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}          />
        </Modal>
      </div>
    )}
  </div>
);

}