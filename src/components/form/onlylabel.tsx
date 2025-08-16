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

export function onlylabel({
  label,
  placeholder,
  type = 'label',
  styles = {},
  value,
  disabled = false,

}: TextFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

 
  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
      </label>
   
            {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
