// import { useState, useEffect } from 'react';
// import Modal from '@mui/material/Modal';
// import { toast } from 'sonner';
// import type { HeadCell, Row } from '@/types/table';
// import { useRouter, useSearch } from '@tanstack/react-router';
// import type { BaseProps } from '@/types/common';
// import type { JSX } from 'react/jsx-runtime';
// import { useMutationFn, useQueriesFnWithId } from '@/utils/common/queryUtils';
// import { CustomTable } from '@/components/table/customTable';
// import { CustomForm } from '@/components/form/customForm';
// import Loader from '@/utils/common/components/loader';
// import type { Field } from '@/types/form';
// import { subscription, SubscriptionQuery } from '@/integrations/Services/subscription';
// import dayjs from 'dayjs';


// interface status extends BaseProps {}

// export const Subcriptionpo = (props: status): JSX.Element => {
//   const { hasCreateAccess, hasUpdateAccess, session } = props;
//   const router = useRouter();
//   const { siteId: searchSiteId, siteName: searchSiteName } = useSearch({
//     from: '/user/subscriptionpo',
//   });

//   const userId = Number(sessionStorage.getItem('userId'));

//   const headCells: Array<HeadCell> = [
//     { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
//     { id: 'poNumber', label: 'PO Number', defaultView: true, view: true, filterable: true },
//     { id: 'plan', label: 'Plan', defaultView: true, view: true, filterable: true },
//     { id: 'fromDate', label: 'From Date', defaultView: true, view: true, filterable: true },
//     { id: 'toDate', label: 'To Date', defaultView: true, view: true, filterable: true },
//     { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
//     { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
//   ];

//   const defaultValues = {
//     siteName: '',
//     siteId: null as number | null,
//     plan: '',
//     poNumber: '',
//     fromDate: '',
//     toDate: '',
//     status: 'Active',
//     emailId: '',
//   };

//   const [formFields, setFormFields] = useState<any>(defaultValues);
//   const [isOpen, setIsOpen] = useState(false);
//   const [edit, setEdit] = useState<boolean>(false);
//   const [apicall, setisApicall] = useState<boolean>(false);
//   const [tableValue, setTableValue] = useState<Array<Row>>([]);
//   const [selectedSiteId, setSelectedSiteId] = useState<number | null>(
//     searchSiteId || null
//   );
//   const [selectedSiteName, setSelectedSiteName] = useState<string>(
//     searchSiteName || ''
//   );

//   // Fetch subscriptions when siteId is available
//   const StateCallQuery = selectedSiteId
//     ? [
//         {
//           queryKey: SubscriptionQuery.GET_SUBSCRIPTION_LIST,
//           api: subscription.FetchAllSubscriptions,
//         setState: (response: any) => {
//   // ✅ Ensure array always
//   const list = Array.isArray(response) ? response : [response];
// const getFormattedDate = (value: any) => {
//   if (!value) return '-';

//   const num = Number(value); // handles string epoch
//   const date = dayjs(num);

//   return date.isValid()
//     ? date.format('YYYY-MM-DD HH:mm')
//     : '-';
// };

//  const modified = list.map((item: any) => ({
//   siteName: item.siteName || '-',
//   poNumber: item.poNumber || '',
//   plan: item.subscriptionPlan || '',

//   fromDate: getFormattedDate(item.poFromDate ?? item.PoFromDate),
//   toDate: getFormattedDate(item.poToDate ?? item.PoToDate),

//   status: item.status === 1 ? 'Active' : 'Inactive',
//   subscriptionId: item.subDetailsId || item.subscriptionId,
// }));



//   setTableValue(modified);
// },

//           id: selectedSiteId,
//         },
//       ]
//     : [];

//   const { isLoading, isError } = useQueriesFnWithId(StateCallQuery);

//   // Set initial form values when siteId is provided from navigation
//   useEffect(() => {
//     if (searchSiteId && searchSiteName) {
//       setSelectedSiteId(searchSiteId);
//       setSelectedSiteName(searchSiteName);
//       setFormFields((prev: any) => ({
//         ...prev,
//         siteName: searchSiteName,
//         siteId: searchSiteId,
//       }));
//     }
//   }, [searchSiteId, searchSiteName]);

//   const postMutation = useMutationFn(
//     subscription.SaveSubscription,
//     SubscriptionQuery.GET_SUBSCRIPTION_LIST
//   );

//   const putMutation = useMutationFn(
//     subscription.UpdateSubscription,
//     SubscriptionQuery.GET_SUBSCRIPTION_LIST
//   );

//   // Calculate toDate based on plan and fromDate
//   const calculateToDate = (fromDate: string, plan: string): string => {
//     if (!fromDate || !plan) return '';

//     const from = new Date(fromDate);
//     if (isNaN(from.getTime())) return '';

//     const to = new Date(from);
//     const years =
//       plan === '1 Year' ? 1 : plan === '2 Years' ? 2 : plan === '5 Years' ? 5 : 0;
//     to.setFullYear(to.getFullYear() + years);

//     return to.toISOString().split('T')[0];
//   };

  
// function onSubmit(data: any): void {
  
//   if (!selectedSiteId) {
//     toast.error('Site ID is required');
//     return;
//   }

//   setisApicall(true);

//  const payload = {
//   siteId: selectedSiteId,
//   poNumber: data.poNumber,

//   poFromDate: toEpoch(data.fromDate), // ✅ number
//   poToDate: toEpoch(data.toDate),     // ✅ number

//   subscriptionPlan: data.plan, // 🔥 SEND AS STRING: "Monthly"
//   status: data.status === 'Active' ? 1 : 0,
//   createdBy: userId,

//   ...(data.emailId ? { emailId: data.emailId } : {}),
// };


//   console.log('SAVE SUBSCRIPTION PAYLOAD 👉', payload);

//   postMutation.mutate(
//     { Subscription: payload },
//     {
//       onSuccess: () => {
//         toast.success('Subscription PO added successfully!');
//         setIsOpen(false);
//         setFormFields({
//           ...defaultValues,
//           siteName: selectedSiteName,
//           siteId: selectedSiteId,
//         });
//         setisApicall(false);
//       },
//       onError: (error: any) => {
//         console.error('SAVE ERROR 👉', error);
//         setisApicall(false);
//         toast.error('Validation failed');
//       },
//     }
//   );
// }

//  function onUpdate(data: any): void {
//   if (!data.subscriptionId) {
//     toast.error('Subscription ID is required for update');
//     return;
//   }

//   setisApicall(true);

//   const payload = {
//     poNumber: data.poNumber,
//    poFromDate: toEpoch(data.fromDate), // ✅ number
//   poToDate: toEpoch(data.toDate),     // ✅ number

//     subscriptionPlan:
//       data.plan === '1 Year'
//         ? '1'
//         : data.plan === '2 Years'
//         ? '2'
//         : data.plan === '5 Years'
//         ? '5'
//         : undefined,
//     status: data.status === 'Active' ? 1 : 0,
//     lastUpdatedBy: userId, // ✅ number
//     emailId:
//       data.emailId && data.emailId.trim() !== ''
//         ? data.emailId
//         : undefined,
//   };

//   console.log('UPDATE SUBSCRIPTION PAYLOAD 👉', payload);

//   putMutation.mutate(
//     { subscriptionId: data.subscriptionId, Subscription: payload },
//     {
//       onSuccess: () => {
//         toast.success('Subscription PO updated successfully!');
//         setIsOpen(false);
//         setFormFields({
//           ...defaultValues,
//           siteName: selectedSiteName,
//           siteId: selectedSiteId,
//         });
//         setisApicall(false);
//       },
//       onError: (error: any) => {
//         console.error('UPDATE ERROR 👉', error);
//         setisApicall(false);
//         toast.error('Validation failed');
//       },
//     }
//   );
// }

//   const fields: Array<Field> = [
//     {
//       name: 'siteName',
//       label: 'Site Name',
//       type: 'text',
//       placeholder: 'Enter Site Name',
//       required: true,
//       disabled: !!selectedSiteId, // Disable if siteId is provided from navigation
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//     {
//       name: 'plan',
//       label: 'Plan',
//       type: 'select',
//       required: true,
//       placeholder: 'Select Plan',
//       onChange: (name: string, value: any, form: any) => {
//         const fromDate = form.values.fromDate;
//         if (fromDate && value) {
//           const calculatedToDate = calculateToDate(fromDate, value);
//           form.setFieldValue('toDate', calculatedToDate);
//           setFormFields((prev: any) => ({
//             ...prev,
//             [name]: value,
//             toDate: calculatedToDate,
//           }));
//         } else {
//           setFormFields((prev: any) => ({
//             ...prev,
//             [name]: value,
//           }));
//         }
//       },
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//     {
//       name: 'poNumber',
//       label: 'PO Number',
//       type: 'text',
//       placeholder: 'Enter PO Number',
//       required: true,
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//     {
//       name: 'fromDate',
//       label: 'From Date',
//       type: 'date',
//       required: true,
//       onChange: (name: string, value: any, form: any) => {
//         const plan = form.values.plan;
//         if (value && plan) {
//           const calculatedToDate = calculateToDate(value, plan);
//           form.setFieldValue('toDate', calculatedToDate);
//           setFormFields((prev: any) => ({
//             ...prev,
//             [name]: value,
//             toDate: calculatedToDate,
//           }));
//         } else {
//           setFormFields((prev: any) => ({
//             ...prev,
//             [name]: value,
//           }));
//         }
//       },
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//     {
//       name: 'toDate',
//       label: 'To Date',
//       type: 'date',
//       required: true,
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//     {
//       name: 'status',
//       label: 'Status',
//       type: 'select',
//       required: true,
//       styles: {
//         wrapper: 'flex flex-col gap-1',
//         label: 'text-sm font-medium text-gray-500',
//         input:
//           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//       },
//     },
//      {
//     name: 'document',
//     label: 'Upload Document',
//     type: 'file',
//     required: false,
//     placeholder: 'Upload PDF / Image',
//     styles: {
//       wrapper: 'flex flex-col gap-1',
//       label: 'text-sm font-medium text-gray-500',
//       input:
//         'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
//     },
//   },
// ];

//   const options = {
//     status: ['Active', 'Inactive'],
//     plan: ['1 Year', '2 Years', '5 Years'],
//   };

//   const formStyles = {
//     label: 'text-sm font-bold dark:text-white text-black mb-1',
//     container:
//       'flex items-center justify-center min-h-screen p-4 overflow-auto',
//     form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
//     submitButton:
//       'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
//     cancelButton:
//       'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
//   };

// const toEpoch = (date: any) => {
//   if (!date) return undefined;
//   return dayjs(date).startOf('day').valueOf(); // ✅ number
// };



//   const handleOpen = () => {
//     setFormFields({
//       ...defaultValues,
//       siteName: selectedSiteName,
//       siteId: selectedSiteId,
//     });
//     setEdit(false);
//     setIsOpen(true);
//   };

//   const handleClose = () => {
//     setIsOpen(false);
//     setEdit(false);
//     setFormFields({
//       ...defaultValues,
//       siteName: selectedSiteName,
//       siteId: selectedSiteId,
//     });
//   };

//   function handleOptionClick(option: string, row: any) {
//     if (option === 'Edit') {
//       const filteredValues: any = {
//         siteName: row.siteName || selectedSiteName,
//         siteId: selectedSiteId,
//         plan: row.plan || '',
//         poNumber: row.poNumber || '',
//         fromDate: row.fromDate || '',
//         toDate: row.toDate || '',
//         status: row.status || 'Active',
//         emailId: row.emailId || '',
//         subscriptionId: row.subscriptionId,
//       };

//       setFormFields(filteredValues);
//       setIsOpen(true);
//       setEdit(true);
//     }
//   }

//   const allFunctions = {
//     addFn: handleOpen,
//     optionHandler: (option: any, row: any) => handleOptionClick(option, row),
//   };

//   // Show message if no siteId is provided
//   if (!selectedSiteId) {
//     return (
//       <div className="m-2.5">
//         <div className="flex justify-center items-center h-[80vh]">
//           <div className="text-center">
//             <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
//               Please select a site from Site Configuration to view subscriptions
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="m-2.5">
//       {isLoading ? (
//         <div className="flex justify-center items-center h-[80vh]">
//           <Loader />
//         </div>
//       ) : isError ? (
//         <div className="flex justify-center items-center h-[80vh]">
//           <p className="text-red-500">Failed to load Subscription PO data!</p>
//         </div>
//       ) : (
//         <CustomTable
//           headcells={headCells}
//           rows={tableValue}
//           isdropdown={false}
//           pageName="Subscription PO"
//           tablabel="Status"
//           functions={allFunctions}
//           access={{
//             hasCreateAccess: hasCreateAccess,
//             hasUpdateAccess: hasUpdateAccess,
//           }}
//           tabsData={[]}
//           hide={{
//             add: !hasCreateAccess,
//             filter: false,
//             hidden: false,
//             download: false,
//             uploadDownload: true,
//             downloadTemplate: true,
//             Delete: true,
//           }}
//         />
//       )}

//       {isOpen && (
//         <div className="fixed inset-0 flex items-center justify-center z-50">
//           <Modal
//             open={isOpen}
//             onClose={handleClose}
//             aria-labelledby="modal-modal-title"
//             aria-describedby="modal-modal-description"
//           >
//             <CustomForm
//               initialValues={formFields}
//               submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
//               onClose={handleClose}
//               fields={fields}
//               options={options}
//               isapicall={apicall}
//               styles={formStyles}
//               label={
//                 edit ? 'Update Subscription PO' : 'Create New Subscription PO'
//               }
//               buttonLabel={
//                 edit
//                   ? apicall
//                     ? 'Updating...'
//                     : 'Update'
//                   : apicall
//                     ? 'Submitting...'
//                     : 'Submit'
//               }
//             />
//           </Modal>
//         </div>
//       )}
//     </div>
//   );
// };


