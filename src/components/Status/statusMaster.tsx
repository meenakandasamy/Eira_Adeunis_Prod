import { useEffect, useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  statusmasterDTO,
  statusmasterUpdateDTO,
} from '@/modal/statusMasterDTO'
import type { BaseProps } from '@/types/common'
import { useRouter } from '@tanstack/react-router'
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { useSearch } from '@tanstack/react-router'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  statusServices,
  AddNewstatus,
  statusQuery,
  UpdatestatusById,
} from '@/integrations/Services/statusmasterService'

interface derivedstatus {
  derivedStatusId: number
  derivedStatusName?: string
}

interface StatusOption {
  value: number
  label?: string
}
interface StatusMaster {
  statusMasterId: number
  statusMasterName?: string
}

export default function RouteComponent(): JSX.Element {
  const { statusMasterId } = useSearch({ from: '/user/statusMaster' })
  const statusMaster=Number(statusMasterId)
  const router = useRouter()
  const userId = Number(sessionStorage.getItem('userId'))
  const [master, setMasters] = useState<Array<StatusMaster>>([])
  const filteredMaster = master.filter(
    (v) => v.statusMasterId === Number(statusMasterId),
  )
  const defaultValues = {
    statusCode: '',
    derivedStatusName: '',
    statusMessage: '',
    description: '',
    status: 'Active',
    statusMapingId: 0,
    statusMasterId:filteredMaster[0]?.statusMasterId,
    derivedStatusId:0,
    statusId:0,
    statusMasterName: filteredMaster[0]?.statusMasterName,
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
    const [apicall, setisApicall] = useState<boolean>(false)
  const [status, setStatus] = useState<Array<StatusOption>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [Tableloading, setTableloading] = useState<boolean>(true)
  const [tableValue, setTableValue] = useState<Array<Row>>([])

  const [derivedstatus, setDriviedstatus] = useState<Array<derivedstatus>>([])

  useQueriesFn([
    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: statusServices.FetchAllDerivied,
      setState: setDriviedstatus,
    },
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: statusQuery.GET_ALL_STATUS,
      api: statusServices.FetchAllstatuss,
      setState: (data: Array<Row>) => {
        setTableloading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setTableloading(false)
      },
      id: statusMasterId,
    },
    {
      queryKey: statusQuery.GET_ALL_STATUS_MASTER,
      api: statusServices.FetchAllMasters,
      setState: setMasters,
      id: sessionStorage.getItem('companyId'),
    },
  
  ]
  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdatestatusById,
    statusQuery.GET_ALL_STATUS,
  )
  const postMutation = useMutationFn(AddNewstatus, statusQuery.GET_ALL_STATUS)

  function onSubmit(data: statusmasterDTO): void {
        setisApicall(true)
    const payload: statusmasterDTO = {
      derivedStatus: Number(data?.derivedStatusId),
      status: Number(1),
      description:(data.description),
      statusCode: Number(data?.statusCode),
      statusMasterId: Number(formFields.statusMasterId),
      createdBy: String(userId),
      statusMessage: "yes",
    }
console.log(payload);

    postMutation.mutate(
      { Statusmaster: payload },
      {
        onSuccess: () => {
          toast.success('Status  Configuration Of Master added successfully!')
          handleClose()
                      setisApicall(false)
        },
        onError: (error: any) => {
                      setisApicall(false)
          toast.error(`Failed to add Status Master: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: statusmasterUpdateDTO): void {
        setisApicall(true)
    const payload: statusmasterUpdateDTO = {

            statusCode: Number(data?.statusCode),
      statusMasterId: Number(data?.statusMasterId),
      derivedStatus: Number(data.derivedStatusId),
      status: Number(data.statusId),
      lastUpdatedBy: String(userId),
      description:(data.description),
       statusMessage: "yes",
    }
    console.log(payload);
    
    putMutation.mutate(
      {
        StatusmasterId: data.statusMapingId?.toString() || '',
        Statusmaster: payload,
      },
      {
        onSuccess: () => {
          toast.success('Status  Configuration Of Master updated successfully!')
          handleClose()
                      setisApicall(false)
        },
        onError: (error: any) => {
                      setisApicall(false)
          toast.error(`Failed to update status: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const fields = [
    {
      name: 'statusMasterName',
      label: 'Status Master Name',
      type: 'select',
      placeholder: 'Status Name',
      disabled: true,
      required: true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'statusCode',
      label: 'Status Code',
      type: 'text',
      placeholder: 'Status Name',
      required: true,
       styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'derivedStatusName',
      label: 'Derived Status',
      type: 'select',
            // disabled:!edit,
      placeholder: 'Derived Status',
        onChange: (name: string, value: any,form:any) => {
    const derived = derivedstatus.find(
      (v) => v.derivedStatusName === value,
    )?.derivedStatusId
               form.setFieldValue('derivedStatusId',derived)
       
      },
    
      required: true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    // {
    //   name: 'statusMessage',
    //   label: 'Status Message',
    //   type: 'text',
    //   placeholder: 'Status Message',
    //   required: true,
    //   styles: {
    //     wrapper: 'flex flex-col gap-1',
    //     label: 'text-sm font-medium text-gray-500',
    //     input:
    //       'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
    //   },
    // },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      placeholder: 'Status Message',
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
        onChange: (name: string, value: any,form:any) => {
        const statusId = status.find((c) => c.label === value)?.value
               form.setFieldValue('statusId',statusId)
        setFormFields((prev: any) => ({
          ...prev,
          statusId: statusId,
          [name]: value,
        }))
      },
      disabled:!edit,
      placeholder: 'Select Status',
            disabled:!edit,
      required: true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const options = {
    status: status.map((item) => item.label || ''),
    statusMasterName: master.map((item) => item.statusMasterName || ''),
   derivedStatusName: derivedstatus
  .map((item) => item.derivedStatusName || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),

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

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

  function handleOptionClick(option: string, row: Row) {
    if (option === 'Edit') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })
           const statusId = status.find(
        (c) => c.label === row.status,
      )?.value
      setFormFields({...filteredValues,statusId:statusId})
      setEdit(true)
      setIsOpen(true)
    }
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'statusMasterName',
      label: 'Status Master Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'statusCode',
      label: 'Status Code',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'derivedStatusName',
      label: 'Derived Status',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
  id: 'description',
  label: 'Description',
  defaultView: true,
  view: true,
  filterable: true,
},
    {
      id: 'lastUpdatedDate',
      label: 'LastUpdatedDate',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'status',
      label: 'Status',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'action',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: string, row: Row) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Total', value: 'total' },
    { label: 'Active', value: 'active' },
    { label: 'Inactive', value: 'inactive' },
  ]

 return (
  <div className="m-2.5">
    {isLoading || Tableloading ? ( // Show loader when loading or table empty
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load status!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        tabsData={tabs}
        pageName={`Status Configuration of Master ${filteredMaster[0]?.statusMasterName}`}
        functions={allFunctions}
        access={{ hasCreateAccess: true, hasUpdateAccess: true }}
        hide={{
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
                ? `Update Status Configuration Details of Master ${filteredMaster[0]?.statusMasterName}`
                : `Create New Status Configuration of Master ${filteredMaster[0]?.statusMasterName}`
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
