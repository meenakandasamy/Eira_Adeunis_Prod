import { Pencil } from 'lucide-react'

export type Column<T> = {
  key: keyof T
  label: string
  visible: boolean
}

type Props<T> = {
  data: T[]
  columns: Column<T>[]
  onEdit?: (item: T) => void
}

export default function UserTable<T extends { id: number }>({ data, columns, onEdit }: Props<T>) {
  return (
    <div className="overflow-x-auto rounded shadow bg-white">
      <table className="w-full table-auto text-sm">
        <thead className="bg-gray-100 text-gray-700">
          <tr>
            {columns
              .filter((col) => col.visible)
              .map((col) => (
                <th key={String(col.key)} className="px-4 py-2 text-left">
                  {col.label}
                </th>
              ))}
            <th className="px-4 py-2 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.id} className="border-t hover:bg-gray-50">
              {columns
                .filter((col) => col.visible)
                .map((col) => (
                  <td key={String(col.key)} className="px-4 py-2">
                    {item[col.key] as React.ReactNode}
                  </td>
                ))}
              <td className="px-4 py-2">
                <Pencil
                  size={16}
                  className="cursor-pointer text-gray-600 hover:text-blue-500"
                  onClick={() => onEdit?.(item)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
