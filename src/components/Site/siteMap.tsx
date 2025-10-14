import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { SitemapDTO, SitemapUpdateDTO } from '@/modal/sitemapDto'
import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common'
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
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  siteMapService,
  SiteMapQuery,
  AddNewSiteMap,
  DeleteUser,
  DeleteUsersite,
} from '@/integrations/Services/sitemapService'

// interface userProps extends BaseProps { }
interface site extends BaseProps {}

  export const Sitemap = (props: site): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
  const router = useRouter()
  const isOEM = String(sessionStorage.getItem('userTypeName')) === 'OEM'
  const companyId = Number(sessionStorage.getItem('companyId'))
  const userId = Number(sessionStorage.getItem('userId'))
  interface customerdata {
    customerId: number
    customerName?: string
  }
  interface status {
    value: number
    label?: string
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'userName',
      label: 'User Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'siteNames',
      label: 'Site Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'check',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const defaultValues = {
    statusMasterName: '',
    customerName: '',
    status: 'Active',
    statusMasterId: '',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  console.log(formFields);
  
  const [isOpen, setIsOpen] = useState(false)
  const [selectedRows, setSelectedRows] = useState<Row[]>([])
  console.log(selectedRows);
  
  const [selectedRole, setSelectedRole] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [status, setStatus] = useState<Array<status>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [siteList, setSiteList] = useState<Array<Row>>([])
  const [userList, setUserlist] = useState<Array<Row>>([])
  const [Customerlist, setCustomerlist] = useState<Array<Row>>([])

  console.log(selectedRole)

  const result = tableValue.map((user) => ({
    //  ...tableValue,
    userId: user.userId,
    userName: user.userName,
    siteNames: user.sitemap.map((site) => site.siteName).join(','),
  }))
  const userfiltermap = tableValue
    .filter((user) => user.userName === selectedRole)
    .flatMap((user) =>
      user.sitemap.map((site) => ({
        siteId: site.siteId,
        customerId: site.customerId,
        siteNames: site.siteName,
        customerName: site.customerName,
        userId: user.userId,
        userName: user.userName,
      })),
    )
  console.log(userfiltermap)
  console.log(selectedCustomer)

  const customerfiltermap = userfiltermap
    .filter((user) => user.customerName.trim() === selectedCustomer.trim())
    .map((site) => ({
      siteId: site.siteId,
      customerId: site.customerId,
      siteNames: site.siteNames,
      customerName: site.customerName.trim(),
      userId: site.userId,
      userName: site.userName,
    }))

  console.log(customerfiltermap)

  const [customerdata, setCustomer] = useState<Array<customerdata>>([])

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ])

  const postMutation = useMutationFn(
    AddNewSiteMap,
    SiteMapQuery.GET_ALL_SITE_MAP,
  )
  const DeleteMutation = useMutationFn(
    DeleteUser,
    SiteMapQuery.GET_ALL_SITE_MAP,
  )
  const DeleteUserMutation = useMutationFn(
    DeleteUsersite,
    SiteMapQuery.GET_ALL_SITE_MAP,
  )

  const StateCallQuery = [
    {
      queryKey: SiteMapQuery.GET_ALL_SITE_MAP,
      api: siteMapService.FetchAllSitemap,
      setState: setTableValue,
      id: companyId,
    },
    {
      queryKey: SiteMapQuery.GET_ALL_SITE_LIST,
      api: siteMapService.FetchAllsiteList,
      setState: setSiteList,
      id: companyId,
    },
    {
      queryKey: SiteMapQuery.GET_ALL_USER_LIST,
      api: siteMapService.FetchAllUserList,
      setState: setUserlist,
      id: companyId,
    },
    {
      queryKey: SiteMapQuery.GET_CUSTOMER_LIST,
      api: siteMapService.FetchAllcustomerList,
      setState: setCustomerlist,
      id: companyId,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  function onSubmit(data: SitemapDTO): void {
  console.log(data);
  
    const matchedSites = siteList
      .filter((site) => formFields.siteName.includes(site.siteName))
      .map((site) => site.siteId)

    // Get userId properly
    const matchedUser = userList?.find(
      (user) => user.userName === String(data.userName),
    )
    const userId = matchedUser ? matchedUser.userId : null

    const payload: SitemapDTO = {
      createdBy: Number(userId),
      lastUpdatedBy: Number(userId),
      siteUserMappings: [
        {
          siteIds: matchedSites,
          userId: [userId],
        },
      ],
    }

    postMutation.mutate(
      { siteMap: payload },
      {
        onSuccess: () => {
          toast.success('Site Mapped successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add Status: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const fields: Array<Field> = [
    {
      name: 'userName',
      label: 'User',
      type: 'select',
      placeholder: 'User Name',
     required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  {
  name: 'siteName',
  label: 'Site Name',
  type: 'multiSelect',
  placeholder: 'Site Name',
  required: true,
  onChange: (_: any, value: string[]) => {
    console.log("Selected siteName values:", value);
    setFormFields({ ...formFields, siteName: value });
  },
  value: formFields.siteName || [],
 required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
}
,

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
  ]

  const options = {
    status: status.map((state) => state.label),
    customerName: customerdata.map((type) => type.customerName),
    siteName: siteList.map((site) => site.siteName),
    userName: userList.map((user) => user.userName),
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
  const handleDeletedata = async () => {
    console.log(selectedRows)

    const UserId = [...new Set(selectedRows.map((row) => row.userId))].join(',')

    const payload = { UserId: UserId }

    console.log(selectedRole)
    console.log(selectedCustomer)
    DeleteMutation.mutate(
      { User: payload },
      {
        onSuccess: () => {
          toast.success('User Deleted successfully!')
              setSelectedRows([])
       
        },
        onError: (error: any) => {
          toast.error(`Failed to delete User: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const handleDelete = async () => {
    console.log(selectedRows)

    const UserId = [...new Set(selectedRows.map((row) => row.userId))].join(',')
    const siteId = [...new Set(selectedRows.map((row) => row.siteId))].join(',')

    console.log(UserId)
    console.log(siteId)

    const payloadd = { UserId: UserId, siteId: siteId }
    console.log(selectedRole)
    console.log(selectedCustomer)

    // 🗑 Delete Site
    DeleteUserMutation.mutate(
      { User: payloadd },
      {
        onSuccess: () => {
          toast.success('Site Deleted successfully!')
           setSelectedRows([])
        },
        onError: (error: any) => {
          toast.error(`Failed to delete Site: ${error.message || error}`)
          setFormFields(defaultValues)
         
        },
      },
    )
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })

      setFormFields(filteredValues)
      setIsOpen(true)
      setEdit(true)
    }
  }
  console.log(selectedRole)

  const allFunctions = {
    addFn: handleOpen,
    handleDelete: selectedRole.length > 0 ? handleDelete : handleDeletedata,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Total Status', value: 'total' },
    { label: 'Active Status', value: 'active' },
    { label: 'Inactive Status', value: 'inactive' },
  ]
  function handleCheckboxChange(updatedRow: Row) {
    console.log(updatedRow)

    setSelectedRows((prev) => {
      if (updatedRow.check && !selectedRole) {
        return [
          ...prev.filter((row) => row.userId !== updatedRow.userId),
          updatedRow,
        ]
      } else if (updatedRow.check && selectedRole) {
        return [
          ...prev.filter((row) => row.siteId !== updatedRow.siteId),
          updatedRow,
        ]
      } else {
        return prev.filter((row) => row.userId !== updatedRow.userId)
      }
    })
  }

  const handlechangeUser = (value: string) => {
    setSelectedRole(value)
    setSelectedCustomer('')
    setSelectedRows([])
  }
  const handlechangeCustomer = (value: string) => {
    setSelectedCustomer(value)
  }
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={
            selectedCustomer && selectedRole
              ? customerfiltermap
              : selectedRole
                ? userfiltermap
                : result
          }
          isdropdown={false}
          pageName="User Site Map"
          functions={allFunctions}
          tablabel="Site Map"
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          labeldata="User:"
          labeldatas="Customer:"
          customSelectOptions={{
            options: userList.map((x) => x.userName),
            selectedValue: selectedRole,
            selectedValuedata: selectedCustomer,
            onChange: handlechangeUser,
            onChangedata: handlechangeCustomer,
            optionsdata: Customerlist.map((x) => x.customerName),
          }}
          onCheckeddataChange={handleCheckboxChange}
          tabsData={[]}
          hide={{
            add: !hasCreateAccess,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
              downloadTemplate: true,
            Delete: selectedRows.length === 0 ? true : false,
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
              label={edit ? 'Update Site Map' : 'Create New Site Map'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
