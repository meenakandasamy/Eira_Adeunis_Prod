import { useEffect, useState } from 'react'
import { validationSchema } from './validations'
import MultiSelectWithContainer from './MultiSelectContainer'
import { ProductsViewer } from './productsViewer'
import { useNavigate } from '@tanstack/react-router'
import type { Field } from '@/types/form'
import { useAppForm } from '@/hooks/app.form'
import DraggableList from './../ui/draggableList'
import type { DraggableItem } from './../ui/draggableList'

interface CustomFormProps {
  initialValues: Record<string, any>
  submitFunction: (value: any) => void
  onClose: () => void
  onChange?: (name: string, value: any, form?: any) => void
  fields: Array<Field>
  options: Record<string, Array<string | number>>
  styles?: Record<string, string>
  label?: string
    extendeddata?: string
  buttonLabel?: string
  validators?: Record<string, any>
  availableItems?: DraggableItem[]
  selectedItems?: DraggableItem[]
  onSelectedChange?: (items: DraggableItem[]) => void
  ondropChange?: (newItems: DraggableItem[]) => void
}

export function Authform({
  initialValues,
  submitFunction,
  fields,
  options,
  extendeddata,
  styles,
  label,
  buttonLabel,
}: CustomFormProps) {
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      submitFunction(value)
    },
  })
  const [formData, setFormData] = useState<Record<string, any>>(initialValues)
  const navigate = useNavigate()

  console.log(formData)

  useEffect(() => {
    setFormData(initialValues)
  }, [initialValues])

  const disabledStyle = {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border dark:bg-[var(--background)] border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-400 select-none cursor-not-allowed',
  }
  return (
    <div
      className={
        styles?.container ||
        'flex items-center justify-center min-h-screen p-4 dark:bg-[var(--background)] '
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          e.stopPropagation()
          form.handleSubmit()
        }}
        className={
          ' backdrop-blur-md dark:bg-[var(--background)] shadow-xl bg-white p-8 rounded  max-w-md w-full flex flex-col '
        }
        style={{ maxHeight: '90vh' }}
      >
  <div className="flex flex-col items-center mb-2 sticky top-0 bg-white z-10 px-5 pt-5  dark:bg-[var(--background)]">
  <img
    src={`${import.meta.env.BASE_URL}green_logo.jpeg`}
    alt="Logo"
    className="h-12 mb-2"
  />
  <label
    htmlFor={label}
    className={
      'text-2xl font-bold text-center mb-2'
    }
  >
    {label}
  </label>
   <p className={ styles?.extendeddata ||"text-center text-gray-600 mb-4 text-sm"}>
        {extendeddata}
        </p>
</div>
        <div className="overflow-y-auto overflow-x-hidden  flex-1 p-4 md:p-6">
          <div
            className={
              styles?.grid ||
              'grid grid-cols-1 sm:grid-cols-1 gap-4  md:gap-6 w-full'
            }
          >
            {fields.map((fieldItem: Field) => (
              <div key={fieldItem.name}>
                <form.AppField
                  name={fieldItem.name}
                  validators={validationSchema(fieldItem)}
                >
                  {(fieldProps) =>
                    fieldItem.type === 'text' ? (
                      <fieldProps.TextField
                        label={fieldItem.label}
                        placeholder={fieldItem.placeholder}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value)
                          form.setFieldValue(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) :  fieldItem.type === 'textpassword' ? (
                      <fieldProps.PasswordField
                        label={fieldItem.label}
                        placeholder={fieldItem.placeholder}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value)
                          form.setFieldValue(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'number' ? (
                      <fieldProps.TextField
                        label={fieldItem.label}
                        placeholder={fieldItem.placeholder}
                        type="number"
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value, form)
                          form.setFieldValue(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'select' ? (
                      <fieldProps.SelectField
                        label={fieldItem.label}
                        values={options[fieldItem.name]}
                        placeholder={fieldItem.placeholder}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value, form)
                          form.setFieldValue(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'date' ? (
                      <fieldProps.DatePicker
                        label={fieldItem.label}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(_name: string, date: Date) => {
                          fieldItem.onChange?.(fieldItem.name, date, form)
                          form.setFieldValue(fieldItem.name, date)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'time' ? (
                      <fieldProps.TimePicker
                        label={fieldItem.label}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value, form)
                          form.setFieldValue(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'productMultiSelect' ? (
                      <div className="grid grid-cols-2 w-[210%] gap-18 p-4 border border-dashed border-gray-400 rounded-md">
                        <fieldProps.MultiSelect
                          label={fieldItem.label}
                          options={options[fieldItem.name] ?? []}
                          styles={
                            fieldItem.disabled
                              ? disabledStyle
                              : fieldItem.styles
                          }
                          selected={fieldItem.value! as Array<string | number>}
                          onChange={(value) => {
                            fieldItem.onChange?.(fieldItem.name, value)
                            fieldProps.setValue(value)
                          }}
                          placeholder={
                            fieldItem.placeholder || 'Select options'
                          }
                          disabled={fieldItem.disabled}
                        />
                        {fieldItem.name === 'products' && (
                          <ProductsViewer products={fieldItem.viewer} />
                        )}
                      </div>
                    ) : fieldItem.type === 'multiSelect' ? (
                      <fieldProps.MultiSelect
                        label={fieldItem.label}
                        options={options[fieldItem.name]}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        selected={fieldItem.value! as Array<string | number>}
                        onChange={(value) => {
                          fieldItem.onChange?.(fieldItem.name, value)
                        }}
                        placeholder={fieldItem.placeholder || 'Select options'}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'toggle' ? (
                      <fieldProps.ToggleField
                        label={fieldItem.label}
                        placeholder={fieldItem.placeholder}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value)
                        }}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'toggletext' ? (
                      <fieldProps.TextFieldWithToggle
                        label={fieldItem.label}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        toggleValue={
                          form.getFieldValue(`${fieldItem.name}Toggle`) ?? false
                        }
                        onToggleChange={(name, value) => {
                          form.setFieldValue(`${fieldItem.name}Toggle`, value)
                          fieldItem.onChange?.(`${fieldItem.name}Toggle`, value)
                        }}
                        disabled={fieldItem.disabled}
                        placeholder={fieldItem.placeholder}
                      />
                    ) : fieldItem.type === 'file' ? (
                      <fieldProps.MultiPdfUploader
                        label={fieldItem.label}
                        styles={fieldItem.styles}
                        type={fieldItem.type}
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value)
                        }}
                        placeholder={fieldItem.placeholder || 'Choose File'}
                      />
                    ) : null
                  }
                </form.AppField>
              </div>
            ))}
          </div>
       
        </div>

        {/* Fixed footer buttons */}
      <div className="  pt-4 pb-2   ">
            <div className="flex flex-col sm:flex-row justify-center gap-3 px-4">
            
              <form.AppForm>
                <form.buttonField
                  label={buttonLabel || 'Submit'}
                  className={
                 
                    'w-full  p-2 h-full bg-blue-900 hover:bg-blue-800 text-white'
                  }
                  buttonType="submit"
                />
              </form.AppForm>
            </div>
          </div>
            <div className="   pb-2   ">
            <div className="flex flex-col sm:flex-row justify-center gap-3 px-4">
            
             <button
             type="button"
            onClick={() => navigate({ to: '/login' })}
            className="text-blue-700 text-sm underline"
          >
            &lt; Back to login
          </button>
            </div>
          </div>
      </form>
    </div>
  )
}