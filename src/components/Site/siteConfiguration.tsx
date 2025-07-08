import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type {   SiteUpdateDTO,
  SiteDTO, } from '@/modal/siteDTO';

import type { BaseProps } from '@/types/common';
// import type { Field } from '@/types/form';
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
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 SiteQuery,
  siteServices
} from '@/integrations/Services/siteService';

interface userProps extendsp BaseProps { }
export default function siteConfiguration(props: userProps): JSX.Element {
  interface SiteType {
    siteTypeId: number; 
siteType?: string;
  }
    interface SectorType {
    sectorTypeId: number;
sectorName?: string;
  }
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
  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name ', defaultView: true, view: true, filterable: true },
    { id: 'siteType', label: 'Site Type', defaultView: true, view: true, filterable: true },
    { id: 'sectorName', label: 'Sector Type', defaultView: true, view: true, filterable: true },
    {
      id: 'installationCapacity',
      label: 'Installation Capacity',
      defaultView: true,
      view: true, filterable: true
    },
    { id: 'latitude', label: 'Latitude', defaultView: true, view: true, filterable: true },
    { id: 'longitude', label: 'Longitude', defaultView: true, view: true, filterable: true },
     { id: 'city', label: 'City', defaultView: true, view: true, filterable: true },
      //{ id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
    address: '',
    city: '',
    combinedDataLogger: '',
    energyGenBasedOn: '',
    latitude: '',
    longitude: '',
    multipleController: '',
    sectorType:"",
    state:"",
    siteName: '',
    siteType: '',
    timezoneName: '',
    country: '',
    postalCode: '',
    status: 'Active',
    createdBy: 2,
  };

   const { hasCreateAccess, hasUpdateAccess,  } = props;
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productToDeleteId, setProductToDeleteId] = useState<string | null>(
    null,
  );
  const [tableValue, setTableValue] = useState<Array<Row>>([]);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: SiteQuery.GET_ALL_SITE,
      api: FetchAllSites,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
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

  const selectedSector = sectortype.find(v => v.sectorName === data?.sectorType);
  const selectedTimezone = timezone.find(v => v.timezoneName === data?.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === data?.siteType);

  const energyGenBasedOnValue = data.energyGenBasedOn === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue = data.combinedDataLogger === "yes";
  const multipleControllerValue = data.multipleController === "yes";

  const {
    siteType,
    timezoneName,
    sectorType,
    energyGenBasedOn,
    combinedDataLogger,
    multipleController,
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
    timezoneId: selectedTimezone?.timezoneId || 0,
    energyCounter: "0",
    status: data.status === "Active" ? 1 : 0,
    customerId: 2,
    createdBy: "5",
    sectorTypeId: selectedSector?.sectorTypeId || 0,
    siteReference: "IN-ANUT-45",
    combinedDataLogger: combinedDataLoggerValue,
    sitedetailadditionalfield: [],
    siteTypeId: selectedSite?.siteTypeId || 0,
  };

  console.log('Payload for submission:', payload);

  postMutation.mutate(
    { Site: payload },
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


  function onUpdate(data: SiteUpdateDTO): void {
    console.log(data);
    
  const selectedSector = sectortype.find(v => v.sectorName === data?.sectorType);
  const selectedTimezone = timezone.find(v => v.timezoneName === data?.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === data?.siteType);

  const energyGenBasedOnValue = data.energyGenBasedOn === "Inverter" ? 1 : 2;
  const combinedDataLoggerValue = data.combinedDataLogger === "yes";
  const multipleControllerValue = data.multipleController === "yes";

  const payload: SiteDTO = {
    address: data.address,
    city: data.city,
    country: data.country,
    installationCapacity: String(data.installationCapacity), // Ensure string
    units: "Wp",
    latitude: String(data.latitude),
    longitude: String(data.longitude),
    postalCode: String(data.postalCode),
    energyGenBasedOn: energyGenBasedOnValue,
    multipleController: multipleControllerValue,
    siteLocationUrl: "https://www.google.com/maps",
    siteName: data.siteName,
    state: data.state,
    timezoneId: selectedTimezone?.timezoneId || 0,
    energyCounter: "0", // Schema expects string
    status: data.status === "Active" ? 1 : 0,
    customerId: 2,
    lastUpdatedBy: "5",
    sectorTypeId: selectedSector?.sectorTypeId || 0,
    siteReference: "IN-ANUT-45",
    combinedDataLogger: combinedDataLoggerValue,
    sitedetailadditionalfield: [],
    siteTypeId: selectedSite?.siteTypeId || 0,
  };
    console.log('Data before validation:', payload);
    console.log(data.siteId);
    putMutation.mutate(
      { siteId: data.siteId?.toString() || '', site: payload },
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
      name: 'sectorType',
      label: 'Site Type',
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
      name: 'siteType',
      label: 'Site Type',
      type: 'select',
      placeholder: 'site Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    
       {
      name: 'installationCapacity',
      label: 'InstallationCapacity',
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
      name: 'energyGenBasedOn',
      label: 'Energy Gen Based',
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
        setFormFields((prev) => ({ ...prev, [name]: value }));},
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
      label: 'Multi Controller',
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
      label: 'Combined DataLogger',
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
     status: [
      'Active',
      'InActive',
    ],
    state: stateDropdown.map((state) => state.stateName || ''),
    combinedDataLogger:['yes','No'],
     multipleController:['yes','No'],
units: unitdata.map((unit) => unit.units || ''),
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
    setProductToDeleteId(null); 
    setShowDeleteConfirm(false); 
  };


  function handleOptionClick(option: string, row: any) {
    if (option === 'Delete') {
      setProductToDeleteId(row.productId?.toString() || null);
      setFormFields(row);
      setShowDeleteConfirm(true);
    } else if (option === 'Edit') {
      console.log(row);
      
      const selectedSector = sectortype.find(v => v.sectorName === row?.sectorName);
  const selectedTimezone = timezone.find(v => v.timezoneName === row?.timezoneName);
  const selectedSite = sitetype.find(v => v.siteType === row?.siteType);
  const energyGenBasedOnValue = row.energyGenBasedOn === "1" ? "Inveter" : "Energy Meter";
  const combinedDataLoggerValue = row.combinedDataLogger === "";
  const multipleControllerValue = row.multipleController === "yes";
  const datas={
    ...row,
    sectorType: selectedSector?.sectorName || '',
    timezoneName: selectedTimezone?.timezoneName || '',
    siteType: selectedSite?.siteType || '',
    energyGenBasedOn: energyGenBasedOnValue,
    combinedDataLogger: combinedDataLoggerValue ? 'yes' : 'no',
    multipleControllerValue: multipleControllerValue ? 'yes' : 'no',
  }

      setFormFields(datas);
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
         <h2 className="text-xl font-semibold text-gray-800 mb-4">Site Configuration</h2>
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
