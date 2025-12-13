import { useEffect, useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { FtpUpdateDTO, FtpDTO } from '@/modal/FtpDTO'

import type { BaseProps } from '@/types/common'
// import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  dropdownServices,
  dropdownQuery,
} from '@/integrations/Services/dropdownService'
import {
  FetchAllFtp,
  FetchAllMode,
  FetchAllType,
  UpdateFtpById,
  AddNewFtp,
} from '@/integrations/Services/FTPService'
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import { FtpQuery, FtpServices } from '@/integrations/Services/FTPService'
import { Typography } from '@mui/material'

interface ftpProps extends BaseProps {}
export default function FtpConfiguration(props: ftpProps): JSX.Element {
  const User = sessionStorage.getItem('userId')
  interface fileType {
    fileTypeId: number
    fileType?: string
  }

  interface Mode {
    fileModeId: number
    fileMode?: string
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'siteName',
      label: 'Site Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'siteCode',
      label: 'Site Code',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'installationCapacity',
      label: 'Installation Capacity',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'fileFrequency',
      label: 'File Frequency (in minutes)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'modeOfTransfer',
      label: 'Mode',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'fileType',
      label: 'File Type',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ftpuserName',
      label: 'FTP User Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'filepassword',
      label: 'FTP Password',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ftphosturl',
      label: 'FTP Host Url',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ftpFolder',
      label: 'FTP Folder Name',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'ftpbutton',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const defaultValues = {
    ftpuserName: 'eira_hs_qa',
    ftphosturl: 'http://3.109.2.47',
    filepassword: 'hs@123',
    fileFrequency: '',
    siteName: '',
    siteCode: '',
    installationCapacity: '',
    fileType: '',
    ftpFolder: '',
    status: '',
    alarm_Dir: '',
    bin_Dir: '',
    cert_Dir: '',
    cmd_Dir: '',
    data_Dir: '',
    site_Configurationid: '',
    modeOfTransfer: 'FTP',
    siteId: '',
    isDirectoryCreated: '',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  console.log(formFields?.ftpFolder);
  
  const [isOpen, setIsOpen] = useState(false)
  const [mode, setMode] = useState<Array<Mode>>([])
  const [fileType, setfileType] = useState<Array<fileType>>([])
  const [edit, setEdit] = useState<boolean>(false)
    const [apicall, setisApicall] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [siteTable, setSiteTable] = useState<Array<Row>>([])
const [siteIds, setSiteIds] = useState<string>("")
    const [Tableloading, setTableloading]= useState<boolean>(true)
  const ftpMode = mode.filter((item) => item.fileMode === 'FTP')
console.log(apicall);

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: FtpQuery.GET_ALL_FTP,
      api: FetchAllFtp,
      setState: (data: Array<Row>) => {
        setTableloading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
          ftpuserName: 'eira_hs_qa',
          filepassword: 'hs@123',
          ftphosturl: 'http://3.109.2.47',
          modeOfTransfer: 'FTP',
        }))
        const filter = modified.map((item:any) => item.siteId).join(',')
        console.log(filter);
        
        setSiteIds(filter)

        setTableValue(modified)
      },
    },

    {
      queryKey: FtpQuery.GET_ALL_FTP_Mode,
      api: FetchAllMode,
      setState: setMode,
    },
    {
      queryKey: FtpQuery.GET_ALL_FTP_TYPE,
      api: FetchAllType,
      setState: setfileType,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: FtpQuery.GET_ALL_FTP,
      api: FtpServices.FetchFtpsite,
      setState: setSiteTable,
      id: siteIds,
    },
  ]
  useQueriesFnWithId(StateCallQuery)
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const putMutation = useMutationFn(UpdateFtpById, FtpQuery.GET_ALL_FTP,FtpQuery.GET_ALL_FTP_ALL_SITE)
  const postMutation = useMutationFn(AddNewFtp, FtpQuery.GET_ALL_FTP)
  function onSubmit(data: FtpDTO): void {
    setisApicall(true)
    const folder = `Webdyn\\${formFields.ftpFolder}`
    const payload: FtpDTO = {
      fileType: data.fileType,
      fileFrequency: Number(data.fileFrequency),
      createdBy: Number(User),
      siteId: data.siteId,
      siteCode: data.siteCode,
      modeOfTransfer: data.modeOfTransfer,

      ftpFolder: folder,
    }
    postMutation.mutate(
      { Ftp: payload },
      {
        onSuccess: () => {
          toast.success('FTP Created successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
          setisApicall(false)
        },
       onError: (error: any) => {
  const message = error?.response?.data;

  if (message?.includes("folder already exists")) {
    toast.error("Ftp Folder Name already exists");
      setisApicall(false)
  }else{
  toast.error(`Failed to Update FTP: ${message || error}`);
  setisApicall(false)}
},

      },
    )
  }

  function onUpdate(data: FtpUpdateDTO): void {
        setisApicall(true)
    const folder = `Webdyn\\${formFields.ftpFolder}`
    const payload: FtpUpdateDTO = {
      fileType: data.fileType,
      fileFrequency: Number(data.fileFrequency),
      lastUpdatedBy: Number(User),
      siteId: data.siteId,
      siteCode: data.siteCode,
      modeOfDataTransfer: data.modeOfTransfer,
      ftpFolder: folder,
      alarm_Dir: '',
      bin_Dir: '',
      cert_Dir: '',
      cmd_Dir: '',
      data_Dir: '',
      def_Dir: '',
      script_Dir: `${data.siteCode}/SCRIPT`,
      log_Dir: `${data.siteCode}/LOG`,
      config_Dir: `${data.siteCode}/CONFIG`,
      def_Directory: `${data.siteCode}/DEF`,
      site_Configurationid: formFields.site_Configurationid,
    }
    putMutation.mutate(
      { Ftp: payload, Id: formFields.site_Configurationid },
      {
        onSuccess: () => {
          toast.success('FTP Updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
                      setisApicall(false)
        },
        onError: (error: any) => {
                      setisApicall(false)
          toast.error(`Failed to Update FTP: ${error.message || error}`)
          // setFormFields(defaultValues)
        },
      },
    )
  }
  const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'text',
      placeholder: 'Site Name',
      required: true,
      disabled: edit,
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
      required: true,
      disabled: edit,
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
      label: 'File Frequency (in minutes)',
      type: 'text',
      required: true,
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
      placeholder: 'Mode',
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      required: true,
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
      placeholder: 'File Type',
      required: true,
      hidden: formFields?.modeOfTransfer === 'FTP' ? false : true,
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
      placeholder: 'FTP User Name',
      required: true,
      disabled: edit,
      hidden: formFields?.modeOfTransfer === 'FTP' ? false : true,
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
      hidden: formFields?.modeOfTransfer === 'FTP' ? false : true,
      placeholder: 'Password',
      required: true,
      disabled: edit,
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
      required: true,
      disabled: edit,
      hidden: formFields?.modeOfTransfer === 'FTP' ? false : true,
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
      required: true,
      disabled: formFields.isDirectoryCreated == 0 ? false : true,
      hidden: formFields?.modeOfTransfer === 'FTP' ? false : true,
      onChange: (name: string, value: string) => {
        setFormFields((prev: any) => ({
          ...prev,
          [name]: value,
        }))
      },
      styles: {
             wrapper: 'flex flex-col gap-1',
             label: 'text-sm font-medium text-gray-500',
             input:
               'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
           },
    },
  ]
  const options = {
    energyGenBasedOn: ['Inverter', 'Energy Meter'],
    status: ['Active', 'InActive'],
    modeOfTransfer: ftpMode.map((map) => map.fileMode || ''),
    fileType: fileType.map((type) => type.fileType || ''),
  }

  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  }

  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }
  const handleClose = (row:any) => {
    console.log(row,"rowdata");
    
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

  function handleOptionClick(option: any, row: any) {
    const filteredValues: any = {}
    Object.keys(defaultValues).forEach((key) => {
      filteredValues[key] = row[key] ?? defaultValues[key]
    })
    setSiteIds(row.siteId)
    // const UpdatesiteTable=row.map((site:any)=>{
    //   const  match=siteTable.find((sitee)=>sitee.siteId===site?.siteId)

    //   return{
    //     ...site,
    //      fileFrequency: match?.fileFrequency || "",
    //     fileType:match?.fileType || "",
    //     site_Configurationid: match?.site_Configurationid || "",
    //   }

    // })
    setFormFields(filteredValues)
    setIsOpen(true)
    setEdit(true)
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = []
useEffect(() => {
  if (!Array.isArray(tableValue) || !Array.isArray(siteTable)) return;
  if (siteTable.length === 0 || tableValue.length === 0) return;

  const updated = tableValue.map((site) => {
    const match = siteTable.find((s) => s.siteId === site.siteId);

    return {
      ...site,
      fileFrequency: match?.fileFrequency || site.fileFrequency,
      fileType: match?.fileType || site.fileType,
      site_Configurationid: match?.site_Configurationid || site.site_Configurationid,
    };
  });

  const isSame = JSON.stringify(updated) === JSON.stringify(tableValue);
  if (!isSame) {
    setTableValue(updated);
  }

  setTableloading(false);
}, [siteTable]);


 return (
  <div className="m-2.5">
    {isLoading || Tableloading? ( // 👈 Show loader until FTP data is ready
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load FTP data!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="FTP Configuration"
        functions={allFunctions}
        tabsData={tabs}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: true,
        }}
        labeldata=""
        isdropdown={false}
        hide={{
          add: true,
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
          <div>
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                formFields.isDirectoryCreated == 0
                  ? onSubmit(data)
                  : onUpdate(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
                             isapicall={apicall}
              folderPath={formFields?.ftpFolder}
              styles={formStyles}
              label={

 'Update FTP Configuration Details'

              }
               buttonLabel={
apicall ? 'Updating...' : 'Update'
   
}
            />
          </div>
        </Modal>
      </div>
    )}
  </div>
)

}
