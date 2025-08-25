import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row ,Tab} from '@/types/table';
import type {SitemapDTO,
  SitemapUpdateDTO, } from '@/modal/sitemapDto';
import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { commonQuery, commonServices } from '@/integrations/Services/commonService';
import {

siteMapService,
SiteMapQuery,
// UpdatestatusById,
AddNewSiteMap,
} from '@/integrations/Services/sitemapService';
import {
FetchAllCustomerr
} from '@/integrations/Services/commonService';
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 statusQuery,
  statusServices
} from '@/integrations/Services/statusService';
import { number, string } from 'zod';

// interface userProps extends BaseProps { }
export default function Statusconfig(): JSX.Element {
   const router = useRouter()
   const isOEM = String(sessionStorage.getItem("userTypeName")) === "OEM";
     const companyId = Number(sessionStorage.getItem("companyId"));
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
    { id: 'userName', label: 'User Name ', defaultView: true, view: true, filterable: true },
      { id: 'siteNames', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'check', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
    statusMasterName:'',
    customerName:'',
    status:'Active',
    statusMasterId:"",
    
  };
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState<Row[]>([]);
  console.log(selectedRows);
  
   const [status, setStatus] = useState<Array<status>>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
    const [siteList, setSiteList] = useState<Array<Row>>([]);
        const [userList, setUserlist] = useState<Array<Row>>([]);
    
  console.log(tableValue);

const result = tableValue.map(user => ({
//  ...tableValue,
userId:user.userId,
 userName: user.userName,
  siteNames: user.sitemap.map(site => site.siteName).join(",")
}));
console.log(result);

  const [customerdata,setCustomer]= useState<Array<customerdata>>([]);

  const { isLoading, isError } = useQueriesFn([
  
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
   
  ]);

  const postMutation = useMutationFn(
    AddNewSiteMap,
SiteMapQuery.GET_ALL_SITE_MAP
  );
    const StateCallQuery = [
      {
        queryKey: SiteMapQuery.GET_ALL_SITE_MAP,
        api: siteMapService.FetchAllSitemap,
        setState: setTableValue,
        id: companyId,
      },
       {
        queryKey: SiteMapQuery.GET_ALL_SITE_LIST,
        api: siteMapService.FetchAllsiteList,
        setState: setSiteList,
        id: companyId,
      },
        {
        queryKey: SiteMapQuery.GET_ALL_USER_LIST,
        api: siteMapService.FetchAllUserList,
        setState: setUserlist,
        id: companyId,
      },
    ];
    useQueriesFnWithId(StateCallQuery);

function onSubmit(data: SitemapDTO): void {
  console.log("data.siteName:", data.siteName); // array of names
  console.log("siteList:", siteList);

  // Match siteIds properly
  const matchedSites = siteList
    .filter((site) => data.siteName.includes(site.siteName))
    .map((site) => site.siteId);

  // Get userId properly
  const matchedUser = userList?.find(
    (user) => user.userName === String(data.userName)
  );
  const userId = matchedUser ? matchedUser.userId : null;

  const payload: SitemapDTO = {
    createdBy: Number(userId),
    lastUpdatedBy: Number(userId),
    siteUserMappings: [
      {
        siteIds: matchedSites,
        userId: [userId],
      },
    ],
  };

  postMutation.mutate(
    { siteMap: payload },
    {
      onSuccess: () => {
        toast.success("Site Mapped successfully!");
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




//   function onUpdate(data: statusUpdateDTO): void {

//  const customer = customerdata.find(v => v.customerName === data.customerName);
//   const statusdata = status.find(
//       (v) => v.label === String(data.status),
//     )
// const {customerName,...filter}=data
//   const payload: statusUpdateDTO = {
//     ...filter, 
//     customerId: isOEM?customerId:Number(customer?.customerId) ,
//    status: Number(statusdata?.value),
//     lastUpdatedBy:String(userId)
    
//   };
//     putMutation.mutate(
//       { StatusId: data.statusMasterId || '', Status: payload },
//       {
//         onSuccess: () => {
//           toast.success('Status updated successfully!');
//           setIsOpen(false);
//           setFormFields(defaultValues); // Reset form fields
//         },
//         onError: (error: any) => {
//           toast.error(`Failed to update status: ${error.message || error}`);
//           setFormFields(defaultValues);
          
//         },
//       },
//     );
//   }

const fields: Array<Field> = [
  {
    name: 'userName',
    label: 'User',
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
      name: 'siteName',
      label: 'Site Name',
      type: 'multiSelect',
      placeholder: 'Site Name',
      required: true,
      onChange: (_, value: any) =>
        setFormFields({ ...formFields, siteName: value }),
      value: formFields.siteName,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-100 placeholder:text-gray-400 ',
      },
    },

  {
    name: 'status',
    label: 'Site Name',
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
      customerName: customerdata.map((type) => type.customerName),
siteName:siteList.map((site)=>site.siteName),
userName:userList.map((user)=>user.userName)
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
  const handleDeletedata=async()=>{

  }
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
    handleDelete:handleDeletedata,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };
 const tabs:Array<Tab>=[
     
    { label: 'Total Status', value: 'total' },
    { label: 'Active Status', value: 'active' },
    { label: 'Inactive Status', value: 'inactive' },
 
  
    ]
 function handleCheckboxChange(updatedRow: Row) {
  console.log(updatedRow);

  setSelectedRows((prev) => {
    if (updatedRow.check) {
      // ✅ Add row if checked (but avoid duplicates)
      return [...prev.filter((row) => row.userId !== updatedRow.userId), updatedRow];
    } else {
      // ❌ Remove row if unchecked
      return prev.filter((row) => row.userId !== updatedRow.userId);
    }
  });
}
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (

   
        <CustomTable
          headcells={headCells}
          rows={result}
          isdropdown={false}
          pageName="User Site Map"
          functions={allFunctions}
              tablabel="Site Map"
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
           onCheckeddataChange={handleCheckboxChange}
             tabsData={[]}
          hide={{
           
            filter: false,
            hidden: false,
            download: false,
            uploadDownload:true
          }}
             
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
              label={edit ? 'Update Site Map' : 'Create New Site Map'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  );
}