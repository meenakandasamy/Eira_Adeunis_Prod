import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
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

interface UserProps extends BaseProps {}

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
}

interface userType {
  userTypeId: number
  userTypeName?: string
}

interface Customer {
  customerId: number
  customerName?: string
}

interface User extends BaseProps {}
export const UserConfiguration = (props: User): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const User = sessionStorage.getItem('userId')
  const companyId = sessionStorage.getItem('companyId')

  const headCells: HeadCell[] = [
    {
      id: 'firstName',
      label: 'First Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'lastName',
      label: 'Last Name',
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
    // {
    //   id: 'userTypeName',
    //   label: 'User Type',
    //   defaultView: true,
    //   view: true,
    //   filterable: true,
    // },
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
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [stateDropdown, setStateDropdown] = useState<State[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [tableValue, setTableValue] = useState<Row[]>([])
  const [role, setRole] = useState<Role[]>([])
  const [maplist, setMaplist] = useState<any[]>([])
  const [sitelist, setSitelist] = useState<any[]>([])
  const [countrytype, setCountrytype] = useState<Country[]>([])
  const [userTypes, setUserTypes] = useState<userType[]>([])
  const [customerList, setCustomerList] = useState<Customer[]>([])
  const [CountryId, setCountryId] = useState<number>(0)
  const [CustomerId, setCustomerId] = useState<number>(0)
  console.log(formFields);
  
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
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setIstableloading(false)
      },
      id:
        session.userTypeName === 'OEM' ? session.companyId : session.customerId,
    },
    {
      queryKey: UserQuery.GET_USERS_BY_CUSTOMER_ID,
      api:
        session.userTypeName === 'OEM'
          ? userServices.FetchAllUsersByCompanyId
          : userServices.FetchAllUsers,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
      id:
        session.userTypeName === 'OEM' ? session.companyId : session.customerId,
    },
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
      api: formFields.userTypeName=== "OEM"?userServices.FetchAllsiteList:userServices.FetchAllcustomersiteList,
      setState: setSitelist,
      id: formFields.userTypeName=== "OEM"?session.companyId:CustomerId,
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
    console.log(data, 'data')

    const selectRolre = role.find((r) => r.roleName === data.roleName)
    console.log(data, 'data')

    const ids = data.siteName.map((v) => Number(v.split('--')[1]))
    const selectedUserType = userTypes.find(
      (u) => u.userTypeName === data.userTypeName,
    )
    const selectedCustomer = customerList.find(
      (c) => c.customerName === data.customerName,
    )

    const { customerName, userTypeName, roleName, ...filteredData } = data

    const payload: UserDTO = {
      ...filteredData,
      userTypeId: Number(selectedUserType?.userTypeId),
      createdBy: Number(User),
      lastUpdatedBy: Number(User),
      companyId: Number(companyId),
      customerId:
        selectedUserType?.userTypeId === 3
          ? Number(session.customerId)
          : Number(selectedCustomer?.customerId),
      roleId: Number(selectRolre?.roleId),
      siteIds: ids,
      status: data.status === 'Active' ? 1 : 0,
      useradditionalfield: [],
    }
    console.log(payload)

    postMutation.mutate(
      { user: payload },
      {
        onSuccess: () => {
          toast.success('User added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
       onError: (err: any) => {
        console.log(err.response.data.statusCode,"err");
        if(err.response.data.statusCode=== 406){
          toast.error(`Email already exists`)
        }else{
          toast.error(`Failed to update user: ${err.message}`)}
        },
      },
    )
  }

  const onUpdate = (data: UserUpdateDTO) => {
    const selectedRole = role.find((r) => r.roleName === data.roleName)
    const selectedUserType = userTypes.find(
      (u) => u.userTypeName === data.userTypeName,
    )
    siteName
    console.log(data, 'data')

    const {
      userTypeName,
      roleName,
      accessType,
      alertCount,
      accesstoken,
      attempt_Timestamp,
      createdDate,
      dashboardFlag,
      deviceId,
      encryptedPassword,
      first_Login,
      isNewUser,
      login_Attempt,
      ticketCount,
      lastUpdatedDate,
      ...filteredData
    } = data
    const ids = data.siteName.map((v) => Number(v.split('--')[1]))
    const selectedCustomer = customerList.find(
      (c) => c.customerName === data.customerName,
    )
    const payload: UserUpdateDTO = {
      ...filteredData,
      userTypeId: Number(selectedUserType?.userTypeId),
      postalCode: String(data.postalCode),
      createdBy: Number(User),
      lastUpdatedBy: Number(User),
      companyId: Number(companyId),
      siteIds: ids,
      customerId:
        selectedUserType?.userTypeId === 3
          ? Number(session.customerId)
          : Number(selectedCustomer?.customerId),
      roleId: Number(selectedRole?.roleId),
      status: data.status === 'Active' ? 1 : 0,
      useradditionalfield: [],
    }

    console.log(payload)

    putMutation.mutate(
      { userId: String(data.userId), user: payload },
      {
        onSuccess: () => {
          toast.success('User updated successfully!')
          ;(setIsOpen(false), setFormFields(defaultValues))
        },
        onError: (err: any) => {
          if(err.response.data.statusCode=== 406){
          toast.error(`Email already exists`)
        }else{
          toast.error(`Failed to update user: ${err.message}`)}
     
        },
      },
    )
  }

  const options = {
    country: countrytype
      .map((c) => c.countryName)
      .filter(Boolean)
      .sort((a, b) => {
        if (a === 'India') return -1 // India comes first
        if (b === 'India') return 1 // India comes first
        return a.localeCompare(b) // Alphabetical for others
      }),

    status: ['Active', 'Inactive'],

    siteName: sitelist
      .map((site) => site.siteName+'--'+site.siteId)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),

    state: stateDropdown
      .map((state) => state.stateName)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),

    roleName: role
      .map((role) => role.roleName)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),

    userTypeName: userTypes
      .map((u) => u.userTypeName)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),

    customerName: customerList
      .map((c) => c.customerName)
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b)),
  }

  const fields = [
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
      type: 'toggletext',
      placeholder: 'contact1@mail.com, contact2@mail.com',
      required: true,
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
      type: 'toggletext',
      placeholder: '+91 987654321, +33 123456789',
      required: true,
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
        console.log(countryId)

        if (!countryId) return
        setCountryId(countryId)
        setFormFields((prev) => ({ ...prev, [name]: value }))
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
    {
      name: 'userTypeName',
      label: 'User Type',
      type: 'select',
      placeholder: 'Select User Type',
      required: true,
      onChange: (name: string, value: string) => {
        console.log(value);
        
//       if (value === 'OEM') {
//   setFormFields((prev:any) => ({
//     ...prev,
//     customerName: '',
//     [name]: value,
//   }));
// }
         setFormFields((prev:any) => ({ ...prev, [name]: value }))
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev) => ({ ...prev, [name]: value }))
        const countryId = customerList.find(
          (count) => count.customerName === value,
        )?.customerId
        console.log(countryId)

        if (!countryId) return
        setCustomerId(countryId)
      },
      value:formFields.customerName,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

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
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'siteName',
      label: 'List of sites accessible by the user',
      type: 'multiSelect',
      placeholder: 'Site Name',
      disabled:
        formFields?.userTypeName === 'OEM'
          ? false
          : formFields?.customerName !== ""
            ? false
            : formFields?.userTypeName === ''
              ? true
              : true,
      onChange: (_: any, value: string[]) => {
        const sorted = [...value].sort((a, b) => a.localeCompare(b))
        console.log('Sorted siteName values:', sorted)
        setFormFields({ ...formFields, siteName: sorted })
      },
      value: formFields.siteName,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'status',
      label: 'Status',
      required: true,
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
  const customerId = customerList.find(
        (country) => country.customerName === row.customerName,
      )?.customerId
      setCustomerId(Number(customerId))
      const matchedUser = maplist.find((user) => user.userId === row.userId)
      const filteredSiteNames = matchedUser?.sitemap.map(
        (site: any) => site.siteName + '--' + site.siteId,
      )
      setCountryId(countryId || 0)
      const datas = { ...row, siteName: filteredSiteNames || '' }
      setFormFields(datas)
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
              label={edit ? 'Update User Details' : 'Create New User'}
              buttonLabel={edit ? 'Update' : 'Submit'}
              options={options}
              //footerNote=" Note:You can enter multiple email addresses and mobile numbers by separating them with commas"
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
