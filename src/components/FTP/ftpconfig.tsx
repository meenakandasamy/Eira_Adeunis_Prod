import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row } from '@/types/table';
import type {   FtpUpdateDTO,
  FtpDTO, } from '@/modal/FtpDTO';

import type { BaseProps } from '@/types/common';
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime';
import { useMutationFn, useQueriesFn ,useQueriesFnWithId} from '@/utils/common/queryUtils';
import { CustomTable } from '@/components/table/customTable';
 import { CustomForm } from '@/components/form/customForm';
import Loader from '@/utils/common/components/loader';
import { dropdownServices, dropdownQuery } from '@/integrations/Services/dropdownService';
import {
FetchAllFtp,
  FetchAllMode,
FetchAllType,
UpdateFtpById,
AddNewFtp
} from '@/integrations/Services/FTPService';
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import {
 FtpQuery,
  Ftpervices,
} from '@/integrations/Services/FTPService';

interface ftpProps extends BaseProps { }
export default function FtpConfiguration(props: ftpProps): JSX.Element {

   interface fileType {
    fileTypeId: number;
fileType?: string;
  }
  
   interface Mode {
    fileModeId: number;
fileMode?: string;
  }
  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name ', defaultView: true, view: true, filterable: true },
    { id: 'siteCode', label: 'Site Code', defaultView: true, view: true, filterable: true },
    {
      id: 'installationCapacity',
      label: 'Installation Capacity',
      defaultView: true,
      view: true, filterable: true
    },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ];

  const defaultValues = {
ftpuserName:"eira_hs_qa"  ,
ftphosturl:"ftpuserName",
filepassword:"hs@123",
siteName:"",
siteCode:"",
installationCapacity:"",
mode:"",
fileType:"",
ftpFolder:"",
status:"",
alarm_Dir:"",
config_Dir:"",
bin_Dir:"",
cert_Dir:"",
cmd_Dir:"",
data_Dir:"",


};


  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<Array<Mode>>([]);
    const [fileType, setfileType] = useState<Array<fileType>>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: FtpQuery.GET_ALL_FTP,
      api: FetchAllFtp,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
    },
       {
      queryKey: FtpQuery.GET_ALL_FTP_Mode,
      api: FetchAllMode,
      setState: setMode,
    },
        {
      queryKey: FtpQuery.  GET_ALL_FTP_TYPE,
      api: FetchAllType,
      setState: setfileType,
    },

  ]);
    const { hasCreateAccess, hasUpdateAccess, session } = props;

  const putMutation = useMutationFn(
    UpdateFtpById,
   FtpQuery.GET_ALL_FTP,
  );
  // const postMutation = useMutationFn(
  //   AddNewSite,
  // FtpQuery.GET_ALL_FTP,
  // );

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

  // postMutation.mutate(
  //   { Site: payload },
  //   {
  //     onSuccess: () => {
  //       toast.success('Product added successfully!');
  //       setIsOpen(false);
  //       setFormFields(defaultValues);
  //     },
  //     onError: (error: any) => {
  //       toast.error(`Failed to add Product: ${error.message || error}`);
  //       setFormFields(defaultValues);
  //     },
  //   }
  // );
}


  function onUpdate(data: FtpUpdateDTO): void {
    console.log(data);

    
  const payload: FtpUpdateDTO = {
    alarm_Dir: "",
      config_Dir: `${data?.siteCode}/CONFIG`,
      bin_Dir: "",
      cert_Dir: "",
      cmd_Dir: "",
      data_Dir: "",
      log_Dir: `${data.siteCode}/LOG`,
      script_Dir: `${data.siteCode}/SCRIPT`,
      def_Dir: `${data.siteCode}/DEF`,

      fileType: data.fileType,
      fileFrequency: data.fileFrequency,
      lastUpdatedBy: 5,
      siteId: data.siteId,
      siteCode:data.siteCode,

      ftpFolder: data.ftpFolder,
  };
    console.log('Data before validation:', payload);
    console.log(data.siteId);
    putMutation.mutate(
      { siteId: data.siteId?.toString() || '', site: payload },
      {
        onSuccess: () => {
          toast.success('Ftp updated successfully!');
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
      name: 'siteCode',
      label: 'Site Code',
      type: 'text',
      placeholder: 'site code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
        {
      name: 'fileFrequency',
      label: 'File Frequency',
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
      name: 'mode',
      label: 'Mode',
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
      name: 'fileType',
      label: 'File Type',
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
      name: 'ftpuserName',
      label: 'FTP User Name',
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
      name: 'filepassword',
      label: 'FTP Password',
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
      name: 'ftphosturl',
      label: 'FTP Host Url',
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
      name: 'ftpFolder',
      label: 'FTP Folder Name',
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
    mode:mode.map((map)=>map.fileMode||""),
    fileType:fileType.map((type)=>type.fileType||"")

 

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

  const data ={
    ...row,
    ftpuserName:"eira_hs_qa"  ,
ftphosturl:"http://3.109.2.47",
filepassword:"hs@123"
  }

      setFormFields(data);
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
          pageName="FTP Configuartion"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: true,
          }}
             labeldata={""} 
          isdropdown={false}
         
          tablabel=""
          hide={{
           
            filter: false,
            hidden: false,
            download: false,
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
              label={edit ? 'Update FTP Config' : 'Create FTP Config'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  );
}