import { useStore } from '@tanstack/react-form'
import { ErrorMessages } from './errorMessage'
import { useFieldContext } from '@/hooks/app.form-context'

interface TextFieldProps {
  label: string
  placeholder?: string
  type?: string
  required?: boolean
  isPlaceholder?: boolean
  hidden?: boolean
  styles?: {
    wrapper?: string
    label?: string
    input?: string
  }
  value?: string
  disabled?: boolean
  onChange?: (name: string, value: any) => void
}

export function TextField({
  label,
  placeholder,
  type = 'text',
  styles = {},
  value,
  isPlaceholder,
  hidden = false,
  required = false,
  disabled = false,
  onChange,
}: TextFieldProps) {
  const field = useFieldContext<string>()
  const errors = useStore(field.store, (state) => state.meta.errors)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    field.handleChange(newValue)
    onChange?.(field.name, newValue)
  }

  if (hidden) return null

  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>

   <>
  <input
    id={field.name}
    value={value ?? field.state.value}
    placeholder={
      isPlaceholder
        ? placeholder
        : `Enter ${label === '' ? placeholder : label}`
    }
    type={type}
    disabled={disabled}
    onBlur={field.handleBlur}
    onChange={handleChange}
    className={`${styles.input || 'w-full px-3 py-2 border border-gray-300 rounded'} no-spinner`}
  />

  <style>
    {`
      .no-spinner::-webkit-inner-spin-button,
      .no-spinner::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }

      .no-spinner {
        -moz-appearance: textfield;
      }
    `}
  </style>
</>


      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  )
}
