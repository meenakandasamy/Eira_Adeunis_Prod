import { createFileRoute, useNavigate } from '@tanstack/react-router'
import UserFormTanstack from '@/components/UserFormTanstack'

export const Route = createFileRoute('/user/new-user')({
  component: NewUserPage,
})

function NewUserPage() {
  const navigate = useNavigate()

  const initialValues = {
    firstName: '',
    lastName: '',
    email: '',
    mobile: '',
    country: '',
    state: '',
    city: '',
    postalCode: '',
    designation: '',
    role: '',
    status: 'Active',
    customer: '',
    site: '',
    equipment: '',
    equipmentType: '',
    equipmentConfig: '',
    errorCode: '',
    customAlert: '',
    manufacturer: '',
  }

  const fields = [
    { name: 'firstName', label: 'First Name', type: 'text' },
    { name: 'lastName', label: 'Last Name', type: 'text' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'mobile', label: 'Mobile', type: 'tel' },
    { name: 'country', label: 'Country', type: 'text' },
    { name: 'state', label: 'State', type: 'text' },
    { name: 'city', label: 'City', type: 'text' },
    { name: 'postalCode', label: 'Postal Code', type: 'text' },
    { name: 'designation', label: 'Designation', type: 'text' },
    { name: 'role', label: 'Role', type: 'text' },
    { name: 'status', label: 'Status', type: 'text' },
    { name: 'customer', label: 'Customer', type: 'text' },
    { name: 'site', label: 'Site', type: 'text' },
    { name: 'equipment', label: 'Equipment', type: 'text' },
    { name: 'equipmentType', label: 'Equipment Type', type: 'text' },
    { name: 'equipmentConfig', label: 'Equipment Config', type: 'text' },
    { name: 'errorCode', label: 'Error Code', type: 'text' },
    { name: 'customAlert', label: 'Custom Alert', type: 'text' },
    { name: 'manufacturer', label: 'Manufacturer', type: 'text' },
  ]

  const handleSubmit = (values: Record<string, any>) => {
    const newUser = {
      id: Date.now(),
      ...values,
    }

    const existing = JSON.parse(localStorage.getItem('users') || '[]')
    localStorage.setItem('users', JSON.stringify([...existing, newUser]))

    navigate({ to: '/user/user-config' })
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <UserFormTanstack
        title="Add New User"
        initialValues={initialValues}
        fields={fields}
        onCancel={() => navigate({ to: '/user/user-config' })}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
