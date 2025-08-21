import { useState } from 'react';
import Modal from '@mui/material/Modal';
import { toast } from 'sonner';
import type { HeadCell, Row,Tab } from '@/types/table';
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
const User=sessionStorage.getItem("userId")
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
fileType:"",
ftpFolder:"",
status:"",
alarm_Dir:"",
bin_Dir:"",
cert_Dir:"",
cmd_Dir:"",
data_Dir:"",
  site_Configurationid:"",
  modeOfTransfer:"",
  siteId:"",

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
  const postMutation = useMutationFn(
    AddNewFtp,
  FtpQuery.GET_ALL_FTP,
  );




function onUpdate(data: FtpUpdateDTO): void {
  console.log(data);

  const {
    ftpuserName,
    ftphosturl,
    filepassword,
    siteName,
    ftpFolder,
    ...filter
  } = data;

  const status = String(data?.status) === "Active" ? 1 : 0;

  // ✅ Validate ftpFolder
  if (!ftpFolder || typeof ftpFolder !== 'string' || !ftpFolder.trim()) {
    toast.error("Invalid FTP folder path");
    return;
  }

  // ✅ Format ftpFolder
  let folderName = ftpFolder;
  let beforeStr = folderName.replace(/\\/g, '\\\\');
  let fullPart = beforeStr.split('\\');
  let firstPart = fullPart[0].toLowerCase();

  if (firstPart === 'ice' || firstPart === 'enerparc') {
    fullPart[0] = './';
  }

  beforeStr = fullPart.join('\\');
  const returnableStr = beforeStr.replace(/\\\\/g, '\\');
  console.log(returnableStr, 'returnableStr');

  const payload: FtpUpdateDTO = {
    // ...filter,
    // config_Dir: `${data?.siteCode}/CONFIG`,
    // log_Dir: `${data.siteCode}/LOG`,
    // script_Dir: `${data.siteCode}/SCRIPT`,
    // def_Dir: `${data.siteCode}/DEF`,
    fileType: data.fileType,
    fileFrequency: data.fileFrequency,
    createdBy: User,
    siteId: data.siteId,
    siteCode: data.siteCode,
    modeOfTransfer:data.modeOfTransfer,
    // status: status,
 
    ftpFolder: returnableStr,
  };

  console.log(payload);

  postMutation.mutate(
    { Ftp: payload },
    {
      onSuccess: () => {
        toast.success('FTP Updated successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to add Product: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    }
  );

  // Uncomment if you use putMutation
  /*
  putMutation.mutate(
    { FtpId: data.FtpId?.toString() || '', Ftp: payload },
    {
      onSuccess: () => {
        toast.success('Ftp updated successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
      },
      onError: (error: any) => {
        toast.error(`Failed to update Product: ${error.message || error}`);
        setFormFields(defaultValues);
      },
    },
  );
  */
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
      name: 'modeOfTransfer',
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
    modeOfTransfer:mode.map((map)=>map.fileMode||""),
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
    if (option === 'Config') {
      console.log(row);
   const defaultKeys = Object.keys(defaultValues);

    const datas = defaultKeys.reduce((acc: any, key) => {
      acc[key] = row[key] ?? defaultValues[key];
      return acc;
    }, {});

  const selectedTimezone = fileType.find(v => v.timezoneName === datas.timezoneName);
  const data ={
    ...datas,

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
  const tabs:Array<Tab>=[
     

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
          pageName="FTP Configuartion"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: true,
          }}
             labeldata={""} 
          isdropdown={false}
         
          tabsData={tabs}
          hide={{
           add:true,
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
                edit ? onUpdate(data) :""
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