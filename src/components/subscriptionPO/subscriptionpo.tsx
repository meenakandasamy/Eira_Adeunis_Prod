<<<<<<< HEAD
import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import { useRouter, useSearch } from '@tanstack/react-router';
import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFnWithId } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import type { Field } from '@/types/form';
import { subscription, SubscriptionQuery } from '@/integrations/Services/subscription';
import dayjs from 'dayjs';


interface status extends BaseProps {}

export const Subcriptionpo = (props: status): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
  const router = useRouter();
  const { siteId: searchSiteId, siteName: searchSiteName } = useSearch({
    from: '/user/subscriptionpo',
  });

  const userId = Number(sessionStorage.getItem('userId'));

  const headCells: Array<HeadCell> = [
    // { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'poNumber', label: 'PO Number', defaultView: true, view: true, filterable: true },
    { id: 'plan', label: 'Plan', defaultView: true, view: true, filterable: true },
    { id: 'fromDate', label: 'From Date', defaultView: true, view: true, filterable: true },
    { id: 'toDate', label: 'To Date', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
  ];
    const headCell: Array<HeadCell> = [
    { id:'documentName', label: 'Document Name', defaultView: true, view: true, filterable: true },

    { id:'documentaction', label: 'Action', defaultView: true, view: true, filterable: false },
  ];

  const defaultValues = {
    siteName: '',
    siteId: null as number | null,
    sub_detailsId:'',
    plan: '',
    poNumber: '',
    fromDate: '',
    toDate: '',
    status: 'Active',
    emailId: '',
  };

  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [apicall, setisApicall] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [povalue,setPovalue]= useState<Array<Row>>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(
    searchSiteId || null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>(
    searchSiteName || ''
  );

  // Fetch subscriptions when siteId is available
  const StateCallQuery = selectedSiteId
    ? [
        {
          queryKey: SubscriptionQuery.GET_SUBSCRIPTION_LIST,
          api: subscription.FetchAllSubscriptions,
        setState: (response: any) => {
 console.log(response);
 
  const list = Array.isArray(response) ? response : [response];

console.log(list);

 const modified = list.map((item: any, index: number) => {
  console.log(`🟡 ITEM ${index}:`, item);

  return {
    ...item,
    siteName: item.siteName,
    poNumber: item.poNumber,
    plan: item.subscriptionPlan,

    // ✅ USE DIRECTLY — ALREADY FORMATTED BY BACKEND
    fromDate: item.formattedPoFromDate ?? '-',
    toDate: item.formattedPoToDate ?? '-',

    status: item.status === 1 ? 'Active' : 'Inactive',



  };
});


console.log(modified);


  setTableValue(modified);
},

          id: selectedSiteId,
        },
      ]
    : [];

  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery);

  // Set initial form values when siteId is provided from navigation
  useEffect(() => {
    if (searchSiteId && searchSiteName) {
      setSelectedSiteId(searchSiteId);
      setSelectedSiteName(searchSiteName);
      setFormFields((prev: any) => ({
        ...prev,
        siteName: searchSiteName,
        siteId: searchSiteId,
      }));
    }
  }, [searchSiteId, searchSiteName]);
  useEffect(() => {
  if (
    !isLoading &&
    selectedSiteId &&
    Array.isArray(tableValue) &&
    tableValue.length === 0 &&
    !isOpen // 🔒 prevents reopening loop
  ) {
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
    setEdit(false);
    setIsOpen(true);
  }
}, [isLoading, tableValue, selectedSiteId]);

  const postMutation = useMutationFn(
    subscription.SaveSubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );

  const putMutation = useMutationFn(
    subscription.UpdateSubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );
   const DeleteMutation = useMutationFn(
    subscription.Deleteubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );

 
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
};

async function onSubmit(data: any): Promise<void> {
  if (!selectedSiteId) {
    toast.error('Site ID is required');
    return;
  }
  let podetails
: { fileName: string; file: string }[] | undefined;

  // ✅ WAIT for base64 before building payload
  if (data?.document instanceof File) {
    const base64File: string = await fileToBase64(data.document);

    podetails
 = [
      {
        fileName: data.document.name,
        file: base64File, // ✅ STRING, not Promise
      },
    ];
  }
  setisApicall(true);
 const payload = {
  siteId: selectedSiteId,
  poNumber: data.poNumber,
  PoFromDate: data.fromDate ? dayjs(data.fromDate).format('YYYY-MM-DD HH:mm:ss') : undefined,
  PoToDate: data.toDate ? dayjs(data.toDate).format('YYYY-MM-DD HH:mm:ss') : undefined,
  subscriptionPlan: data.plan,
  status: data.status === 'Active' ? 1 : 0,
  createdBy: userId,
    ...(podetails
 ? { podetails
 } : {}),
};
  postMutation.mutate(
    { Subscription: payload },
    {
      onSuccess: () => {
        toast.success('Subscription PO added successfully!');
        setIsOpen(false);
        setFormFields({
          ...defaultValues,
          siteName: selectedSiteName,
          siteId: selectedSiteId,
        });
        setisApicall(false);
      },
      onError: (error: any) => {
        console.error('SAVE ERROR 👉', error);
        setisApicall(false);
        
        // Extract specific error message from backend
        const errorMessage = 
          typeof error?.response?.data === 'string'
            ? error.response.data
            : error?.response?.data?.message ||
              error?.response?.data?.statusDescription ||
              error?.response?.data?.error ||
              error?.message ||
              'Validation failed';
        
        // Show specific error messages
        if (errorMessage.toLowerCase().includes('po number') || 
            errorMessage.toLowerCase().includes('po number exist') ||
            errorMessage.toLowerCase().includes('po already')) {
          toast.error('PO number already exists');
        } else if (errorMessage.toLowerCase().includes('date') && 
                   (errorMessage.toLowerCase().includes('overlap') || 
                    errorMessage.toLowerCase().includes('overlapping'))) {
          toast.error('Date range overlaps with existing subscription');
        } else {
          toast.error(errorMessage);
        }
      },
    }
  );
}

async function onUpdate(data: any): Promise<void> {
  if (!selectedSiteId) {
    toast.error('Site ID is required for update');
    return;
  }

  setisApicall(true);

  let podetails
: { fileName: string; file: string }[] | undefined;
  if (data?.document instanceof File) {
    const base64File: string = await fileToBase64(data.document);

    podetails
 = [
      {
        fileName: data.document.name,
        file: base64File, // ✅ STRING, not Promise
      },
    ];
  }

  const payload = {
    siteId: selectedSiteId,
    poNumber: data.poNumber,
    PoFromDate: data.fromDate
      ? dayjs(data.fromDate).format('YYYY-MM-DD HH:mm:ss')
      : undefined,
    PoToDate: data.toDate
      ? dayjs(data.toDate).format('YYYY-MM-DD HH:mm:ss')
      : undefined,
    subscriptionPlan: data.plan,
    status: data.status === 'Active' ? 1 : 0,
    lastUpdatedBy: userId,
    createdBy: userId,
    ...(podetails
 ? { podetails
 } : {}),
  };
  putMutation.mutate(
    { subDetailsId: data.sub_detailsId, Subscription: payload },
    {
      onSuccess: () => {
        toast.success('Subscription PO updated successfully!');
        setIsOpen(false);
        setisApicall(false);
      },
      onError: (error: any) => {
        console.error('UPDATE ERROR 👉', error);
        setisApicall(false);
        
        // Extract specific error message from backend
        const errorMessage = 
          typeof error?.response?.data === 'string'
            ? error.response.data
            : error?.response?.data?.message ||
              error?.response?.data?.statusDescription ||
              error?.response?.data?.error ||
              error?.message ||
              'Validation failed';
        
        // Show specific error messages
        if (errorMessage.toLowerCase().includes('po number') || 
            errorMessage.toLowerCase().includes('po number exist') ||
            errorMessage.toLowerCase().includes('po already')) {
          toast.error('PO number already exists');
        } else if (errorMessage.toLowerCase().includes('date') && 
                   (errorMessage.toLowerCase().includes('overlap') || 
                    errorMessage.toLowerCase().includes('overlapping'))) {
          toast.error('Date range overlaps with existing subscription');
        } else {
          toast.error(errorMessage);
        }
      },
    }
  );
}

const calculateToDate = (fromDate: string | Date, plan: string): string => {
  if (!fromDate || !plan) return '';

  const from = dayjs(fromDate);
  if (!from.isValid()) return '';

  const years =
    plan === '1 Year' ? 1 : plan === '2 Years' ? 2 : plan === '5 Years' ? 5 : 0;

  if (!years) return '';

  // ✅ Match From Date display format
  return from.add(years, 'year').format('MMMM DD, YYYY');
};

const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'text',
      placeholder: 'Enter Site Name',
      required: true,
      disabled: !!selectedSiteId, // Disable if siteId is provided from navigation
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
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
  },
  onChange: (_name: string, value: string, form: any) => {
    // Update plan
    form.setFieldValue('plan', value);

    // Recalculate toDate when plan changes
    const currentFromDate = form.getFieldValue('fromDate');
    const newToDate = calculateToDate(currentFromDate, value);

    if (newToDate) {
      form.setFieldValue('toDate', newToDate);
    } else {
      form.setFieldValue('toDate', '');
    }
  },
}
,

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
      type: 'mui-date',
      required: true,
      onChange: (_name: string, value: Date, form: any) => {
        form.setFieldValue('fromDate', value);

        // Recalculate toDate when fromDate changes
        const currentPlan = form.getFieldValue('plan');
        const newToDate = calculateToDate(value, currentPlan);

        if (newToDate) {
          form.setFieldValue('toDate', newToDate);
        } else {
          form.setFieldValue('toDate', '');
        }
      },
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
      type: 'mui-date',
      required: true,
      disabled: true, // make it read-only, auto-calculated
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
    type: 'document',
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
    status: ['Active', 'Inactive'],
    plan: ['1 Year', '2 Years', '5 Years'],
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
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
    setEdit(false);
    setIsOpen(true);
  };

  const handleClose = () => {
    setIsOpen(false);
    setEdit(false);
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
  };
  const handleDelete=(row:any)=>{
    console.log(row);
    
      DeleteMutation.mutate(
    { subDetailsId: row.poId },
    {
      onSuccess: () => {
        toast.success('Document Deleted successfully!');
        setIsOpen(false);
        setisApicall(false);
      },
      onError: () => {
        setisApicall(false);
        toast.error('Validation failed');
      },
    }
  );
    

  }
  const handleDownload=(row:any)=>{
    console.log(row);
     const url = row?.fileUrl;


    const newWindow = window.open(url);
    console.log(newWindow);
    
  }
function getDocumentName(fileUrl?: string) {
  if (!fileUrl) return '';

  const encodedName = fileUrl.split('.com/')[1]?.split('/')[0];
  return encodedName ? decodeURIComponent(encodedName) : '';
}
  function handleOptionClick(option: string, row: any) {
    const poDetailsWithDocName = row?.poDetails?.map((item: any) => ({
  ...item,
  documentName: getDocumentName(item.fileUrl),
}));
setPovalue(poDetailsWithDocName);
    console.log(row?.poDetails);
    
    if (option === 'Edit') {
      const filteredValues: any = {
        siteName: row.siteName || selectedSiteName,
        siteId: selectedSiteId,
        plan: row.plan || '',
        poNumber: row.poNumber || '',
        fromDate: row.fromDate || '',
        toDate: row.toDate || '',
        status: row.status || 'Active',
        emailId: row.emailId || '',
      sub_detailsId: row.sub_detailsId,  
      };

      setFormFields(filteredValues);
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };

  // Show message if no siteId is provided
  if (!selectedSiteId) {
    return (
      <div className="m-2.5">
        <div className="flex justify-center items-center h-[80vh]">
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              Please select a site from Site Configuration to view subscriptions
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="m-2.5">
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        <div className="flex justify-center items-center h-[80vh]">
          <p className="text-red-500">Failed to load Subscription PO data!</p>
        </div>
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
              submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
              onClose={handleClose}
              fields={fields}
              fielddata={[]}
             headcelldata={headCell}
             rowdata={povalue}
              options={options}
              onDelete={handleDelete}
              onDownload={handleDownload}
              isapicall={apicall}
              styles={formStyles}
              folderPath="Subscription PO"
              label={
                edit ? 'Update Subscription PO' : 'Create New Subscription PO'
              }
              buttonLabel={
                edit
                  ? apicall
                    ? 'Updating...'
                    : 'Update'
                  : apicall
                    ? 'Submitting...'
                    : 'Submit'
              }
            />
          </Modal>
        </div>
      )}
    </div>
  );
};


=======
import { useState, useEffect } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import { useRouter, useSearch } from '@tanstack/react-router';
import type { BaseProps } from '@/types/common';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFnWithId } from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import type { Field } from '@/types/form';
import { subscription, SubscriptionQuery } from '@/integrations/Services/subscription';
import dayjs from 'dayjs';


interface status extends BaseProps {}

export const Subcriptionpo = (props: status): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
  const router = useRouter();
  const { siteId: searchSiteId, siteName: searchSiteName } = useSearch({
    from: '/user/subscriptionpo',
  });

  const userId = Number(sessionStorage.getItem('userId'));

  const headCells: Array<HeadCell> = [
    // { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'poNumber', label: 'PO Number', defaultView: true, view: true, filterable: true },
    { id: 'plan', label: 'Plan', defaultView: true, view: true, filterable: true },
    { id: 'fromDate', label: 'From Date', defaultView: true, view: true, filterable: true },
    { id: 'toDate', label: 'To Date', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
  ];
    const headCell: Array<HeadCell> = [
    { id:'documentName', label: 'Document Name', defaultView: true, view: true, filterable: true },

    { id:'documentaction', label: 'Action', defaultView: true, view: true, filterable: false },
  ];

  const defaultValues = {
    siteName: '',
    siteId: null as number | null,
    sub_detailsId:'',
    plan: '',
    poNumber: '',
    fromDate: '',
    toDate: '',
    status: 'Active',
    emailId: '',
  };

  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [apicall, setisApicall] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [povalue,setPovalue]= useState<Array<Row>>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(
    searchSiteId || null
  );
  const [selectedSiteName, setSelectedSiteName] = useState<string>(
    searchSiteName || ''
  );

  // Fetch subscriptions when siteId is available
  const StateCallQuery = selectedSiteId
    ? [
        {
          queryKey: SubscriptionQuery.GET_SUBSCRIPTION_LIST,
          api: subscription.FetchAllSubscriptions,
        setState: (response: any) => {
 console.log(response);
 
  const list = Array.isArray(response) ? response : [response];

console.log(list);

 const modified = list.map((item: any, index: number) => {
  console.log(`🟡 ITEM ${index}:`, item);

  return {
    ...item,
    siteName: item.siteName,
    poNumber: item.poNumber,
    plan: item.subscriptionPlan,

    // ✅ USE DIRECTLY — ALREADY FORMATTED BY BACKEND
    fromDate: item.formattedPoFromDate ?? '-',
    toDate: item.formattedPoToDate ?? '-',

    status: item.status === 1 ? 'Active' : 'Inactive',



  };
});


console.log(modified);


  setTableValue(modified);
},

          id: selectedSiteId,
        },
      ]
    : [];

  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery);

  // Set initial form values when siteId is provided from navigation
  useEffect(() => {
    if (searchSiteId && searchSiteName) {
      setSelectedSiteId(searchSiteId);
      setSelectedSiteName(searchSiteName);
      setFormFields((prev: any) => ({
        ...prev,
        siteName: searchSiteName,
        siteId: searchSiteId,
      }));
    }
  }, [searchSiteId, searchSiteName]);
  useEffect(() => {
  if (
    !isLoading &&
    selectedSiteId &&
    Array.isArray(tableValue) &&
    tableValue.length === 0 &&
    !isOpen // 🔒 prevents reopening loop
  ) {
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
    setEdit(false);
    setIsOpen(true);
  }
}, [isLoading, tableValue, selectedSiteId]);

  const postMutation = useMutationFn(
    subscription.SaveSubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );

  const putMutation = useMutationFn(
    subscription.UpdateSubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );
   const DeleteMutation = useMutationFn(
    subscription.Deleteubscription,
    SubscriptionQuery.GET_SUBSCRIPTION_LIST
  );

 
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
  });
};

async function onSubmit(data: any): Promise<void> {
  if (!selectedSiteId) {
    toast.error('Site ID is required');
    return;
  }
  let podetails
: { fileName: string; file: string }[] | undefined;

  // ✅ WAIT for base64 before building payload
  if (data?.document instanceof File) {
    const base64File: string = await fileToBase64(data.document);

    podetails
 = [
      {
        fileName: data.document.name,
        file: base64File, // ✅ STRING, not Promise
      },
    ];
  }
  setisApicall(true);
 const payload = {
  siteId: selectedSiteId,
  poNumber: data.poNumber,
  PoFromDate: data.fromDate ? dayjs(data.fromDate).format('YYYY-MM-DD HH:mm:ss') : undefined,
  PoToDate: data.toDate ? dayjs(data.toDate).format('YYYY-MM-DD HH:mm:ss') : undefined,
  subscriptionPlan: data.plan,
  status: data.status === 'Active' ? 1 : 0,
  createdBy: userId,
    ...(podetails
 ? { podetails
 } : {}),
};
  postMutation.mutate(
    { Subscription: payload },
    {
      onSuccess: () => {
        toast.success('Subscription PO added successfully!');
        setIsOpen(false);
        setFormFields({
          ...defaultValues,
          siteName: selectedSiteName,
          siteId: selectedSiteId,
        });
        setisApicall(false);
      },
      onError: (error: any) => {
        console.error('SAVE ERROR 👉', error);
        setisApicall(false);
        toast.error('Validation failed');
      },
    }
  );
}

async function onUpdate(data: any): Promise<void> {
  if (!selectedSiteId) {
    toast.error('Site ID is required for update');
    return;
  }

  setisApicall(true);

  let podetails
: { fileName: string; file: string }[] | undefined;
  if (data?.document instanceof File) {
    const base64File: string = await fileToBase64(data.document);

    podetails
 = [
      {
        fileName: data.document.name,
        file: base64File, // ✅ STRING, not Promise
      },
    ];
  }

  const payload = {
    siteId: selectedSiteId,
    poNumber: data.poNumber,
    PoFromDate: data.fromDate
      ? dayjs(data.fromDate).format('YYYY-MM-DD HH:mm:ss')
      : undefined,
    PoToDate: data.toDate
      ? dayjs(data.toDate).format('YYYY-MM-DD HH:mm:ss')
      : undefined,
    subscriptionPlan: data.plan,
    status: data.status === 'Active' ? 1 : 0,
    lastUpdatedBy: userId,
    createdBy: userId,
    ...(podetails
 ? { podetails
 } : {}),
  };
  putMutation.mutate(
    { subDetailsId: data.sub_detailsId, Subscription: payload },
    {
      onSuccess: () => {
        toast.success('Subscription PO updated successfully!');
        setIsOpen(false);
        setisApicall(false);
      },
      onError: () => {
        setisApicall(false);
        toast.error('Validation failed');
      },
    }
  );
}

const calculateToDate = (fromDate: string | Date, plan: string): string => {
  if (!fromDate || !plan) return '';

  const from = dayjs(fromDate);
  if (!from.isValid()) return '';

  const years =
    plan === '1 Year' ? 1 : plan === '2 Years' ? 2 : plan === '5 Years' ? 5 : 0;

  if (!years) return '';

  // ✅ Match From Date display format
  return from.add(years, 'year').format('MMMM DD, YYYY');
};

const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'text',
      placeholder: 'Enter Site Name',
      required: true,
      disabled: !!selectedSiteId, // Disable if siteId is provided from navigation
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
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
  },
  onChange: (_name: string, value: string, form: any) => {
    // Update plan
    form.setFieldValue('plan', value);

    // Recalculate toDate when plan changes
    const currentFromDate = form.getFieldValue('fromDate');
    const newToDate = calculateToDate(currentFromDate, value);

    if (newToDate) {
      form.setFieldValue('toDate', newToDate);
    } else {
      form.setFieldValue('toDate', '');
    }
  },
}
,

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
      onChange: (_name: string, value: Date, form: any) => {
        form.setFieldValue('fromDate', value);

        // Recalculate toDate when fromDate changes
        const currentPlan = form.getFieldValue('plan');
        const newToDate = calculateToDate(value, currentPlan);

        if (newToDate) {
          form.setFieldValue('toDate', newToDate);
        } else {
          form.setFieldValue('toDate', '');
        }
      },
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
      type: 'text',
      required: true,
      disabled: true, // make it read-only, auto-calculated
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
    type: 'document',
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
    status: ['Active', 'Inactive'],
    plan: ['1 Year', '2 Years', '5 Years'],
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
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
    setEdit(false);
    setIsOpen(true);
    setPovalue([])
  };

  const handleClose = () => {
    setIsOpen(false);
    setEdit(false);
    setFormFields({
      ...defaultValues,
      siteName: selectedSiteName,
      siteId: selectedSiteId,
    });
  };
  const handleDelete=(row:any)=>{
    console.log(row);
    
      DeleteMutation.mutate(
    { subDetailsId: row.poId },
    {
      onSuccess: () => {
        toast.success('Document Deleted successfully!');
        setIsOpen(false);
        setisApicall(false);
      },
      onError: () => {
        setisApicall(false);
        toast.error('Validation failed');
      },
    }
  );
    

  }
  const handleDownload=(row:any)=>{
    console.log(row);
     const url = row?.fileUrl;


    const newWindow = window.open(url);
    console.log(newWindow);
    
  }
function getDocumentName(fileUrl?: string) {
  if (!fileUrl) return '';

  const encodedName = fileUrl.split('.com/')[1]?.split('/')[0];
  return encodedName ? decodeURIComponent(encodedName) : '';
}
  function handleOptionClick(option: string, row: any) {
    const poDetailsWithDocName = row?.poDetails?.map((item: any) => ({
  ...item,
  documentName: getDocumentName(item.fileUrl),
}));
setPovalue(poDetailsWithDocName);
    console.log(row?.poDetails);
    
    if (option === 'Edit') {
      const filteredValues: any = {
        siteName: row.siteName || selectedSiteName,
        siteId: selectedSiteId,
        plan: row.plan || '',
        poNumber: row.poNumber || '',
        fromDate: row.fromDate || '',
        toDate: row.toDate || '',
        status: row.status || 'Active',
        emailId: row.emailId || '',
      sub_detailsId: row.sub_detailsId,  
      };

      setFormFields(filteredValues);
      setIsOpen(true);
      setEdit(true);
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };

  // Show message if no siteId is provided
  if (!selectedSiteId) {
    return (
      <div className="m-2.5">
        <div className="flex justify-center items-center h-[80vh]">
          <div className="text-center">
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              Please select a site from Site Configuration to view subscriptions
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="m-2.5">
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        <div className="flex justify-center items-center h-[80vh]">
          <p className="text-red-500">Failed to load Subscription PO data!</p>
        </div>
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
              submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
              onClose={handleClose}
              fields={fields}
             headcelldata={headCell}
             rowdata={povalue}
              options={options}
              onDelete={handleDelete}
              onDownload={handleDownload}
              isapicall={apicall}
              styles={formStyles}
              folderPath="Subscription PO"
              label={
                edit ? 'Update Subscription PO' : 'Create New Subscription PO'
              }
              buttonLabel={
                edit
                  ? apicall
                    ? 'Updating...'
                    : 'Update'
                  : apicall
                    ? 'Submitting...'
                    : 'Submit'
              }
            />
          </Modal>
        </div>
      )}
    </div>
  );
};


>>>>>>> eaa5cc40334942afd5ee2800cd36b9395713d450
