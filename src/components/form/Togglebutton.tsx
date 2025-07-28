import { useStore } from '@tanstack/react-form';
import { useFieldContext } from '@/hooks/app.form-context';
import { ErrorMessages } from './errorMessage';

interface ToggleFieldProps {
  label: string;
  placeholder?: string;
  styles?: {
    wrapper?: string;
    label?: string;
    toggle?: string;
    toggleOnText?: string;
    toggleOffText?: string;
  };
  type?: 'toggle';
  value?: boolean;
  disabled?: boolean;
  onChange?: (name: string, value: boolean) => void;
  customRenderToggle?: (isOn: boolean, toggle: () => void, id: string) => JSX.Element;
}

export function ToggleField({
  label,
  styles = {},
  value,
  disabled = false,
  onChange,
  customRenderToggle,
}: ToggleFieldProps) {
  const field = useFieldContext<boolean>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const isOn = value ?? field.state.value;

  const handleToggle = (newValue: boolean) => {
    if (disabled) return;
    field.handleChange(newValue);
    onChange?.(field.name, newValue);
  };

  return (


<div className={`flex items-center justify-center space-x-10 mt-4 `}>
  {/* Label on the left, vertically centered */}
  <div className="flex items-center">
    <label
      htmlFor={field.name}
      className={styles.label || 'font-medium text-gray-700'}
    >
      {label}
    </label>
  </div>

  {/* Toggle on the right, vertically centered with error message below */}
  <div className="flex flex-col items-center justify-center">
    <button
      type="button"
      id={field.name}
      disabled={disabled}
      aria-pressed={isOn}
      onClick={() => handleToggle(!isOn)}
      className={`relative inline-flex items-center h-8 w-16 rounded-full transition-colors focus:outline-none ${
        isOn ? 'bg-green-500' : 'bg-gray-200'
      } ${styles.toggle || ''}`}
    >
      <span
        className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform duration-200 ease-in-out ${
          isOn ? 'translate-x-8' : 'translate-x-1'
        }`}
      />
      <span className="sr-only">{isOn ? 'On' : 'Off'}</span>
    </button>

    {field.state.meta.isTouched && (
      <div className="mt-1 text-sm text-red-600">
        <ErrorMessages errors={errors} />
      </div>
    )}
  </div>
</div>




  );
}
