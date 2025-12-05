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
import { se } from 'date-fns/locale'
interface Standardparameter extends BaseProps {}

  export const Standardparameter = (props: Standardparameter): JSX.Element => {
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
      label: 'Unit of Measurement',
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
    { label: 'Total Parameter', value: 'total' },
    { label: 'Active Parameter', value: 'active' },
    { label: 'Inactive Parameter', value: 'inactive' },
  ]

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Tableloading, setTableloading] = useState<boolean>(true)
  const [status, setStatus] = useState<Array<status>>([])
    const [apicall, setisApicall] = useState<boolean>(false)
  const [Customer, setCustomer] = useState<customer[]>([])

  const User = sessionStorage.getItem('userId')
  const companyId = sessionStorage.getItem('companyId')
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: standardparameterQuery.GET_ALL_STANDARDPARAMETER,
      api: FetchAllstandardparameters,
      setState: (data: Array<Row>) => {
        setTableloading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setTableloading(false)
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
        setisApicall(true)
    const statusdata = status.find((v) => v.label === String(data.status))
    const customerr =session.userTypeName==="OEM"? Customer.find((v) => v.customerName === data.customerName)?.customerId:session.customerId

    const payload: standardparameterDTO = {
      ...data,
      status:1,
      customerId:Number(customerr),
      createdBy: Number(User),
    }
    console.log(payload);
    
    postMutation.mutate(
      { standard: [payload] },
      {
        onSuccess: () => {
          toast.success('Platform Parameter  added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
                      setisApicall(false)
        },
        onError: (error: any) => {
                      setisApicall(false)
          toast.error(`Failed to add Platform Parameter : ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: standardparameterUpdateDTO): void {
        setisApicall(true)
    console.log(data)

    const statusdata = status.find((v) => v.label === String(data.status))
    const customerr = Customer.find((v) => v.customerName === data.customerName)?.customerId||session.customerId
    console.log(customerr, statusdata)

    const payload: standardparameterUpdateDTO = {
      ...data,
      status: statusdata?.value ,
      customerId:Number(customerr),
      lastUpdatedBy: Number(User),
    }

    console.log('Data before validation:', payload)
    console.log(data?.stdId)
    putMutation.mutate(
      { standardId: data?.stdId, standard: payload },
      {
        onSuccess: () => {
          toast.success('Platform Parameter  updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues) // Reset form fields
                      setisApicall(false)

        },
        onError: (error: any) => {
                      setisApicall(false)
          toast.error(
            `Failed to update Platform Parameter : ${error.message || error}`,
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
  },
  {
    name: 'stdUom',
    label: 'Unit of Measurement',
    type: 'text',
    placeholder: 'V',
  required: true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
  },

    ...(session.userTypeName === "OEM"
    ? [
        {
          name: 'customerName',
          label: 'Customer Name',
          type: 'select',
          placeholder: 'Customer Name',
          required: true,
          // disabled: edit,
          // onChange: (name: string, value: any) => {
          //   const customerId = customer.find(
          //     (country) => country.customerName === value,
          //   )?.customerId;
          //   if (!customerId) return;

          //   setCustomerId(customerId);
          //   setFormFields((prev: any) => ({
          //     ...prev,
          //     combinedSites: '',pdef
          //     [name]: value,
          //   }));
          // },
        styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
        },
      ]
    : []),
        

  {
    name: 'status',
    label: 'Status',
    type: 'select',
    placeholder: 'Active',
          disabled:!edit,
    required: true,
       styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
  },
];

  const options = {
    status: status.map((state) => state.label || ''),
customerName: Customer.map((state) => state.customerName || '').sort((a, b) =>
    a.localeCompare(b)
  ),  }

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
    {isLoading ||Tableloading ? ( // Show loader when data fetching or temporarily empty
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load products!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        tabsData={tabs}
        pageName="Platform Parameter"
        tablabel="Site"
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        hide={{
          add: !hasCreateAccess,
          filter: false,
          hidden: false,
          download: false,
          uploadDownload: true,
          downloadTemplate: true,
          Delete: true,
        }}
        onClick={handleSiteNameClick}
        clickableColumn="siteName"
      />
    )}

    {isOpen && (
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Modal open={isOpen} onClose={handleClose}>
          <CustomForm
            initialValues={formFields}
            submitFunction={(data) =>
              edit ? onUpdate(data) : onSubmit(data)
            }
            onClose={handleClose}
            fields={fields}
            styles={formStyles}
                           isapicall={apicall}

            label={
              edit
                ? 'Update Platform Parameter Details'
                : 'Create New Platform Parameter'
            }
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}            options={options}
          />
        </Modal>
      </div>
    )}
  </div>
);

}
