// src/routes/user/customerConfiguration.tsx

import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import RoleForm from '@/components/roleForm'
import UserForm from '@/components/UserFormTanstack'
import UserTable, { type Column } from '@/components/UserTable'
type Customer = {
  id: number
  name: string
  email: string
  city: string
  mobile: string
  designation: string
  userType: string
  customer: string
  site: string
  equipment: string
  equipmentType: string
  equipmentConfig: string
  manufacturer: string
  errorCode: string
  status: string
  customAlert: string
}

export const Route = createFileRoute('/user/userRole')({
  component: UserRole,
})

function UserRole() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [formVisible, setFormVisible] = useState(false)
  const [form, setForm] = useState<Partial<Customer>>({})
  const [editingId, setEditingId] = useState<number | null>(null)

  const handleSubmit = () => {
    if (editingId !== null) {
      setCustomers((prev) =>
        prev.map((item) => (item.id === editingId ? { ...form, id: editingId } as Customer : item))
      )
    } else {
      setCustomers((prev) => [...prev, { ...form, id: Date.now() } as Customer])
    }
    resetForm()
  }

  const handleCancel = () => resetForm()

  const resetForm = () => {
    setForm({})
    setEditingId(null)
    setFormVisible(false)
  }

  const handleEdit = (item: Customer) => {
    setForm(item)
    setEditingId(item.id)
    setFormVisible(true)
  }

  const handleDelete = (id: number) => {
    setCustomers((prev) => prev.filter((item) => item.id !== id))
  }

  const columns: Column<Customer>[] = [
    { key: 'name', label: 'Name', visible: true },
    { key: 'email', label: 'Email', visible: true },
    { key: 'city', label: 'City', visible: true },
    { key: 'customer', label: 'Customer', visible: true },
    { key: 'site', label: 'Site', visible: true },
    { key: 'status', label: 'Status', visible: true },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold"> User Role</h2>
        {!formVisible && (
          <Button onClick={() => setFormVisible(true)}>Create New Customer</Button>
        )}
      </div>

      {formVisible ? (
       <RoleForm
  onSubmit={() => console.log("Submitted")}
  onCancel={handleCancel}
  title="Role"
  loading={false}
  isEdit={false}
/>

      ) : (
        <UserTable
          data={customers}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}
    </div>
  )
}
