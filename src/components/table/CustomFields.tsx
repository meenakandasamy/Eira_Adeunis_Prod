import type { Field } from '@/types/form'
import { useAppForm } from '@/hooks/app.form'
import type { Typography } from '@mui/material'

interface CustomFieldProps {
  fields: Field[]
  buttonLabel?: string
  disabled?: boolean
  form?:any
  onSubmit?:any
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
  form,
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
        console.log(e,"e");
        
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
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
                        form.setFieldValue(name, value)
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
                       form.setFieldValue(name, value)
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
                        form.setFieldValue(fieldItem.name, date)
                      }}
                      required={fieldItem.required}
                      disabled={fieldItem.disabled}
                    />
                  )
                }
if (fieldItem.type === 'button') {
  return (
    <div className="flex w-full justify-end ml-10">
       <form.AppForm>
                              <form.buttonField
                                label={buttonLabel || 'Submit'}
                                disabled={disabled}
                                className={
                                  styles?.submitButton ||
                                  'w-full sm:w-auto px-6 py-2 disabled:bg-red-700  bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500'
                                }
                                buttonType="submit"
                              />
                            </form.AppForm>
    </div>
  )
}



                return null
              }}


            </AppField>
          </div>
        ))}

      </div>
    </form>
  )
}
