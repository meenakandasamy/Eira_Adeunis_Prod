import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row ,Tab} from '@/types/table'
import type { statusmasterDTO, statusmasterUpdateDTO } from '@/modal/statusMasterDTO'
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

const defaultValues = {

  statusCode:"",
  derivedStatusName: '',
  statusMessage: '',
  description:'',
  status: 'Active',
  statusMapingId:"",
 
}

export default function RouteComponent(): JSX.Element {
  const { statusMasterId } = useSearch({ from: '/user/statusMaster' })
  const router = useRouter()
  const isOEM = Number(sessionStorage.getItem('userTypeId')) === 1
  const customerId = Number(sessionStorage.getItem('customerId'))
  const userId = Number(sessionStorage.getItem('userId'))

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<Array<StatusOption>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [derivedstatus, setDriviedstatus] = useState<Array<derivedstatus>>([])
  const handleSiteNameClick = (row: Row) => {
    console.log(row.siteId, row?.siteName)

    router.navigate({
      to: '/user/siteoverview',
      search: {
        siteName: row.siteName,
        siteId: row.siteId, // Pass only what's needed
      },
    })
  }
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
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
      id: statusMasterId,
    },
  ]
 const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdatestatusById,
    statusQuery.GET_ALL_STATUS,
  )
  const postMutation = useMutationFn(AddNewstatus, statusQuery.GET_ALL_STATUS)

  function onSubmit(data: statusmasterDTO): void {
       const derived = derivedstatus.find(
      (v) => v.derivedStatusName === data.derivedStatusName,
    )
    const statusData = status.find((v) => v.label === String(data.status))
    const { derivedStatusName, statusMapingId,...rest } = data

    const payload: statusmasterDTO = {
      ...rest,
     derivedStatus:  Number(derived?.derivedStatusId),
      status: Number(statusData?.value),
      statusCode:Number(data?.statusCode),
      statusMasterId:Number(statusMasterId),
      createdBy: String(userId),
    }

    postMutation.mutate(
      { Statusmaster: payload },
      {
        onSuccess: () => {
          toast.success('Status Master added successfully!')
          handleClose()
        },
        onError: (error: any) => {
          toast.error(`Failed to add Status Master: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: statusmasterUpdateDTO): void {
    const derived = derivedstatus.find(
      (v) => v.derivedStatusName === data.derivedStatusName,
    )
    const statusData = status.find((v) => v.label === String(data.status))
    const { derivedStatusName, ...rest } = data

    const payload: statusmasterUpdateDTO = {
      ...rest,
           statusMasterId:Number(statusMasterId),
      derivedStatus:  Number(derived?.derivedStatusId),
      status: Number(statusData?.value),
      lastUpdatedBy: String(userId),
    }

    putMutation.mutate(
      { StatusmasterId: data.statusMapingId?.toString() || '', Statusmaster: payload },
      {
        onSuccess: () => {
          toast.success('Status updated successfully!')
          handleClose()
        },
        onError: (error: any) => {
          toast.error(`Failed to update status: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const fields = [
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
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
      {
      name: 'derivedStatusName',
      label: 'Derived Status',
      type: 'select',
      placeholder: 'Derived Status',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'statusMessage',
      label: 'Status Message',
      type: 'text',
      placeholder: 'Status Message',
       required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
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
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Select Status',
       required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ]

  const options = {
    status: status.map((item) => item.label || ''),
    derivedStatusName: derivedstatus.map((item) => item.derivedStatusName || ''),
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
  };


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
      setFormFields(filteredValues)
      setEdit(true)
      setIsOpen(true)
    }
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'statusMasterName',
      label: 'Status Name',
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
      id: 'statusMessage',
      label: 'Status Message',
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
  const tabs:Array<Tab>=[
       
      { label: 'Total StatusMaster', value: 'total' },
      { label: 'Active StatusMaster', value: 'active' },
      { label: 'Inactive StatusMaster', value: 'inactive' },
   
    
      ]

  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load status!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
        tabsData={tabs}
          pageName="Status Master Configuration"
        
          functions={allFunctions}
          access={{ hasCreateAccess: true, hasUpdateAccess: true }}
          hide={{ filter: false, hidden: false, download: false,uploadDownload:true,Delete:true, }}
          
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
              label={
                edit
                  ? 'Update Status Master Configuration'
                  : 'Create New Status Master Configuration'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}