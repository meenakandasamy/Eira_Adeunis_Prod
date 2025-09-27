import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  standardparameterDTO,
  standardparameterUpdateDTO,
} from '@/modal/standardparameterDTO'
import { useRouter } from '@tanstack/react-router'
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
  commonServices,
  commonQuery,
} from '@/integrations/Services/commonService'
import {
  FetchAllstandardparameters,
  AddNewstandardparameter,
  UpdatestandardparameterById,
} from '@/integrations/Services/standardParameterService'
import {
  standardparameterServices,
  standardparameterQuery,
} from '@/integrations/Services/standardParameterService'
interface Subscription extends BaseProps {}

  export const Subscription = (props: Subscription): JSX.Element => {
      const { hasCreateAccess, hasUpdateAccess, session } = props;
  const router = useRouter()
  const headCells: Array<HeadCell> = [
    {
      id: 'stdParameterName',
      label: 'Parameter Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'stdUom',
      label: 'UOM',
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
  interface customer {
    customerId: number
    customerName?: string
  }
  interface status {
    value: number
    label?: string
  }

  const defaultValues = {
    stdParameterName: '',
    stdUom: '',
    status: 'Active',
    customerName: '',
    description: '',
    // stdId:""
  }
  const tabs: Array<Tab> = [
  
  ]

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [status, setStatus] = useState<Array<status>>([])
  const [Customer, setCustomer] = useState<customer[]>([])

  const User = sessionStorage.getItem('userId')
  const companyId = sessionStorage.getItem('companyId')
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: standardparameterQuery.GET_ALL_STANDARDPARAMETER,
      api: FetchAllstandardparameters,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
    },
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: commonServices.FetchAllCustomerr,
      setState: setCustomer,
      id: companyId,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdatestandardparameterById,
    standardparameterQuery.GET_ALL_STANDARDPARAMETER,
  )
  const postMutation = useMutationFn(
    AddNewstandardparameter,
    standardparameterQuery.GET_ALL_STANDARDPARAMETER,
  )

  function onSubmit(data: standardparameterDTO): void {
    console.log(data)

    const statusdata = status.find((v) => v.label === String(data.status))
    const customerr = Customer.find((v) => v.customerName === data.customerName)
    console.log(customerr, statusdata)

    const payload: standardparameterDTO = {
      ...data,
      status: statusdata?.value,
      customerId: session.userTypeName==='OEM'?customerr?.customerId:session.customerId ,
      createdBy: Number(User),
    }

    console.log('Payload for submission:', payload)

    postMutation.mutate(
      { standard: [payload] },
      {
        onSuccess: () => {
          toast.success('Standard Parmeter added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add Site: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: standardparameterUpdateDTO): void {
    console.log(data)

    const statusdata = status.find((v) => v.label === String(data.status))
    const customerr = Customer.find((v) => v.customerName === data.customerName)
    console.log(customerr, statusdata)

    const payload: standardparameterUpdateDTO = {
      ...data,
      status: statusdata?.value ,
      customerId: session.userTypeName==='OEM'?customerr?.customerId:session.customerId ,
      lastUpdatedBy: Number(User),
    }

    console.log('Data before validation:', payload)
    console.log(data?.stdId)
    putMutation.mutate(
      { standardId: data?.stdId, standard: payload },
      {
        onSuccess: () => {
          toast.success('Standard Parameter updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(
            `Failed to update standard Parameter: ${error.message || error}`,
          )
          setFormFields(defaultValues)
        },
      },
    )
  }
const fields: Array<Field> = [
  {
    name: 'stdParameterName',
    label: 'Parameter Name',
    type: 'text',
    placeholder: 'ActivePower',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
  {
    name: 'stdUom',
    label: 'UOM',
    type: 'text',
    placeholder: 'V',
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
    placeholder: 'Description',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
  ...(session.userTypeName === 'OEM'
    ? [
        {
          name: 'customerName',
          label: 'Customer Name',
          type: 'select',
          placeholder: 'Choose Customer',
           required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
        },
      ]
    : []),
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    placeholder: 'Active',
    required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
];


const Tablefields: Array<Field> = [
  {
    name: 'companyName',
    label: 'Company Name',
    type: 'select',
    placeholder: 'CompanyName',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
  {
    name: 'customerName',
    label: 'Customer Name',
    type: 'select',
    placeholder: 'CompanyName',
   required: true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-[100px] h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
  {
    name: 'basedon',
    label: 'Based On',
    type: 'select',
    placeholder: 'CompanyName',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
    {
    name: 'fromDate',
    label: 'From Date',
    type: 'date',
    placeholder: 'CompanyName',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
      {
    name: 'toDate',
    label: 'To Date',
    type: 'date',
    placeholder: 'CompanyName',
   required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },

];

  const options = {
    status: status.map((state) => state.label || ''),
    basedon:["Dates","FromDate","ToDate"],
    customerName: Customer.map((state) => state.customerName || ''),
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

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit') {
      const defaultKeys = Object.keys(defaultValues)

      const datas = defaultKeys.reduce((acc: any, key) => {
        acc[key] = row[key] ?? defaultValues[key]
        return acc
      }, {})
      const datavalue = {
        ...datas,

        stdId: row?.stdId,
      }
      console.log(datavalue)

      setFormFields(datavalue)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }

  const handleSiteNameClick = (row: Row) => {
    console.log(row.siteId, row?.siteName)

    router.navigate({
      to: '/user/siteoverview',
      search: {
        siteName: row.siteName,
        siteId: row.siteId,
      },
    })
  }
  console.log(tableValue)
  console.log(headCells)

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
          pageName="Subscription Master"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          // buttonLabel="save"
             fields={Tablefields}
          tabsData={tabs}
          labeldata={''}
            options={options}
          isdropdown={false}
          tablabel="Site"
          hide={{
            add: true,
            filter: true,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
          }}
          onClick={handleSiteNameClick}
          clickableColumn="siteName"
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
                edit ? 'Update Subscription Master' : 'Create Subscription Master'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
