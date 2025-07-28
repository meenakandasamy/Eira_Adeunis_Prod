import { useState  } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row,Tab } from '@/types/table';
import type {   SiteUpdateDTO,
  SiteDTO, } from '@/modal/siteDTO';
import { useRouter } from '@tanstack/react-router'
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { dropdownServices, dropdownQuery } from '@/integrations/Services/dropdownService';
import {
FetchAllSites,
AddNewSite,
UpdateSiteById
} from '@/integrations/Services/siteService';
import { commonQuery, commonServices } from '@/integrations/Services/commonService';
import {
 SiteQuery,
  siteServices
} from '@/integrations/Services/siteService';
export default function SiteConfiguration(): JSX.Element {
    const router = useRouter()
     

   interface Time {
    timezoneId: number;
timezoneName?: string;
  }
  interface State {
  stateId: number;
  stateName?: string;
}
   interface country {
    countryId: number;
countryName?: string;
  }
   interface units {
    unitsId: number;
units?: string;
  }
     interface status {
    label?: number;
value?: string;
  }
   interface customer {
    customerId?: number;
customerName?: string;
  }
  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name ', defaultView: true, view: true, filterable: true },
 
    {
      id: 'installationCapacity',
      label: 'Installation Capacity',
      defaultView: true,
      view: true, filterable: true
    },
    { id: 'latitude', label: 'Latitude', defaultView: true, view: true, filterable: true },
    { id: 'longitude', label: 'Longitude', defaultView: true, view: true, filterable: true },
    { id: 'timezoneName', label: 'Time Zone', defaultView: true, view: true, filterable: true },
    { id: 'address', label: 'Address', defaultView: true, view: true, filterable: true },
    { id: 'postalCode', label: 'Postal Code', defaultView: true, view: true, filterable: true },
    { id: 'country', label: 'Country', defaultView: true, view: true, filterable: true },
    { id: 'state', label: 'State', defaultView: true, view: true, filterable: true },
    { id: 'city', label: 'City', defaultView: true, view: true, filterable: true },
    { id: 'multipleController', label: 'Multiple Controller', defaultView: true, view: true, filterable: true },
    { id: 'combinedSites', label: 'Combined Sites', defaultView: true, view: true, filterable: true },
    { id: 'combinedDataLogger', label: 'Combined DataLogger', defaultView: true, view: true, filterable: true },
    { id: 'siteReference', label: 'Site Reference', defaultView: true, view: true, filterable: true },
    { id: 'siteCode', label: 'Site Code', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'createdDate', label: 'Created On', defaultView: true, view: true, filterable: true },
    { id: 'lastUpdatedDate', label: 'Updated On', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];
    const User=sessionStorage.getItem("userId")
    const CutomerId=sessionStorage.getItem("customerId")
  const defaultValues: { [key: string]: any } = {
    siteName: '',
    customerName: '',
    address: '',
    city: '',
    combinedDataLogger: '',
    energyGenBasedOn: '',
    latitude: '',
    longitude: '',
    multipleController: '',
    installationCapacity:'',
    state:"",
    siteName: '',
    timezoneName: '',
    country: '',
    postalCode: '',
    siteId:'',
    units:"",
    subsEmailId:"",
    alertsEmailId:"",
    mobileNumber:"",
    isAlertEmailActive:false,
    isSubscriptionEmailActive:false,
    isMobileAlertActive:false,
    status: 'Active',
    siteReference: '',
    siteCode: '',
    combinedSites: '',
    alertsEmailId: '',
    subsEmailId: '',
    mobileNumber: '',
    createdDate: '',
    lastUpdatedDate: '',
  };

  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [edit, setEdit] = useState<boolean>(false);
  const [timezone, setTimezone] = useState<Array<Time>>([]);
  const [sectortype, setSectortype] = useState<Array<SectorType>>([]);
  const [countrytype, setCountrytype] = useState<Array<country>>([]);
  const [sitetype, setSitetype] = useState<Array<SiteType>>([]);
    const [stateDropdown,setStateDropdown]=useState<State[]>([]);
    const [CountryId,setCountryId]=useState<number>(0);
    const [unitdata, setUnits] = useState<Array<units>>([]);
       const [status, setStatus] = useState<Array<status>>([]);
       const [customer,setCustomer]= useState<Array<customer>>([]);

  const [tableValue, setTableValue] = useState<Array<Row>>([]);
console.log(formFields);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: SiteQuery.GET_ALL_SITE,
      api: FetchAllSites,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
      createdDate: item.createdDate ? new Date(item.createdDate).toLocaleString() : '',
      lastUpdatedDate: item.lastUpdatedDate ? new Date(item.lastUpdatedDate).toLocaleString() : '',
    }));
    setTableValue(modified);
  },
    },
    {
      queryKey: SiteQuery.GET_ALL_SITE_TYPE,
      api: siteServices.FetchAllSiteType,
      setState: setSitetype,
    },
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
      {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: commonServices. FetchAllCustomerr,
      setState: setCustomer,
      
    },
    {
      queryKey: SiteQuery.GET_ALL_TIME_ZONE,
      api: siteServices.FetchAllTimeZone,
      setState: setTimezone,
    },
      {
      queryKey: SiteQuery.GET_ALL_SECTOR_TYPE,
      api: siteServices.FetchAllSectorType,
      setState: setSectortype,
    },
       {
      queryKey: SiteQuery.GET_ALL_COUNTRY,
      api: siteServices.FetchSiteContry,
      setState: setCountrytype,
    },
       {
      queryKey: SiteQuery.GET_ALL_CAPACITY_UNITS,
      api: siteServices.FetchAllUnits,
      setState: setUnits,
    },

  ]);
    const StateCallQuery = [
      {
        queryKey: dropdownQuery.GET_COUNTRY_BASE_STATE,
        api: dropdownServices.FetchAllState,
        setState: setStateDropdown,
        id: CountryId,
      },
    ];
    useQueriesFnWithId(StateCallQuery);

  const putMutation = useMutationFn(
    UpdateSiteById,
   SiteQuery.GET_ALL_SITE,
  );
  const postMutation = useMutationFn(
    AddNewSite,
  SiteQuery.GET_ALL_SITE,
  );

function onSubmit(data: SiteDTO): void {
  console.log('Form Data:', data);

  const selectedSector = sectortype.find(v => v.sectorName === data.sectorType);
  const selectedTimezone = timezone.find(v => v.timezoneName === data.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === data.siteType);

  const energyGenBasedOnValue = String(data.energyGenBasedOn) === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue = String(data.combinedDataLogger) === "yes"?true:false;
  const multipleControllerValue = String(data.multipleController) === "yes"?true:false;
  const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
    

  const {
  
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
    siteId,
    ...filteredData
  } = data;

  const payload: SiteDTO = {
    ...filteredData,
    installationCapacity: String(data.installationCapacity),
    latitude: String(data.latitude),
    longitude: String(data.longitude),
    postalCode: String(data.postalCode),
    energyGenBasedOn: energyGenBasedOnValue,
    multipleController: multipleControllerValue,
    siteLocationUrl: "https://www.google.com/maps",
    timezoneId: Number(selectedTimezone?.timezoneId),
    energyCounter: "0",
     status: Number(statusdata?.value),
    customerId:Number(CutomerId),
    createdBy: String(User),
    sectorTypeId: selectedSector?.sectorTypeId || 1,
    siteReference: "IN-ANUT-45",
    combinedDataLogger: combinedDataLoggerValue,
    sitedetailadditionalfield: [],
    siteTypeId: selectedSite?.siteTypeId || 1,
  };

  console.log('Payload for submission:', payload);

  postMutation.mutate(
    { Site: payload },
    {
      onSuccess: () => {
        toast.success('Site added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        console.log('Full error object:', error);
        // Try to extract Zod issues if available
        let errorMsg = `Failed to add Site: ${error.message || error}`;
        if (error.issues && Array.isArray(error.issues)) {
          // Show the first issue for brevity, or all if you want
          const details = error.issues.map((issue: any) => `${issue.path.join('.')}: ${issue.message}`).join(' | ');
          errorMsg += `\nValidation issues: ${details}`;
          // Also log all issues for developer
          console.error('Validation issues:', error.issues);
        } else {
          // Log the full error for developer
          console.error('Site add error:', error);
        }
        toast.error(errorMsg);
        setFormFields(defaultValues);
      },
    }
  );
}


  function onUpdate(data: SiteUpdateDTO): void {
  const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
    
  const selectedSector = sectortype.find(v => v.sectorName === data.sectorType);
  const selectedTimezone = timezone.find(v => v.timezoneName === data.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === data.siteType);

  const energyGenBasedOnValue = String(data.energyGenBasedOn) === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue = String(data.combinedDataLogger) === "yes"?true:false;
  const multipleControllerValue = String(data.multipleController) === "yes"?true:false;


  const {
  
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
    ...filteredData
  } = data;

  const payload: SiteUpdateDTO = {
    ...filteredData,
    installationCapacity: String(data.installationCapacity),
    latitude: String(data.latitude),
    longitude: String(data.longitude),
    postalCode: String(data.postalCode),
    energyGenBasedOn: energyGenBasedOnValue,
    multipleController: multipleControllerValue,
    siteLocationUrl: "https://www.google.com/maps",
    timezoneId: selectedTimezone?.timezoneId ,
    energyCounter: "0",
   status: Number(statusdata?.value),
    customerId: Number(CutomerId),
    createdBy: String(User),
    lastUpdatedBy: String(User),
    sectorTypeId: selectedSector?.sectorTypeId,
    siteReference: "IN-ANUT-45",
    combinedDataLogger: combinedDataLoggerValue,
    sitedetailadditionalfield: [],
    siteTypeId: selectedSite?.siteTypeId ,
  };

    console.log('Data before validation:', payload);
    console.log(data.siteId);
    putMutation.mutate(
      { siteId: data.siteId?.toString() || '', site: payload },
      {
        onSuccess: () => {
          toast.success('Site updated successfully!');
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
      name: 'siteName',
      label: 'Site Name',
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
      placeholder: 'Site Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'alertsEmailId',
      label: 'Alert EmailId',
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
      name: 'isAlertEmailActive',
      label: 'Alert EmailId',
      type: 'toggle',
      placeholder: 'isAlertEmailActive',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
         {
      name: 'subsEmailId',
      label: 'Subscription EmailId',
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
      name: 'isSubscriptionEmailActive',
      label: 'Subscription EmailId',
      type: 'toggle',
      placeholder: 'isAlertEmailActive',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

             {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'text',
      placeholder: 'mobileNumber',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'isMobileAlertActive',
      label: 'Mobile Number',
      type: 'toggle',
      placeholder: 'isMobileAlertActive',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
   
    
       {
      name: 'installationCapacity',
      label: 'InstallationCapacity',
      type: 'number',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
       {
      name: 'units',
      label: 'Units',
      type: 'select',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  
    {
      name: 'latitude',
      label: 'Latitude',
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
      name: 'longitude',
      label: 'Longitude',
      type: 'number',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'timezoneName',
      label: 'Time Zone',
      type: 'select',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
        {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
         {
      name: 'postalCode',
      label: 'Postal Code',
      type: 'text',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    
         {
      name: 'country',
      label: 'Country',
      type: 'select',
      placeholder: 'Unit Price',
         onChange: (name: string, value: any) => {
        const countryId = countrytype.find(
          (country) => country.countryName === value,
        )?.countryId;
        console.log(countryId);
        
        if (!countryId) return;
        setCountryId(countryId);
        setFormFields((prev:any) => ({ ...prev, [name]: value }));},
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
          {
      name: 'state',
      label: 'State',
      type: 'select',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
             {
      name: 'city',
      label: 'City',
      type: 'text',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
              {
      name: 'multipleController',
      label: 'Multi DataLogger',
      type: 'select',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    
          {
      name: 'combinedDataLogger',
      label: 'Combined Sites',
      type: 'select',
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
        {
      name: 'combinedSites',
      label: 'Combined Sensor',
      type: 'Select',
      placeholder: 'Unit Price',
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
    energyGenBasedOn: [
      'Inverter',
      'Energy Meter',
    ],
    customerName:customer.map((v)=>v.customerName),
     status: status.map((state) => state.label ),
    state: stateDropdown.map((state) => state.stateName),
    combinedDataLogger:['yes','No'],
     multipleController:['yes','No'],
     combinedSites:['yes','No'],
units: unitdata.map((unit) => unit.units),
       sectorType: sectortype.map((vendor) => vendor.sectorName),
       siteType: sitetype.map((type) => type.siteType),
       timezoneName: timezone.map((tz) => tz.timezoneName),
       country: countrytype.map((country) => country.countryName),
       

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

    const defaultKeys = Object.keys(defaultValues);

    const datas = defaultKeys.reduce((acc: any, key) => {
      acc[key] = row[key] ?? defaultValues[key];
      return acc;
    }, {});
        const selectedSector = sectortype.find(v => v.sectorName === row?.sectorName);
  const selectedTimezone = timezone.find(v => v.timezoneName === row?.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === row?.siteType);
     const countryIdd = countrytype.find(
          (country) => country.countryName === datas.country,
        )?.countryId;
console.log(countryIdd);

        if (!countryIdd) return;
        setCountryId(countryIdd);
    const value = {
      ...datas,
       sectorType: selectedSector?.sectorName || '',
    timezoneName: selectedTimezone?.timezoneName || '',
    siteType: selectedSite?.siteType || '',
      energyGenBasedOn: row.energyGenBasedOn === "1" ? "Inveter" : "Energy Meter",
      combinedDataLogger: row.combinedDataLogger === true ? 'yes' : 'no',
      multipleController: row.multipleController === true ? 'yes' : 'no',
    };
    console.log(value);

    setFormFields(value);
    setIsOpen(true);
    setEdit(true);
  }
}

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  };

  const handleSiteNameClick = (row: Row) => {
    console.log(row.siteId,row?.siteName);
    
  router.navigate({
    to: '/user/siteoverview',
    search: {
      siteName: row.siteName,
      siteId: row.siteId // Pass only what's needed
    },
  });
};
   const tabs:Array<Tab>=[
     
    { label: 'Total Site', value: 'total' },
    { label: 'Active Site', value: 'active' },
    { label: 'Inactive Site', value: 'inactive' },
 
  
    ]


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
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          
           tabsData={tabs}
            labeldata={""} 
          isdropdown={false}
          tablabel="Site"
          hide={{
            add: false,
            filter: false,
            hidden: false,
            download: false,
          }}
          details={[]}
          tabsData={[]}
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
              label={edit ? 'Update Site Details' : 'Create New Site'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  );
}
