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
  name: '',
  email: '',
  city: '',
  mobile: '',
  designation: '',
  userType: '',
  customer: '',
  site: '',
  equipment: '',
  equipmentType: '',
  equipmentConfig: '',
  errorCode: '',
  status: 'Active',
  customAlert: '',
  manufacturer: '',
})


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
    <div className="p-6">
      <UserForm
        form={form}
        setForm={setForm}
        onCancel={() => navigate({ to: '/user/user-config' })}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
