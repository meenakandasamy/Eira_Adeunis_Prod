import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import type { Dispatch, SetStateAction } from 'react'

type Field = {
  name: string
  label?: string
  placeholder?: string
  type?: string
}

type Props<T extends Record<string, string>> = {
  form: T
  setForm: Dispatch<SetStateAction<T>>
  onCancel: () => void
  onSubmit: () => void
  fields: Field[]
  title?: string
}

export default function UserForm<T extends Record<string, string>>({
  form,
  setForm,
  onCancel,
  onSubmit,
  fields,
  title,
}: Props<T>) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  return (
    <div className="bg-white p-6 rounded shadow space-y-6 max-w-6xl mx-auto">
      {title && <h2 className="text-2xl font-bold">{title}</h2>}

      <div className="grid grid-cols-2 gap-4">
        {fields.map((field) => (
          <div key={field.name}>
            {field.label && <Label htmlFor={field.name}>{field.label}</Label>}
            <Input
              type={field.type || 'text'}
              name={field.name}
              value={form[field.name] || ''}
              onChange={handleChange}
              placeholder={field.placeholder || field.label || field.name}
            />
          </div>
        ))}
      </div>

      <div className="flex justify-end gap-4 pt-4 ">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={onSubmit}>Submit</Button>
      </div>
    </div>
  )
}
