import { useStore } from '@tanstack/react-form';
import { useFieldContext } from '@/hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
interface TextFieldProps {
  label: string;
  placeholder?: string;
  type?: string;
  styles?: {
    wrapper?: string;
    label?: string;
    input?: string;
  };
  value?: string;
  disabled?: boolean;
  onChange?: (name: string, value: any) => void;
}

export function BottomtextFields({
  label,
  placeholder,
  type = 'bottomtextfield',
  styles = {},
  value,
  disabled = false,
  onChange,
}: TextFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    field.handleChange(newValue);
    onChange?.(field.name, newValue);
  };
  // console.log(field.state.meta.isTouched);

  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
      </label>
      <input
        id={field.name}
        value={value ?? field.state.value}
        placeholder={placeholder}
        type={type}
        disabled={disabled}
        onBlur={field.handleBlur}
        onChange={handleChange}
     className={ 'w-full px-3 py-2 gap-4 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500'}
        
      />
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
