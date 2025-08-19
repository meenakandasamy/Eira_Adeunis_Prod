import React, { useEffect } from 'react';
import { useStore } from '@tanstack/react-form';
import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';

export function Bottomselect({
  label,
  values,
  styles,
  disabled,
  onChange,
}: {
  label: string;
  values: Array<string | number>;
  styles?: any;
  disabled?: boolean;
  placeholder?: string;
  onChange?: (name: string, value: any) => void;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  // Use useEffect to automatically select the value if there's only one option
  useEffect(() => {
    if (values.length === 1 && field.state.value !== values[0]) {
      field.handleChange(values[0]);
      onChange?.(field.name, values[0]);
    }
  }, [values, field, onChange]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newValue = e.target.value;
    field.handleChange(newValue);
    onChange?.(field.name, newValue);
  };

  return (
    <div className={styles?.wrapper ?? 'flex flex-col gap-1 w-[300px]'}>
      <label
        htmlFor={label}
        className={styles?.label ?? 'text-sm font-medium text-gray-700'}
      >
        {label}
      </label>
      <select
        disabled={disabled}
        name={field.name}
        defaultValue={field.state.value}
        value={field.state.value || ''}
        onBlur={field.handleBlur}
        onChange={handleChange}
        className={
          'w-full h-9 px-3 py-2 border-0 border-b-2 border-gray-300 focus:border-blue-400 focus:outline-none'
        }
      >
        {values.length === 0 ? (
          <option disabled className="text-gray-400">
            No options available
          </option>
        ) : (
          <>
            <option value="" disabled hidden className="text-gray-400">
              {label ? `Select ${label}` : 'Select an option'}
            </option>
            {values.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </>
        )}
      </select>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}