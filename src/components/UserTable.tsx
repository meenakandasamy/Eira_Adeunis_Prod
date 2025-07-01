import { Pencil, Trash2, Eye } from 'lucide-react'
import { useState } from 'react'
import { Switch } from './ui/switch'
import { Input } from '@/components/ui/input'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '@radix-ui/react-dropdown-menu'

export type Column<T> = {
  key: keyof T
  label: string
  visible: boolean
}

type Props<T> = {
  data: T[]
  columns: Column<T>[]
  onEdit?: (item: T) => void
  onDelete?: (id: number) => void
  onAdd?: () => void
}

export default function UserTable<T extends { id: number }>({ data, columns, onEdit, onDelete, onAdd }: Props<T>) {
  const [search, setSearch] = useState('')
  const [visibleColumns, setVisibleColumns] = useState(columns)

  const toggleColumnVisibility = (key: keyof T) => {
    setVisibleColumns(prev =>
      prev.map(col =>
        col.key === key ? { ...col, visible: !col.visible } : col
      )
    )
  }

  const filteredData = data.filter(item => {
    return Object.values(item).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  })

  return (
    <div className="space-y-4">
      {/* Top Bar */}
      <div className="flex justify-between items-center">
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search Customer Here..."
          className="max-w-sm"
        />
        <div className="flex gap-2 items-center">
        <DropdownMenu>
  <DropdownMenuTrigger asChild>
    <button className="p-2 rounded hover:bg-gray-200 border border-gray-300">
      <Eye size={18} />
    </button>
  </DropdownMenuTrigger>
  <DropdownMenuContent className="bg-white border rounded shadow p-2 space-y-2 z-50 min-w-[200px]">
    {columns.map((col) => {
      const isVisible = visibleColumns.find((c) => c.key === col.key)?.visible
      return (
        <div
          key={String(col.key)}
          className="flex items-center justify-between px-2 py-1"
        >
          <span className="text-sm">{col.label}</span>
          <Switch
            checked={isVisible}
            onCheckedChange={() => toggleColumnVisibility(col.key)}
          />
        </div>
      )
    })}
  </DropdownMenuContent>
</DropdownMenu>
      
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded shadow bg-white">
        <table className="w-full table-auto text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              {visibleColumns
                .filter(col => col.visible)
                .map(col => (
                  <th key={String(col.key)} className="px-4 py-2 text-left">
                    {col.label}
                  </th>
                ))}
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.map(item => (
              <tr key={item.id} className="border-t hover:bg-gray-50">
                {visibleColumns
                  .filter(col => col.visible)
                  .map(col => (
                    <td key={String(col.key)} className="px-4 py-2">
                      {item[col.key] as React.ReactNode}
                    </td>
                  ))}
                <td className="px-4 py-2 space-x-2">
                  <Pencil
                    size={16}
                    className="inline cursor-pointer text-gray-600 hover:text-blue-500"
                    onClick={() => onEdit?.(item)}
                  />
                  <Trash2
                    size={16}
                    className="inline cursor-pointer text-gray-600 hover:text-red-500"
                    onClick={() => onDelete?.(item.id)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
 