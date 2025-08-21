import { useEffect, useState } from 'react';
import { validationSchema } from './validations';
import MultiSelectWithContainer from './MultiSelectContainer';
import { ProductsViewer } from './productsViewer';
import type { Field } from '@/types/form';
import { useAppForm } from '@/hooks/app.form';
import DraggableList from './../ui/draggableList';
import type { DraggableItem } from './../ui/draggableList';

interface CustomFormProps {
  initialValues: Record<string, any>;
  submitFunctionvalue: (value: any) => void;
  onClose: () => void;
  onChange?: (name: string, value: any, form?: any) => void;
  fields: Array<Field>;
  options: Record<string, Array<string | number>>;
  styles?: Record<string, string>;
  label?: string;
  buttonLabel?: string;
  validators?: Record<string, any>;
  availableItems?: DraggableItem[];
  selectedItems?: DraggableItem[];
  onSelectedChange?: (items: DraggableItem[]) => void;
  ondropChange: (newItems: DraggableItem[]) => void;
}

export function Dataloggerform({
  initialValues,
  submitFunctionvalue,
  onClose,
  fields,
  options,
  styles,
  label,
  buttonLabel,
  availableItems = [],
  selectedItems = [],
  onSelectedChange,
  ondropChange,
}: CustomFormProps) {
  const form = useAppForm({
    defaultValues: initialValues,
    onSubmit: ({ value }) => {
      submitFunctionvalue(value);
    },
  });

  const [formData, setFormData] = useState<Record<string, any>>(initialValues);

  useEffect(() => {
    setFormData(initialValues);
  }, [initialValues]);

  const disabledStyle = {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-gray-400 select-none cursor-not-allowed',
  };

  return (
    <div
      className={
        styles?.container ||
        'flex items-center justify-center min-h-screen p-4'
      }
    >
      <div
        className={
          styles?.form ||
          'w-full max-w-4xl p-5 rounded-xl backdrop-blur-md shadow-xl bg-white'
        }
      >
        <div className="flex justify-center mb-4">
          <label
            htmlFor={label}
            className={styles?.label || 'text-2xl font-bold text-gray-800'}
          >
            {label}
          </label>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            form.handleSubmit();
          }}
        >
          <div className="max-h-[80vh] overflow-y-auto overflow-x-hidden p-4 md:p-6">

              <div className="grid grid-cols-3 gap-4 md:gap-6 w-full mb-7 font-semibold text-gray-700">
    <div>Parameter Name</div>
    <div>Standard Parameter</div>
    <div>Coefficient</div>
  </div>

            <div className="grid grid-cols-3 gap-4 md:gap-6 w-full">
              {fields.map((fieldItem: Field, index: number) => (
          
                <div>
                  {/* <div className="flex items-center font-semibold">
                    {index + 1}
                  </div> */}

                  {/* Columns 2-4 - Field Input */}
                  <div className="col-span-3">
                    <form.AppField
                      name={fieldItem.name}
                      validators={validationSchema(fieldItem)}
                    >
                      {(fieldProps) =>
                        fieldItem.type === 'number' ? (
                          <fieldProps.BottomtextFields
                            label={fieldItem.label}
                            placeholder={fieldItem.placeholder}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value);
                              form.setFieldValue(name, value);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) 
                        : fieldItem.type === 'text' ? (
                          <fieldProps.TextField
                            label={fieldItem.label}
                            placeholder={fieldItem.placeholder}
                            type="number"
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value, form);
                              form.setFieldValue(name, value);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        )    : fieldItem.type === 'onlylabel' ? (
                          <fieldProps.onlylabel
                            label={fieldItem.label}
                    
                          />
                        ): fieldItem.type === 'select' ? (
                          <fieldProps.Bottomselect
                            label={fieldItem.label}
                            values={options[fieldItem.name]}
                            placeholder={fieldItem.placeholder}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value, form);
                              form.setFieldValue(name, value);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'date' ? (
                          <fieldProps.DatePicker
                            label={fieldItem.label}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(_name: string, date: Date) => {
                              fieldItem.onChange?.(fieldItem.name, date, form);
                              form.setFieldValue(fieldItem.name, date);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'time' ? (
                          <fieldProps.TimePicker
                            label={fieldItem.label}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value, form);
                              form.setFieldValue(name, value);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'productMultiSelect' ? (
                          <div className="grid grid-cols-2 w-[210%] gap-18 p-4 border border-dashed border-gray-400 rounded-md">
                            <fieldProps.MultiSelect
                              label={fieldItem.label}
                              options={options[fieldItem.name]}
                              styles={
                                fieldItem.disabled
                                  ? disabledStyle
                                  : fieldItem.styles
                              }
                              selected={
                                fieldItem.value! as Array<string | number>
                              }
                              onChange={(value) => {
                                fieldItem.onChange?.(fieldItem.name, value);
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
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            selected={
                              fieldItem.value! as Array<string | number>
                            }
                            onChange={(value) => {
                              fieldItem.onChange?.(fieldItem.name, value);
                            }}
                            placeholder={
                              fieldItem.placeholder || 'Select options'
                            }
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'toggle' ? (
                          <fieldProps.ToggleField
                            label={fieldItem.label}
                            placeholder={fieldItem.placeholder}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value);
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'toggletext' ? (
                          <fieldProps.TextFieldWithToggle
                            label={fieldItem.label}
                            styles={
                              fieldItem.disabled
                                ? disabledStyle
                                : fieldItem.styles
                            }
                            toggleValue={
                              form.getFieldValue(
                                `${fieldItem.name}Toggle`
                              ) ?? false
                            }
                            onToggleChange={(name, value) => {
                              form.setFieldValue(
                                `${fieldItem.name}Toggle`,
                                value
                              );
                              fieldItem.onChange?.(
                                `${fieldItem.name}Toggle`,
                                value
                              );
                            }}
                            disabled={fieldItem.disabled}
                          />
                        ) : fieldItem.type === 'file' ? (
                          <fieldProps.MultiPdfUploader
                            label={fieldItem.label}
                            styles={fieldItem.styles}
                            type={fieldItem.type}
                            onChange={(name, value) => {
                              fieldItem.onChange?.(name, value);
                            }}
                            placeholder={
                              fieldItem.placeholder || 'Choose File'
                            }
                          />
                        ) : null
                      }
                    </form.AppField>
                  </div>
                  </div>
              
              ))}
            </div>

            {availableItems.length > 0 && (
              <div>
                <DraggableList
                  items={availableItems}
                  selectedItems={selectedItems}
                  onSelectedChange={(newItems) => {
                    onSelectedChange?.(newItems);
                  }}
                  ondropChange={(newItems) => {
                    ondropChange?.(newItems);
                  }}
                />
              </div>
            )}
          </div>

          {/* Footer Buttons */}
          <div className="bg-white pt-4 pb-2 border-t border-gray-200">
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
                <form.buttonField
                  label={buttonLabel || 'Submit'}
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
    </div>
  );
}
