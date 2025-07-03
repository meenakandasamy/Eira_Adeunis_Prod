import { useStore } from '@tanstack/react-form';

import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
export function Select({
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
          styles?.input ??
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-400'
        }
      >
        <option value="" disabled hidden className="text-gray-400">
          {label ? `Select ${label}` : 'Select an option'}
        </option>
        {values.length > 0 ? (
          values.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))
        ) : (
          <option disabled className="text-gray-400">
            No options available
          </option>
        )}
      </select>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
