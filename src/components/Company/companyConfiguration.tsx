import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
import type { companyUpdateDTO, companyDTO } from '@/modal/companyDTO'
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
  FetchAllcompanys,
  UpdateCompanyById ,
} from '@/integrations/Services/companyService'
import { CompanyQuery } from '@/integrations/Services/companyService'
import { SiteQuery, siteServices } from '@/integrations/Services/siteService'

interface customer extends BaseProps {}
const User = sessionStorage.getItem('userId')
const companyId = sessionStorage.getItem('companyId')

export const CustomerConfiguration = (props: customer): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  interface Subscription {
    subscriptionId: number
    subscriptionName: string
  }
  interface country {
    countryId: number
    countryName?: string
  }
  interface State {
    stateId: number
    stateName?: string
    stateType?: string
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'customerName',
      label: 'Customer Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'emailId',
      label: 'Email Id',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'country',
      label: 'Country',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'state',
      label: 'State',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'address',
      label: 'Address',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'contactPerson',
      label: 'Contact Person',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'mobileNumber',
      label: 'Phone Number',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'createdDate',
      label: 'CreatedOn',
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

  const defaultValues = {
    state: '',
    address: '',
    country: '',
    contactPerson: '',
    companyName: '',
    logoName: '',
    emailId: '',
    companyWebsite: '',
    companyLogoPath: '',
    companyadditionalfield: '',
    mobileNumber: '',
    companyId: '',

    status: 'Active',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [countrytype, setCountrytype] = useState<Array<country>>([])
  const [Subscription, setAllSubscription] = useState<Array<Subscription>>([])

  const [CountryId, setCountryId] = useState<number>(0)

  const [tableValue, setTableValue] = useState<Array<Row>>([])
  console.log(tableValue)

  const { isLoading, isError } = useQueriesFn([

    {
      queryKey: SiteQuery.GET_ALL_COUNTRY,
      api: siteServices.FetchSiteContry,
      setState: setCountrytype,
    },
  ])
  const StateCallQuery = [
      {
      queryKey: CompanyQuery.GET_ALL_COMPANY,
      api: FetchAllcompanys,
      setState: (res: any) => {
        const data = Array.isArray(res) ? res : [res]
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
      id: companyId,
    },
    {
      queryKey: dropdownQuery.GET_COUNTRY_BASE_STATE,
      api: dropdownServices.FetchAllState,
      setState: setStateDropdown,
      id: CountryId,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdateCompanyById,
    CompanyQuery.GET_ALL_COMPANY,
  )


  function onUpdate(data: companyUpdateDTO): void {
    const { companyId,  ...rest } =  data as any
    const payload: companyUpdateDTO = {
      ...rest,
      lastUpdatedBy: String(User),
      companyLogoPath: '',
      companyadditionalfield: [],
      status: String(data.status) === 'Active' ? 1 : 0,
    }
      console.log('Data before validation:', payload)
    putMutation.mutate(
      { companyId: data.companyId?.toString() || '', company: payload },
      {
        onSuccess: () => {
          toast.success('Company updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Company: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }
  const fields: Array<Field> = [
    {
      name: 'companyName',
      label: 'Company Name',
      type: 'text',
      placeholder: 'Enter CompanyName',
         required:true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  
    {
      name: 'emailId',
      label: 'Email Id',
      type: 'text',
      placeholder: 'Enter EmailId',
         required:true,
    styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'companyWebsite',
      label: 'Company Website',
      type: 'text',
         required:true,
      placeholder: 'Enter CompanyWebsite',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'country',
      label: 'Country',
      type: 'select',
      placeholder: 'Enter Country',
         required:true,
      onChange: (name: string, value: any) => {
        const countryId = countrytype.find(
          (country) => country.countryName === value,
        )?.countryId
        console.log(countryId)

        if (!countryId) return
        setCountryId(countryId)
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'state',
      label: 'State',
      type: 'select',
      placeholder: 'Enter State',
         required:true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'address',
      label: 'Address',
      type: 'text',
      placeholder: 'Enter Address',
         required:true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'contactPerson',
      label: 'Contact Person',
      type: 'text',
      placeholder: 'Select ContactPerson',
         required:true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'mobileNumber',
      label: 'Mobile Number',
      type: 'text',
      placeholder: 'Select Mobilenumber',
       required:true,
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
      placeholder: ' Select Status',
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ]
  const options = {
    status: ['Active', 'In Active'],
    subscriptionName: Subscription.map((vendor) => vendor.subscriptionName),
    country: countrytype.map((country) => country.countryName),
    state: stateDropdown
      .filter((state) => state.stateType === 'state')
      .map((state) => state.stateName || ''),
  }

  const formStyles = {
    label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
    form: 'w-[60%] max-h-[100vh] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] ',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white dark:bg-[var(--primary)] dark:hover:bg-[var(--primary)] dark:text-[var(--primary-foreground)]',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]',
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
    console.log(row)

    if (option === 'Edit') {
      const defaultKeys = Object.keys(defaultValues)

      const datas = defaultKeys.reduce((acc: any, key) => {
        acc[key] = row[key] ?? defaultValues[key]
        return acc
      }, {})
      const countryId = countrytype.find(
        (country) => country.countryName === row.country,
      )?.countryId
      setCountryId(countryId || 0)
      setFormFields(datas)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Total Customer', value: 'total' },
    { label: 'Active Customer', value: 'active' },
    { label: 'Inactive Customer', value: 'inactive' },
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
          pageName="Company Configuartion"
          functions={allFunctions}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          tabsData={tabs}
          tablabel="Company"
          hide={{
            add: !hasCreateAccess,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
          }}
          labeldata={''} // ✅ Add this
          isdropdown={false} // ✅ Or false, depending on your use case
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
                 onUpdate(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
              label={edit ? 'Update Company Details' : 'Create New Company'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
