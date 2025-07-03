import { useAppForm } from '@/hooks/app.form'
import { Label } from '@/components/ui/label'
import type { Field } from '@/types/form'
import { validationSchema } from '@/components/form/validations'

type Props = {
  initialValues: Record<string, string>
  fields: Field[]
  title?: string
  onCancel: () => void
  onSubmit: (values: Record<string, any>) => void
}

export default function UserFormTanstack({
  initialValues,
  fields,
  title,
  onCancel,
  onSubmit,
}: Props) {
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      onSubmit(value)
    },
  })

  const disabledStyle = {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed',
  }

  return (
    <div className="bg-white p-6 rounded shadow space-y-6 max-w-6xl mx-auto">
      {title && <h2 className="text-2xl font-bold">{title}</h2>}

      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
      >
        <div className="grid grid-cols-2 gap-4">
          {fields.map((field) => (
            <form.AppField
              key={field.name}
              name={field.name}
              validators={validationSchema(field)}
            >
              {(fieldProps) => (
                <div className="flex flex-col gap-1">
                 
                  <fieldProps.TextField
                    label={field.label}
                    type={field.type || 'text'}
                    placeholder={field.placeholder || field.label}
                    styles={field.disabled ? disabledStyle : undefined}
                    disabled={field.disabled}
                    onChange={(name, value) => {
                      form.setFieldValue(name, value)
                    }}
                  />
                </div>
              )}
            </form.AppField>
          ))}
        </div>

        <div className="flex justify-end gap-4 pt-6">
          <form.AppForm>
            <form.buttonField
              label="Cancel"
              buttonType="reset"
              className="border border-red-500 text-red-500 px-4 py-2 rounded hover:bg-red-500 hover:text-white"
              onClick={() => {
                form.reset()
                onCancel()
              }}
            />
          </form.AppForm>
          <form.AppForm>
            <form.buttonField
              label="Submit"
              buttonType="submit"
              className="bg-blue-700 text-white px-6 py-2 rounded hover:bg-blue-500"
            />
          </form.AppForm>
        </div>
      </form>
    </div>
  )
}
