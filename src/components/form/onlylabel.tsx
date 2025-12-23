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
    <div >
      <label
        htmlFor={field.name}
        className={ 'block  font-medium text-gray-700 dark:text-white '}
      >
        {label}
      </label>
   
            {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
