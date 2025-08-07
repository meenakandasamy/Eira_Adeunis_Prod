import { useState,useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row ,Tab} from '@/types/table';
import type {   statusUpdateDTO,
  statusDTO, } from '@/modal/statusDTO';
 import DraggableList from "./../ui/draggableList";
 import type { DraggableItem } from './../ui/draggableList';

import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { commonQuery, commonServices } from '@/integrations/Services/commonService';
import {
UpdateReportsById,
AddNewReports
} from '@/integrations/Services/ReportService';
import {
 ReportsQuery,
  Reportsservices
} from '@/integrations/Services/ReportService';
import { number, string } from 'zod';

// interface userProps extends BaseProps { }
export default function Statusconfig(): JSX.Element {
   const router = useRouter()
   const isOEM = Number(sessionStorage.getItem("userTypeId")) == 1;
     const customerId = Number(sessionStorage.getItem("customerId"));
          const userId = Number(sessionStorage.getItem("userId"));
    interface customerdata {
    customerId: number;
customerName?: string;
  }
      interface status {
    value: number;
label?: string;
  }
       interface siteName {
    siteId: number;
siteName?: string;
  }
      interface Parameter {
    parameterId: number;
parameterName?: string;
  }
 

  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name ', defaultView: true, view: true, filterable: true },
      { id: 'reportName', label: 'Report Name ', defaultView: true, view: true, filterable: true },
        { id: 'range', label: 'Time period ', defaultView: true, view: true, filterable: true },
  { id: 'parameterName', label: 'Parameter Name ', defaultView: true, view: true, filterable: true },
      { id: 'emailId', label: 'Mail Id ', defaultView: true, view: true, filterable: true },
      { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
    statusMasterName:'',
    customerName:'',
    status:'Active',
    statusMasterId:"",
    
  };
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
   const [status, setStatus] = useState<Array<status>>([]);
    const [siteName, setSiteName] = useState<Array<siteName>>([]);
   
  const [edit, setEdit] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [Parameter,setParameter]=useState<Array<Parameter>>([]);
  const [customerdata,setCustomer]= useState<Array<customerdata>>([]);
// Update your state and useEffect for parameters
const [availableParameters, setAvailableParameters] = useState<DraggableItem[]>([]);
const [selectedParameters, setSelectedParameters] = useState<DraggableItem[]>([]);
console.log(availableParameters, "selectedParameters");
console.log(selectedParameters, "availableParameters");
useEffect(() => {
  if (Parameter.length > 0) {
    const mapped = Parameter.map(param => ({
      id: param.parameterId.toString(),
      content: <div>{param.parameterName}</div>,
      
    }));
    setAvailableParameters(mapped);
    // setSelectedParameters([]); // Reset selected parameters when parameters change
  }
}, [Parameter]);


  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: ReportsQuery.GET_ALL_REPORTS,
      api: Reportsservices.FetchAllReportss,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },},
     {
      queryKey: ReportsQuery. GET_ALL_PARAMETER,
      api: Reportsservices.FetchAllParameter,
      setState:setParameter
  },
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices. FetchSiteList,
      setState: setSiteName
      
    },
    
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
   
  ]);
  const putMutation = useMutationFn(
    UpdateReportsById,
   ReportsQuery.GET_ALL_REPORTS,
  );
  const postMutation = useMutationFn(
    AddNewReports,
  ReportsQuery.GET_ALL_REPORTS,
  );


function onSubmit(data: statusDTO): void {
  const customer = customerdata.find(v => v.customerName === data.customerName);
     const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
const {customerName,statusMasterId,...filter}=data
  const payload: statusDTO = {
    ...filter, // Assuming filter is defined
    customerId: isOEM?customerId:Number(customer?.customerId) ,
    status: Number(statusdata?.value),
    createdBy:String(userId),
  };
  postMutation.mutate(
    { Status: payload },
    {
      onSuccess: () => {
        toast.success('Status added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to add Status: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );
}


  function onUpdate(data: statusUpdateDTO): void {

 const customer = customerdata.find(v => v.customerName === data.customerName);
  const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
const {customerName,...filter}=data
  const payload: statusUpdateDTO = {
    ...filter, 
    customerId: isOEM?customerId:Number(customer?.customerId) ,
   status: Number(statusdata?.value),
    lastUpdatedBy:String(userId)
    
  };
    putMutation.mutate(
      { StatusId: data.statusMasterId || '', Status: payload },
      {
        onSuccess: () => {
          toast.success('Status updated successfully!');
          setIsOpen(false);
          setFormFields(defaultValues); // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update status: ${error.message || error}`);
          setFormFields(defaultValues);
        },
      },
    );
  }
    const handleSiteNameClick = (row: Row) => {
  
  router.navigate({
    to: '/user/statusMaster',
    search: {
   
      statusMasterId: row.statusMasterId // Pass only what's needed
    },
  });
};
const fields: Array<Field> = [
  {
    name: 'siteName',
    label: 'Site Name',
    type: 'select',
    placeholder: 'Site Name',
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },
    {
    name: 'reportName',
    label: 'Report Name',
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
    name: 'range',
    label: 'Time period',
    type: 'select',
    placeholder: 'Site Name',
    styles: {
      wrapper: 'flex flex-col gap-1',
      label: 'text-sm font-medium text-gray-500',
      input:
        'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    },
  },
  
   {
    name: 'parameterName',
    label: 'Time period',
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
    name: 'emailId',
    label: 'EmailId',
    type: 'text',
    placeholder: 'EmailId',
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
   status: status.map((state) => state.label ),
     siteName:siteName.map((v)=>v.siteName),
range:["DGR","Daily","Weekly","Monthly","Yearly"]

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
      
  const filteredValues: any = {};
    Object.keys(defaultValues).forEach((key) => {
      filteredValues[key] = row[key] ?? defaultValues[key]; 
    });

      setFormFields(filteredValues);
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };
 const tabs:Array<Tab>=[
       
      { label: 'Site Report', value: 'siteReport' },
      { label: 'Block Report', value: 'blockReport' },
  
   
    
      ]
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (

   
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          isdropdown={false}
          pageName="Report Configuartion"
          functions={allFunctions}
              tablabel="Status"
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
           tabsData={tabs}
          hide={{
           
            filter: false,
            hidden: false,
            download: false,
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
              styles={formStyles}
                availableItems={availableParameters}
  selectedItems={selectedParameters}
onSelectedChange={(newSelectedItems) => {
  setSelectedParameters(newSelectedItems);
  setAvailableParameters(availableParameters.filter(
    item => !newSelectedItems.some(selected => selected.id === item.id)
  ));
}}
             
              ondropChange={(newSelectedItems) => {
  
  
  console.log("Updated selected items:", newSelectedItems);
}}
              label={edit ? 'Update Report' : 'Create New Report'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />

     
          </Modal>
        </div>
      )}
   
    </div>
  );
}