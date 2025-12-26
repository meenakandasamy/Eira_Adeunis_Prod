import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import type { JSX } from 'react/jsx-runtime'
import { userServices, UserQuery } from '@/integrations/Services/userService'
import { siteServices, SiteQuery } from '@/integrations/Services/siteService'
import {
  dropdownServices,
  dropdownQuery,
} from '@/integrations/Services/dropdownService'
import type { UserDTO, UserUpdateDTO } from '@/modal/userDTO'
import { fetchUserTypes } from '@/integrations/Services/auth'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import type { Field } from '@/types/form'
interface UserProps extends BaseProps {}

interface Country {
  countryId: number
  countryName?: string
}
interface Country {
  countryId: number
  countryName?: string
}
interface Role {
  roleName: number
  roleId?: string
}

interface State {
  stateId: number
  stateName?: string
  stateType?: string
}

interface userType {
  userTypeId: number
  userTypeName?: string
}

interface Customer {
  customerId: number
  customerName?: string
}
interface status {
  value: number
  label?: string
}
interface User extends BaseProps {}
export const UserConfiguration = (props: User): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const User = sessionStorage.getItem('userId')
  const companyId = sessionStorage.getItem('companyId')

  const headCells: HeadCell[] = [
    {
      id: 'lastName',
      label: 'Last Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'firstName',
      label: 'First Name',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'emailId',
      label: 'Email ID',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'mobileNo',
      label: 'Mobile No',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'city',
      label: 'City',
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
      id: 'country',
      label: 'Country',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'designation',
      label: 'Designation',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'customerName',
      label: 'Customer',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'userTypeName',
      label: 'User Type',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'roleName',
      label: 'Role',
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
    firstName: '',
    lastName: '',
    emailId: '',
    mobileNo: '',
    city: '',
    state: '',
    country: '',
    designation: '',
    customerName: '',
    userTypeName: '',
    roleName: '',
    status: 'Active',
    siteName: '',
    roleId: 0,
    userTypeId: 0,
    customerId: 0,
    postalCode: '',
    userId: 0,
    statusId: 0,
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  console.log(formFields?.userTypeName)

  useEffect(() => {
    setFormFields((prev: any) => ({
      ...prev,
      userTypeId: session.userTypeId,
      customerId: session.customerId,
    }))
  }, [session.userTypeId, session.customerId])

  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [tableValue, setTableValue] = useState<Row[]>([])
  const [role, setRole] = useState<Role[]>([])
  const [maplist, setMaplist] = useState<any[]>([])
  const [sitelist, setSitelist] = useState<any[]>([])
  const [apicall, setisApicall] = useState<boolean>(false)
  const [countrytype, setCountrytype] = useState<Country[]>([])
  const [userTypes, setUserTypes] = useState<userType[]>([])
  const [customerList, setCustomerList] = useState<Customer[]>([])
  const [CountryId, setCountryId] = useState<number>(0)
  const [CustomerId, setCustomerId] = useState<number>(0)
  const [Status, setStatus] = useState<status[]>([])
  const [Istableloading, setIstableloading] = useState<boolean>(true)
  const state = [
    {
      queryKey: SiteQuery.GET_ALL_COUNTRY,
      api: siteServices.FetchSiteContry,
      setState: setCountrytype,
    },
    {
      queryKey: UserQuery.GET_ALL_USERTYPE,
      api: userServices.FetchAllUserType,
      setState: setUserTypes,
    },
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ]
  useQueriesFn(state)

  const { isLoading, isError } = useQueriesFnWithId([
    {
      queryKey: UserQuery.GET_USERS_BY_CUSTOMER_ID,
      api:
        session.userTypeName === 'OEM'
          ? userServices.FetchAllUsersByCompanyId
          : userServices.FetchAllUsers,
      setState: (data: Array<Row>) => {
        setIstableloading(true)
        const modified = data.map((item) => ({
          ...item,
          customerName: item.userTypeName === 'OEM' ? '-' : item.customerName,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setIstableloading(false)
      },
      id:
        session.userTypeName === 'OEM' ? session.companyId : session.customerId,
    },
    // {
    //   queryKey: UserQuery.GET_USERS_BY_CUSTOMER_ID,
    //   api:
    //     session.userTypeName === 'OEM'
    //       ? userServices.FetchAllUsersByCompanyId
    //       : userServices.FetchAllUsers,
    //   setState: (data: Array<Row>) => {
    //     const modified = data.map((item) => ({
    //       ...item,
    //       status: item.status === 1 ? 'Active' : 'Inactive',
    //     }))
    //     setTableValue(modified)
    //   },
    //   id:
    //     session.userTypeName === 'OEM' ? session.companyId : session.customerId,
    // },
    {
      queryKey: UserQuery.GET_ALL_USER_ROLE,
      api: userServices.FetchAllRole,
      setState: setRole,
      id: session.companyId,
    },
    {
      queryKey: UserQuery.GET_ALL_SITEMAP,
      api: userServices.FetchAllSitemap,
      setState: setMaplist,
      id: session.companyId,
    },
    {
      queryKey: dropdownQuery.GET_COUNTRY_BASE_STATE,
      api: dropdownServices.FetchAllState,
      setState: setStateDropdown,
      id: CountryId,
    },
    {
      queryKey: UserQuery.GET_ALL_SITE,
      api:
        formFields.userTypeName === 'OEM'
          ? userServices.FetchAllsiteList
          : userServices.FetchAllcustomersiteList,
      setState: setSitelist,
      id:
        formFields.userTypeName === 'OEM'
          ? session.companyId
          : formFields.userTypeName === 'End Customer'
            ? CustomerId
            : session.customerId,
    },

    {
      queryKey: commonQuery.GET_ALL_CUSTOMER,
      api: commonServices.FetchfindAllCustomer,
      setState: setCustomerList,
      id: companyId,
    },
  ])

  const postMutation = useMutationFn(
    userServices.AddNewUser,
    UserQuery.GET_USERS_BY_CUSTOMER_ID,
    UserQuery.GET_ALL_SITEMAP,
  )
  const putMutation = useMutationFn(
    userServices.UpdateUserById,
    UserQuery.GET_USERS_BY_CUSTOMER_ID,
      UserQuery.GET_ALL_SITEMAP,
  )

  const onSubmit = (data: UserDTO) => {
    setisApicall(true)
    const ids = data.siteName.map((v: any) => Number(v.split('--')[1]))
    const payload: UserDTO = {
      ...data,
      createdBy: Number(User),
      lastUpdatedBy: Number(User),
      companyId: Number(companyId),
      siteIds: ids,
      status: 1,
      customerId:
        session.userTypeName === 'End Customer'
          ? session.customerId
          : formFields?.userTypeName === 'End Customer'
            ? data.customerId
            : null,
      userTypeId:
        session.userTypeName === 'End Customer'
          ? session.userTypeId
          : data.userTypeId,
      useradditionalfield: [],
    }
    if (formFields?.userTypeName === 'OEM') {
      delete payload.customerId
    }
    postMutation.mutate(
      { user: payload },
      {
        onSuccess: () => {
          toast.success('User added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
          setisApicall(false)
        },
        onError: (err: any) => {
          setisApicall(false)
          if (err.response.data.statusCode === 406) {
            toast.error(`Email already exists`)
          } else {
            toast.error(`Failed to update user: ${err.message}`)
          }
        },
      },
    )
  }

  const onUpdate = (data: UserUpdateDTO) => {
    setisApicall(true)
    const ids = data.siteName.map((v: any) => Number(v.split('--')[1]))
    const payload: UserUpdateDTO = {
      ...data,
      createdBy: Number(User),
      lastUpdatedBy: Number(User),
      companyId: Number(companyId),
      siteIds: ids,
      postalCode: String(data.postalCode),
      customerId:
        session.userTypeName === 'End Customer'
          ? session.customerId
          : formFields?.userTypeName === 'End Customer'
            ? data.customerId
            : null,
      userTypeId:
        session.userTypeName === 'End Customer'
          ? session.userTypeId
          : data.userTypeId,
      status: Number(data.statusId),
      useradditionalfield: [],
    }
    console.log(payload)
    if (formFields?.userTypeName === 'OEM') {
      delete payload.customerId
    }

    putMutation.mutate(
      { userId: String(data.userId), user: payload },
      {
        onSuccess: () => {
          toast.success('User updated successfully!')
          ;(setIsOpen(false), setFormFields(defaultValues))
          setisApicall(false)
        },
        onError: (err: any) => {
          setisApicall(false)
          if (err.response.data.statusCode === 406) {
            toast.error(`Email already exists`)
          } else {
            toast.error(`Failed to update user: ${err.message}`)
          }
        },
      },
    )
  }

  const sortAlphabetically = (a?: string, b?: string) => {
    if (!a) return 1
    if (!b) return -1
    return a.localeCompare(b)
  }

  const moveIndiaToTop = (a?: string, b?: string) => {
    if (!a) return 1
    if (!b) return -1
    if (a === 'India') return -1
    if (b === 'India') return 1
    return a.localeCompare(b)
  }
  const safeStringSort = (a: any, b: any) => String(a).localeCompare(String(b))
  const options = {
    country: countrytype
      .map((c) => c?.countryName)
      .filter(Boolean)
      .sort(moveIndiaToTop),

    status: Status.map((s) => s?.label)
      .filter(Boolean)
      .sort(sortAlphabetically),

    siteName: sitelist
      .map((site) => `${site?.siteName}--${site?.siteId}`)
      .filter(Boolean)
      .sort(sortAlphabetically),

    state: stateDropdown
      .filter((s) => s?.stateType === 'state')
      .map((s) => s?.stateName)
      .filter(Boolean)
      .sort(sortAlphabetically),

    roleName: role
      .map((r) => r?.roleName)
      .filter(Boolean)
      .sort(safeStringSort),

    userTypeName: userTypes
      .map((u) => u?.userTypeName)
      .filter(Boolean)
      .sort(sortAlphabetically),

    customerName: customerList
      .map((c) => c?.customerName)
      .filter(Boolean)
      .sort(sortAlphabetically),
  }

  const fields: Array<Field> = [
    {
      name: 'firstName',
      label: 'First Name',
      type: 'text',
      placeholder: 'First Name',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'lastName',
      label: 'Last Name',
      type: 'text',
      required: true,
      placeholder: 'Last Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'emailId',
      label: 'Email ID',
      type: 'text',
      placeholder: 'contact1@mail.com',
      required: true,
      isPlaceholder: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'mobileNo',
      label: 'Mobile No',
      type: 'text',
      placeholder: '+91 987654321, +33 123456789',
      required: true,
      isPlaceholder: true,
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
      required: true,
      placeholder: 'Select Country',

      onChange: (name: string, value: any) => {
        const countryId = countrytype.find(
          (country) => country.countryName === value,
        )?.countryId

        if (!countryId) return
        setCountryId(countryId)
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      placeholder: 'State',
      required: false,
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
      placeholder: 'City',
      required: true,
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
      placeholder: 'postalcode',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    ...(session.userTypeName === 'OEM'
      ? [
          {
            name: 'userTypeName',
            label: 'User Type',
            type: 'select',
            placeholder: 'Select User Type',
            required: true,
            onChange: (name: string, value: string, form: any) => {
              const userTypeId = userTypes.find(
                (count) => count.userTypeName === value,
              )?.userTypeId
              if (value === 'OEM') {
                form.setFieldValue('customerName', '')
                form.setFieldValue('customerId', session.customerId)
              }
              form.setFieldValue('userTypeId', userTypeId)
              setFormFields((prev: any) => ({
                ...prev,
                userTypeId: userTypeId,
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
      : []),
    ...(session.userTypeName === 'OEM'
      ? [
          {
            name: 'customerName',
            label: 'Customer Name',
            type: 'select',
            placeholder: 'Select Country',
            disabled:
              formFields?.userTypeName === 'OEM'
                ? true
                : formFields?.userTypeName === ''
                  ? true
                  : false,
            onChange: (name: string, value: any, form: any) => {
              const customerId = customerList.find(
                (count) => count.customerName === value,
              )?.customerId
              form.setFieldValue('customerId', customerId)
              form.setFieldValue('siteName', [])
              setFormFields((prev: any) => ({
                ...prev,
                coustomerId: customerId,
                siteName: '',
                [name]: value,
              }))
              if (!customerId) return
              setCustomerId(customerId)
            },
            value: formFields.customerName,
            required:     formFields?.userTypeName === 'OEM'
                ? false
                : formFields?.userTypeName === ''
                  ? false
                  : true,
            styles: {
              wrapper: 'flex flex-col gap-1',
              label: 'text-sm font-medium text-gray-500',
              input:
                'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
            },
          },
        ]
      : []),

    {
      name: 'designation',
      label: 'Designation',
      type: 'text',
      required: false,
      placeholder: 'Designation',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'roleName',
      label: 'Role Name',
      type: 'select',
      placeholder: 'Role Name',
      required: true,
      onChange: (name: string, value: any, form: any) => {
        const roleIdId = role.find((count) => count.roleName === value)?.roleId
        form.setFieldValue('roleId', roleIdId)
        setFormFields((prev: any) => ({
          ...prev,
          roleId: roleIdId,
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

    {
      name: 'siteName',
      label: 'List of sites accessible by the user',
      type: 'multiSelect',
      placeholder: 'Site Name',
      disabled:
        session?.userTypeName === 'End Customer'
          ? false
          : formFields?.userTypeName === 'OEM'
            ? false
            : formFields?.customerName !== ''
              ? false
              : formFields?.userTypeName === ''
                ? true
                : true,
      onChange: (_: any, value: string[]) => {
        const sorted = [...value].sort((a, b) => a.localeCompare(b))
        const siteId = value.map((v: string) => Number(v.split('--')[1]))
        setFormFields({ ...formFields, siteIds: siteId, siteName: sorted })
      },
      value: formFields.siteName,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
                'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'status',
      label: 'Status',
      onChange: (name: string, value: any, form: any) => {
        const statusId = Status.find((c) => c.label === value)?.value
        form.setFieldValue('statusId', statusId)
        setFormFields((prev: any) => ({
          ...prev,
          statusId: statusId,
          [name]: value,
        }))
      },
      required: true,
      disabled: !edit,
      type: 'select',
      placeholder: 'Status',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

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
    setCustomerId(Number(0))
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      const countryId = countrytype.find(
        (country) => country.countryName === row.country,
      )?.countryId
      const statusId = Status.find((c) => c.label === row.status)?.value
      const customerId = customerList.find(
        (country) => country.customerName === row.customerName,
      )?.customerId
      setCustomerId(Number(customerId))
      const matchedUser = maplist.find((user) => user.userId === row.userId)
      const filteredSiteNames = matchedUser?.sitemap.map(
        (site: any) => site.siteName + '--' + site.siteId,
      )
      setCountryId(countryId || 0)
      type FormType = typeof defaultValues
      const defaultKeys = Object.keys(
        defaultValues,
      ) as (keyof typeof defaultValues)[]

      const datas = defaultKeys.reduce(
        (acc, key) => {
          acc[key] = row[key] ?? defaultValues[key]
          return acc
        },
        {} as Record<keyof FormType, FormType[keyof FormType]>,
      )
      const data = {
        ...datas,
        customerName: datas.userTypeName === 'OEM' ? '' : datas.customerName,
        siteName: filteredSiteNames || '',
        statusId: statusId,
      }

      setFormFields(data)
      setEdit(true)
      setIsOpen(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }
  const tabs: Array<Tab> = [
    { label: 'Total User', value: 'total' },
    { label: 'Active User', value: 'active' },
    { label: 'Inactive User', value: 'inactive' },
  ]
  return (
    <div className="m-2.5">
      {Istableloading ? ( // 👈 Show loader when data fetching or temporarily empty
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load users!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          tabsData={tabs}
          pageName="User Configuration"
          tablabel="User"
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
              label={edit ? 'Update User Details' : 'Create New User'}
              buttonLabel={
                edit
                  ? apicall
                    ? 'Updating...'
                    : 'Update'
                  : apicall
                    ? 'Submitting...'
                    : 'Submit'
              }
              options={options}
              // footerNote={
              //   session.userTypeName === 'End Customer'
              //     ? 'Note: The user has been given Admin access'
              //     : ''
              // }
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
