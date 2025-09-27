import type { Field } from '@/types/form'
import { useAppForm } from '@/hooks/app.form'
import type { Typography } from '@mui/material'

interface CustomFieldProps {
  fields: Field[]
  buttonLabel?: string
  disabled?: boolean
  styles?: {
    submitButton?: string
  }
  options?: Record<string, { label: string; value: string }[]>
  submitFunctionsdata?: (values: any) => void
}

export default function CustomField({
  fields,
  buttonLabel,
  disabled,
  styles,
  options,
  submitFunctionsdata,
}: CustomFieldProps) {
  const appForm = useAppForm({
    onSubmit: (values) => {
      submitFunctionsdata?.(values)
    },
  })

  const { AppField, setFieldValue } = appForm
  const disabledStyle = { opacity: 0.6 }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        appForm.handleSubmit()
      }}
    >
      <div className="py-2 flex gap-4 items-center">
        {fields?.map((fieldItem: Field) => (
          <div key={fieldItem.name} className="dark:text-gray-200 w-1/3">
            <AppField name={fieldItem.name} validators={{}}>
              {(fieldProps) => {
                if (fieldItem.type === 'text') {
                  return (
                    <fieldProps.TextField
                      label={fieldItem.label}
                      placeholder={fieldItem.placeholder}
                      onChange={(name: string, value: any) => {
                        fieldItem.onChange?.(name, value)
                        setFieldValue(name, value)
                      }}
                      styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                      disabled={fieldItem.disabled}
                    />
                  )
                }

                if (fieldItem.type === 'select') {
                  return (
                    <fieldProps.SelectField
                      label={fieldItem.label}
                      values={options?.[fieldItem.name] || []}
                      onChange={(name: string, value: any) => {
                        fieldItem.onChange?.(name, value, appForm)
                        setFieldValue(name, value)
                      }}
                      styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                      disabled={fieldItem.disabled}
                    />
                  )
                }

                if (fieldItem.type === 'date') {
                  return (
                    <fieldProps.DatePicker
                      label={fieldItem.label}
                      styles={fieldItem.disabled ? disabledStyle : fieldItem.styles}
                      onChange={(_name: string, date: Date) => {
                        fieldItem.onChange?.(fieldItem.name, date, appForm)
                        setFieldValue(fieldItem.name, date)
                      }}
                      required={fieldItem.required}
                      disabled={fieldItem.disabled}
                    />
                  )
                }

                return null
              }}
            </AppField>
          </div>
        ))}


         <div className="bg-white pt-4 pb-2 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-end gap-3 px-4">
      
             
                <button
                  label={ buttonLabel}
                   disabled={disabled}
              
                  className={
                   
                    styles?.submitButton ||
                    'w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50'
                  }
                //   buttonType="submit"
                />
           
            </div>
          </div>
      </div>
    </form>
  )
}
