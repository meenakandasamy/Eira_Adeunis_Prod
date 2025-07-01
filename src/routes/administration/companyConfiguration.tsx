// src/routes/administration/companyConfiguration.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import UserTable from '@/components/UserTable'
import type { Column } from '@/components/UserTable'
import { useNavigate } from '@tanstack/react-router'
import { Route as CompanyConfigRoute } from '@/routes/administration/companyConfiguration'


type Company = {
  id: number
  name: string
  email: string
  address: string
  state: string
  contactPerson: string
  phone: string
  country: string
  createdOn: string
  status: string
}

const dummyCompanies: Company[] = [
  {
    id: 1,
    name: 'Acme Corp',
    email: 'info@acme.com',
    address: '123 Main St',
    state: 'California',
    contactPerson: 'John Doe',
    phone: '1234567890',
    country: 'USA',
    createdOn: '2024-01-01',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Globex Ltd',
    email: 'contact@globex.com',
    address: '456 Elm St',
    state: 'Texas',
    contactPerson: 'Jane Smith',
    phone: '9876543210',
    country: 'USA',
    createdOn: '2024-03-15',
    status: 'Inactive',
  },
]

function CompanyConfiguration() {
  const [companies] = useState<Company[]>(dummyCompanies)

  const initialColumns: Column<Company>[] = [
    { key: 'name', label: 'Company Name', visible: true },
    { key: 'email', label: 'Email ID', visible: true },
    { key: 'address', label: 'Address', visible: true },
    { key: 'state', label: 'State', visible: true },
    { key: 'contactPerson', label: 'Contact Person', visible: true },
    { key: 'phone', label: 'Phone Number', visible: true },
    { key: 'country', label: 'Country', visible: true },
    { key: 'createdOn', label: 'Created On', visible: true },
    { key: 'status', label: 'Status', visible: true },
  ]

  const [columns, setColumns] = useState(initialColumns)
  const [showControls, setShowControls] = useState(false)

  const toggleColumn = (key: keyof Company) => {
    setColumns((prev) =>
      prev.map((col) =>
        col.key === key ? { ...col, visible: !col.visible } : col
      )
    )
  }
const navigate = useNavigate()

  const toggleAll = () => {
    const anyHidden = columns.some((c) => !c.visible)
    setColumns((prev) => prev.map((col) => ({ ...col, visible: anyHidden })))
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">Company Configuration</h1>
        <button onClick={() => setShowControls(!showControls)}>
          {showControls ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {showControls && (
        <div className="bg-gray-100 p-3 rounded mb-4">
          <button
            onClick={toggleAll}
            className="mb-2 text-sm text-blue-600 underline"
          >
            {columns.every((c) => c.visible) ? 'Deselect All' : 'Select All'}
          </button>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {columns.map((col) => (
              <label key={String(col.key)} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={col.visible}
                  onChange={() => toggleColumn(col.key)}
                />
                {col.label}
              </label>
            ))}
          </div>
        </div>
      )}

      <UserTable
        data={companies}
        columns={columns}
        onEdit={(item) => console.log('Edit', item)}
      />
    </div>
  )
}

export const Route = createFileRoute('/administration/companyConfiguration')({
  component: CompanyConfiguration,
})
