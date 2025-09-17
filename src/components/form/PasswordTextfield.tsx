import { useState } from 'react'
import { useStore } from '@tanstack/react-form'
import { ErrorMessages } from './errorMessage'
import { useFieldContext } from '@/hooks/app.form-context'
import { Eye, EyeOff } from 'lucide-react'

interface TextFieldProps {
  label: string
  placeholder?: string
  type?: string
  required?: boolean
  styles?: {
    wrapper?: string
    label?: string
    input?: string
  }
  value?: string
  disabled?: boolean
  onChange?: (name: string, value: any) => void
}

export function PasswordField({
  label,
  placeholder,
  type = 'textpassword',
  styles = {},
  value,
  required = false,
  disabled = false,
  onChange,
}: TextFieldProps) {
  const field = useFieldContext<string>()
  const errors = useStore(field.store, (state) => state.meta.errors)

  // State for password visibility
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    field.handleChange(newValue)
    onChange?.(field.name, newValue)
  }

  const isPasswordField = type === 'password'

  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>

      <div className="relative">
        <input
          id={field.name}
          value={value ?? field.state.value}
          placeholder={placeholder}
          type={isPasswordField && !showPassword ? 'password' : 'text'}
          disabled={disabled}
          onBlur={field.handleBlur}
          onChange={handleChange}
          className={
            styles.input ||
            'w-full px-3 py-2 border border-gray-300 rounded pr-10'
          }
        />

        {isPasswordField && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>

      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  )
}
