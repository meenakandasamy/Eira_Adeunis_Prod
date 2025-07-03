// src/routes/user/user-config/new.tsx
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import UserForm from '@/components/UserForm'

export const Route = createFileRoute('/user/new-user')({
  component: NewUserPage,
})

function NewUserPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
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
  })

  const fields = [
    { name: 'firstName', label: 'First Name' },
    { name: 'lastName', label: 'Last Name' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'mobile', label: 'Mobile', type: 'tel' },
    { name: 'country', label: 'Country' },
    { name: 'state', label: 'State' },
    { name: 'city', label: 'City' },
    { name: 'postalCode', label: 'Postal Code' },
    { name: 'designation', label: 'Designation' },
    { name: 'role', label: 'Role' },
    { name: 'status', label: 'Status' },
    { name: 'customer', label: 'Customer' },
    { name: 'site', label: 'Site' },
    { name: 'equipment', label: 'Equipment' },
    { name: 'equipmentType', label: 'Equipment Type' },
    { name: 'equipmentConfig', label: 'Equipment Config' },
    { name: 'errorCode', label: 'Error Code' },
    { name: 'customAlert', label: 'Custom Alert' },
    { name: 'manufacturer', label: 'Manufacturer' },
  ]

  const handleSubmit = () => {
    const newUser = {
      id: Date.now(),
      ...form,
    }

    const existing = JSON.parse(localStorage.getItem('users') || '[]')
    localStorage.setItem('users', JSON.stringify([...existing, newUser]))

    navigate({ to: '/user/user-config' })
  }

  return (
    <div className=" max-w-4xl mx-auto">
      <UserForm
        title="Add New User"
        form={form}
        setForm={setForm}
        fields={fields}
        onCancel={() => navigate({ to: '/user/user-config' })}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
