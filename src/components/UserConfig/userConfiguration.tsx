import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
import type { BaseProps } from '@/types/common'
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { userServices, UserQuery } from '@/integrations/Services/userService'
import type { UserDTO, UserSaveDTO, UserUpdateDTO } from '@/modal/userDTO'

interface UserProps extends BaseProps {}

export default function UserConfiguration(props: UserProps) {
  const { hasCreateAccess, hasUpdateAccess } = props

  const headCells: HeadCell[] = [
    { id: 'firstName', label: 'First Name', defaultView: true, view: true, filterable: true },
    { id: 'lastName', label: 'Last Name', defaultView: true, view: true, filterable: true },
    { id: 'emailId', label: 'Email ID', defaultView: true, view: true, filterable: true },
    { id: 'mobileNo', label: 'Mobile No', defaultView: true, view: true, filterable: true },
    { id: 'city', label: 'City', defaultView: true, view: true, filterable: true },
    { id: 'state', label: 'State', defaultView: true, view: true, filterable: true },
    { id: 'country', label: 'Country', defaultView: true, view: true, filterable: true },
    { id: 'designation', label: 'Designation', defaultView: true, view: true, filterable: true },
    { id: 'customerName', label: 'Customer', defaultView: true, view: true, filterable: true },
    { id: 'userTypeName', label: 'User Type', defaultView: true, view: true, filterable: true },
    { id: 'roleName', label: 'Role', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
  ]

 const defaultValues: Partial<UserSaveDTO> = {
  firstName: '',
  lastName: '',
  emailId: '',
  mobileNo: '',
  city: '',
  state: '',
  country: '',
  designation: '',
  customerName: '',      // could be number if type enforces it
  userTypeName: '',          // could be number if type enforces it
  roleName: '',      // could be number if type enforces it
  status: '',        // required based on payload
}


  const [formFields, setFormFields] = useState<Partial<UserSaveDTO>>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [tableValue, setTableValue] = useState<Row[]>([])

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: UserQuery.GET_USERS_BY_CUSTOMER_ID,
      api: userServices.FetchAllUsers,
      setState: setTableValue,
    },
  ])

  const postMutation = useMutationFn(
    userServices.AddNewUser,
    UserQuery.GET_USERS_BY_CUSTOMER_ID
  )

  const putMutation = useMutationFn(
    userServices.UpdateUserById,
    UserQuery.GET_USERS_BY_CUSTOMER_ID
  )

  const onSubmit = (data: UserSaveDTO) => {
    postMutation.mutate(
      { user: data },
      {
        onSuccess: () => {
          toast.success('User added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (err: any) => toast.error(`Failed to add user: ${err.message}`),
      }
    )
  }

  const onUpdate = (data: UserUpdateDTO) => {
    putMutation.mutate(
      { userId: data.userId?.toString() || '', user: data },
      {
        onSuccess: () => {
          toast.success('User updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (err: any) => toast.error(`Failed to update user: ${err.message}`),
      }
    )
  }

 const fields = [
  { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'First Name' },
  { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Last Name' },
  { name: 'emailId', label: 'Email ID', type: 'text', placeholder: 'Email' },
  { name: 'mobileNo', label: 'Mobile No', type: 'text', placeholder: 'Mobile Number' },
  { name: 'city', label: 'City', type: 'text', placeholder: 'City' },
  { name: 'state', label: 'State', type: 'text', placeholder: 'State' },
  { name: 'country', label: 'Country', type: 'text', placeholder: 'Country' },
  { name: 'designation', label: 'Designation', type: 'text', placeholder: 'Designation' },
  { name: 'customerName', label: 'Customer Name', type: 'text', placeholder: 'Customer Name' },
  { name: 'userTypeName', label: 'User Type', type: 'text', placeholder: 'User Type' },
  { name: 'roleName', label: 'Role Name', type: 'text', placeholder: 'Role Name' },
  { name: 'status', label: 'Status', type: 'text', placeholder: 'Active/Inactive' },
]

  const formStyles = {
    label: 'text-sm font-bold text-black mb-1',
    container: 'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
    submitButton: 'border bg-blue-500 text-white py-1 px-2 rounded',
    cancelButton: 'border bg-red-500 text-white py-1 px-2 rounded',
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

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      setFormFields(row)
      setEdit(true)
      setIsOpen(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }

  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load users!')
      ) : (
        <>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">User Configuration</h2>

        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="User Configuration"
          functions={allFunctions}
          access={{ hasCreateAccess, hasUpdateAccess }}
          hide={{ filter: false, hidden: false, download: false }}
        />
        </>
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={handleClose}>
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) => (edit ? onUpdate(data) : onSubmit(data))}
              onClose={handleClose}
              fields={fields}
              styles={formStyles}
              label={edit ? 'Update User' : 'Create New User'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
