import { useEffect, useState } from 'react'
import { validationSchema } from './validations'
import MultiSelectWithContainer from './MultiSelectContainer'
import {FileUpload} from '../form/fileUpload'
import { ProductsViewer } from './productsViewer'
import type { Field } from '@/types/form'
import { CheckboxField } from '../form/Checkbox'
import { useAppForm } from '@/hooks/app.form'
import DraggableList from './../ui/draggableList'
import type { DraggableItem } from './../ui/draggableList'

interface CustomFormProps {
  initialValues: Record<string, any>
  submitFunction: (value: any) => void
  onClose: () => void
  onChange?: (name: string, value: any, form?: any) => void
  fields: Array<Field>,
  fielddata:Array<Field>,
  options: Record<string, Array<string | number>>
  styles?: Record<string, string>
  label?: string
  buttonLabel?: string
  validators?: Record<string, any>
  // Add draggable list props
  folderPath?:string
  availableItems?: DraggableItem[]
  selectedItems?: DraggableItem[]
  onSelectedChange?: (items: DraggableItem[]) => void
  ondropChange?: (newItems: DraggableItem[]) => void
  footerNote?: string
}

export function CustomForm({
  initialValues,
  submitFunction,
  // onChange,
  onClose,
  fields,
  fielddata,
  options,
  styles,
  label,
  folderPath,
  buttonLabel,
  availableItems = [],
  selectedItems = [],
  onSelectedChange,
  ondropChange,
  footerNote,
}: CustomFormProps) {
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      console.log(value,"value");
      
      submitFunction(value)
    },
  })
  console.log(fields);
  console.log(fielddata);
  
  
  const [formData, setFormData] = useState<Record<string, any>>(initialValues)

  useEffect(() => {
    setFormData(initialValues)
  }, [initialValues])

  const disabledStyle = {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border dark:bg-[var(--background)] border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-400 select-none cursor-not-allowed',
  }
  console.log(folderPath);
  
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
          console.log(form);
          
          form.handleSubmit()
        }}
        className={
          styles?.form ||
          'w-full max-w-2xl rounded-xl backdrop-blur-md dark:bg-[var(--background)] shadow-xl bg-white flex flex-col '
        }
        style={{ maxHeight: '90vh' }}
      >
        <div className="flex justify-center mb-2 sticky top-0 bg-white z-10 px-5 pt-5 pb-4 border-b dark:bg-[var(--background)]  border-gray-200 ">
          <label
            htmlFor={label}
            className={
              styles?.label ||
              'text-2xl font-bold text-gray-800 d dark:text-white'
            }
          >
            {label}
          </label>
        </div>

        {/* Scrollable Form Fields */}
        <div className="overflow-y-auto overflow-x-hidden  flex-1 p-4 md:p-6">
          <div
           className={
  styles?.grid ||
  `grid grid-cols-1 ${buttonLabel === "Report" ? "sm:grid-cols-3" : "grid-cols-2"} gap-4 md:gap-6 w-full`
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
                          hidden={fieldItem.hidden}
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value)
                          form.setFieldValue(name, value)
                        }}
                      
                         required={fieldItem.required}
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
                          required={fieldItem.required}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'select' ? (
                      <fieldProps.SelectField
                        label={fieldItem.label}
                        values={options[fieldItem.name]}
                        placeholder={fieldItem.placeholder}
                        hidden={fieldItem.hidden}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value, form)
                          form.setFieldValue(name, value)
                        }}
                          required={fieldItem.required}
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
                        required={fieldItem.required}
                        disabled={fieldItem.disabled}
                      />
                    ) : fieldItem.type === 'time' ? (
                      <fieldProps.TimePickers
                        label={fieldItem.label}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        required={fieldItem.required}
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
                        options={options[fieldItem.name]??[]}
                            //  values={options[fieldItem.name]}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        selected={fieldItem.value! as Array<string>}
                        onChange={(value) => {
                          fieldItem.onChange?.(fieldItem.name, value, form)
                          form.setFieldValue(fieldItem.name, value)
                        }}
                        required={fieldItem.required}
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
                          required={fieldItem.required}
                        onToggleChange={(name, value) => {
                          form.setFieldValue(`${fieldItem.name}Toggle`, value)
                          fieldItem.onChange?.(`${fieldItem.name}Toggle`, value)
                        }}
                        disabled={fieldItem.disabled}
                        placeholder={fieldItem.placeholder}
                      />
                  ) : fieldItem.type === 'file' ? (
                      <FileUpload
                        label={fieldItem.label}
                        // values={options[fieldItem.name]}
                        placeholder={fieldItem.placeholder}
                        hidden={fieldItem.hidden}
                        styles={
                          fieldItem.disabled ? disabledStyle : fieldItem.styles
                        }
                        onChange={(name, value) => {
                          fieldItem.onChange?.(name, value, form)
                          form.setFieldValue(name, value)
                        }}
                          required={fieldItem.required}
                        disabled={fieldItem.disabled}
                      />
                    ) : null


                  }
                </form.AppField>
              </div>
            ))}
          </div>
{buttonLabel==="Report"&&(<div> <div className="font-bold text-gray-800 dark:text-gray-100">
            Screen and Permission
          </div>
          <div className="flex justify-center items-center">
            <div
              className="max-h-[45vh] overflow-y-auto overflow-x-hidden w-[55vw] p-8 rounded-xl backdrop-blur-md shadow-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700"
              style={{
                scrollbarWidth: 'auto',
                msOverflowStyle: 'auto',
              }}
            >
              {fielddata.map((fieldItem) => (
                <div key={fieldItem.name}>
                  <form.AppField name={fieldItem.name}>
                    {(fieldProps) => {
                      if (
                        fieldItem.type === 'checkbox' &&
                        Array.isArray(fieldItem.values)
                      ) {
                        return (
                          <div className="flex mb-2">
                            <div className="text-gray-700 dark:text-gray-200 font-medium w-[18vw] flex items-center">
                              {fieldItem.label}
                            </div>
                            <div className="flex flex-wrap flex-1 ">
                              {fieldItem.values.map(
                                (checkboxOption: PermissionType) => {
                                  const checkboxName = `${fieldItem.name}.${checkboxOption.name}`
                                  return (
                                    <div
                                      key={checkboxName}
                                      className="flex-1 min-w-[30%]  "
                                    >
                                      <CheckboxField
                                        label={checkboxOption.label}
                                        styles={fieldItem.styles}
                                        disabled={fieldItem.disabled}
                                        checked={
                                          formData?.[fieldItem.name]?.[
                                            checkboxOption.name
                                          ] ?? false
                                        }
                                        onChange={(name, value) => {
                                          const updatedGroup = {
                                            ...formData[fieldItem.name],
                                            [checkboxOption.name]: value,
                                          }
                                          handleChange(
                                            fieldItem.name,
                                            updatedGroup,
                                          )
                                          fieldItem.onChange?.(name, value)
                                        }}
                                      />
                                    </div>
                                  )
                                },
                              )}
                            </div>
                          </div>
                        )
                      }
                      return null
                    }}
                  </form.AppField>
                </div>
              ))}
            </div>
          </div></div>)}
{label==="Update FTP Configuration Details"&&formData?.modeOfTransfer==="FTP"&&(
              <div className="mt-6">
          <div className="grid grid-cols-2 gap-1 items-center">
            <div className="dark:bg-[var(--background)]">CONFIG</div>
            <div>Webdyn\\{formData?.ftpFolder}\CONFIG</div>

            <div className="dark:bg-[var(--background)]">DEF</div>
            <div>Webdyn\\{formData?.ftpFolder}\DEF</div>

            <div className="dark:bg-[var(--background)]">DATA</div>
            <div>Webdyn\\{formData?.ftpFolder}\DATA</div>
          </div>
        </div>)}
          {availableItems.length > 0 && (
            <div>
              {' '}
              <DraggableList
                items={availableItems}
                selectedItems={selectedItems}
                onSelectedChange={(newItems) => {
                  onSelectedChange?.(newItems)
                }}
                ondropChange={(newItems) => {
                  ondropChange?.(newItems)
                }}
              />
            </div>
          )}
        

          
        </div>

        {/* Footer Section */}
      <div className="bg-white pt-4 pb-2 border-t border-gray-200">
   <div className="flex flex-col sm:flex-row justify-start gap-3 px-4 items-start">
  {footerNote && (
    <p className="text-xs text-gray-500 dark:text-gray-400 text-left mt-2 sm:mb-0">
      {footerNote}
    </p>
  )}
</div>
            <div className="flex flex-col sm:flex-row justify-end gap-3 px-4">
     
              <form.AppForm>
                <form.buttonField
                  label="Cancel"
                  className={
                    styles?.cancelButton ||
                    'w-full sm:w-auto border border-red-500 text-red-500 py-2 px-4 rounded cursor-pointer hover:bg-red-500 hover:text-white transition-colors'
                  }
                  buttonType="reset"
                  onClick={() => {
                    form.reset();
                    onClose();
                  }}
                />
              </form.AppForm>
              <form.AppForm>
                <form.ParameterButton
                  label={buttonLabel || 'Submit'}
                  //  disabled={disabled}
                  className={
                   
                    styles?.submitButton ||
                    'w-full sm:w-auto px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50'
                  }
                  buttonType="submit"
                />
              </form.AppForm>
            </div>
          </div>

      </form>
    </div>
  ) 
}