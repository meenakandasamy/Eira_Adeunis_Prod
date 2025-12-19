import { useEffect, useState } from 'react';
import { validationSchema } from './validations';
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
  disabled?:boolean
  isform?:boolean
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
  disabled,
  availableItems = [],
  selectedItems = [],
  onSelectedChange,
  ondropChange,
  isform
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
  useEffect(() => {
  if (isform) {
    form.reset(initialValues); 
    setFormData(initialValues);
  }
}, [isform, initialValues]);

  const disabledStyle = {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500 dark:text-gray-400',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600  bg-gray-100 dark:bg-gray-800 focus:outline-none dark:text-gray-500 focus:ring-2 focus:ring-blue-300 text-gray-400 select-none cursor-not-allowed',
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
            className={styles?.label || 'text-2xl font-bold text-gray-800 '}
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

  {/* Header Row */}
  <div className="grid grid-cols-4 gap-2 md:gap-2 w-full mb-7 font-semibold text-gray-700">
    <div className="text-center">ID</div>
    <div className="mr-[34px]">Parameter Name</div>
    <div>Platform Parameter</div>
    <div>Coefficient</div>
  </div>

  {/* Rows */}
  <div className="w-full ">
    {Array.from({ length: Math.ceil(fields.length / 3) }).map((_, rowIndex) => {
      const startIndex = rowIndex * 3;
      console.log(fields,"fields");
      
      const rowFields = fields.slice(startIndex, startIndex + 3); // group of 3

      return (
        <div
          key={rowIndex}
          className="grid grid-cols-4 gap-2 md:gap-2 items-center"
        >
          {/* S.No */}
          <div className="text-center  text-gray-700 dark:text-white font-medium ">
            {rowIndex + 1}
          </div>

          {/* Parameter Name (first field in group) */}
          <div>
            {rowFields[0] && rowFields[0].type === 'onlylabel' && (
              <form.AppField
                name={rowFields[0].name}
                validators={validationSchema(rowFields[0])}
              >
                {(fieldProps) => (
                  <fieldProps.onlylabel label={rowFields[0].label}  />
                )}
              </form.AppField>
            )}
          </div>

          {/* Standard Parameter (second field in group) */}
          <div className='gap-2'>
            {rowFields[1] && rowFields[1].type === 'select' && (
              <form.AppField
                name={rowFields[1].name}
                validators={validationSchema(rowFields[1])}
              >
                {(fieldProps) => (
                  <fieldProps.Bottomselect
                    label={rowFields[1].label}
                    values={options[rowFields[1].name]}
                    placeholder={rowFields[1].placeholder}
                    styles={
                      rowFields[1].disabled
                        ? disabledStyle
                        : rowFields[1].styles
                    }
                    onChange={(name, value) => {
                      rowFields[1].onChange?.(name, value, form);
                      form.setFieldValue(name, value);
                    }}
                    disabled={rowFields[1].disabled}
                  />
                )}
              </form.AppField>
            )}
          </div>

          {/* Coefficient (third field in group) */}
          <div className='gap-2'>
            {rowFields[2] && rowFields[2].type === 'number' && (
              <form.AppField
                name={rowFields[2].name}
                validators={validationSchema(rowFields[2])}
              >
                {(fieldProps) => (
                  <fieldProps.BottomtextFields
                    label={rowFields[2].label}
                    placeholder={rowFields[2].placeholder}
                    styles={
                      rowFields[2].disabled
                        ? disabledStyle
                        : rowFields[2].styles
                    }
                    onChange={(name, value) => {
                      rowFields[2].onChange?.(name, value);
                      form.setFieldValue(name, value);
                    }}
                    disabled={rowFields[2].disabled}
                  />
                )}
              </form.AppField>
            )}
          </div>
        </div>
      );
    })}
  </div>
</div>




          {/* Footer Buttons */}
          <div className="'bg-white dark:bg-gray-900'
 pt-4 pb-2 border-t border-gray-200">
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
                   disabled={disabled}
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
