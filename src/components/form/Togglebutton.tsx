
import { Toggle } from '@/components/ui/toggle';
import { useStore } from '@tanstack/react-form';
import { useFieldContext } from '@/hooks/app.form-context';
import { ErrorMessages } from './errorMessage';

interface ToggleFieldProps {
  label: string;
  styles?: {
    wrapper?: string;
    label?: string;
    toggle?: string;
  };
  value?: boolean;
  disabled?: boolean;
  onChange?: (name: string, value: boolean) => void;
}

export function ToggleField({
  label,
  styles = {},
  value,
  disabled = false,
  onChange,
}: ToggleFieldProps) {
  const field = useFieldContext<boolean>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const handleToggle = (newValue: boolean) => {
    field.handleChange(newValue);
    onChange?.(field.name, newValue);
  };

  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
      </label>
      <Toggle
        id={field.name}
        pressed={value ?? field.state.value}
        onPressedChange={handleToggle}
        disabled={disabled}
        aria-pressed={value ?? field.state.value}
        className={
          styles.toggle ||
          'bg-gray-100 text-gray-800 data-[state=on]:bg-green-500 px-4 py-2 rounded'
        }
      >
        {/* You can customize the children or leave empty for purely visual toggle */}
        {value ?? field.state.value ? 'On' : 'Off'}
      </Toggle>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
