import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import UserTable, { type Column } from '@/components/UserTable'

type User = {
  id: number
  name: string
  email: string
  city: string
  mobile: string
  designation: string
  userType: string
  status: string
}

export const Route = createFileRoute('/user/user-config')({
  component: UserConfigPage,
})

function UserConfigPage() {
  const navigate = useNavigate()

  const [users, setUsers] = useState<User[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)

  const columns: Column<User>[] = [
    { key: 'name', label: 'First Name', visible: true },
    { key: 'email', label: 'Email ID', visible: true },
    { key: 'city', label: 'City', visible: true },
    { key: 'mobile', label: 'Mobile No', visible: true },
    { key: 'designation', label: 'Designation', visible: true },
    { key: 'userType', label: 'User Type', visible: true },
    { key: 'status', label: 'Status', visible: true },
  ]

  useEffect(() => {
    const saved = localStorage.getItem('users')
    if (saved) {
      setUsers(JSON.parse(saved))
    }
  }, [])

  const handleEdit = (user: User) => {
    setEditingId(user.id)
    localStorage.setItem('editingUser', JSON.stringify(user))
    navigate({ to: '/user/new-user' })
  }

  return (
    <div className="p-2">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">User Configuration</h1>
        <Button onClick={() => navigate({ to: '/user/new-user' })}>
          Create User
        </Button>
      </div>

      <UserTable data={users} columns={columns} onEdit={handleEdit} />
    </div>
  )
}
