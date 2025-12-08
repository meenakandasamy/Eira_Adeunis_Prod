import React, { useEffect, useState } from 'react'
import { useFieldContext } from '@/hooks/app.form-context'
import { useStore } from '@tanstack/react-form'
import { ErrorMessages } from './errorMessage'
import { boolean } from 'zod'

interface TextFieldWithToggleProps {
  label: string
  placeholder?: string
  toggleValue: boolean
    required?:boolean
  onToggleChange: (name: string, value: boolean) => void
  disabled?: boolean
  styles?: {
    wrapper?: string
    label?: string
    input?: string
    toggle?: string
  }
}

export function TextFieldWithToggle({
  label,
  toggleValue,
  onToggleChange,
  placeholder,
    required ,
  disabled = false,
  styles = {},
}: TextFieldWithToggleProps) {
  const field = useFieldContext<string>()
  const errors = useStore(field.store, (state) => state.meta.errors)

  const [localValue, setLocalValue] = useState<string>(field.state.value ?? '')
  const [isOn, setIsOn] = useState<boolean>(toggleValue)

  // Sync field value
  useEffect(() => {
    if (field.state.value !== localValue) {
      setLocalValue(field.state.value ?? '')
    }
  }, [field.state.value])

  // Sync external toggle changes
  useEffect(() => {
    setIsOn(toggleValue)
  }, [toggleValue])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value)
  }

  const handleBlur = () => {
    field.setValue(localValue)
    field.handleBlur()
  }

  const handleToggle = (val: boolean) => {
    setIsOn(val)
    onToggleChange(field.name, val)
  }

  return (
    <div className={styles.wrapper || 'mb-4'}>
    
          <label     htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}>
             {label}
             {required && <span className=" text-red-400 "> *</span>}
           </label>

      <div className="relative">
        <input
          id={field.name}
          type="text"
          value={localValue}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={disabled}
          className={
            styles.input ||
            'w-full pr-20 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:bg-gray-100'
          }
          placeholder={placeholder}
        />

        <button
          type="button"
          id={`${field.name}-toggle`}
          disabled={disabled}
          aria-pressed={isOn}
          onClick={() => handleToggle(!isOn)}
          className={`absolute top-1/2 right-2 -translate-y-1/2 inline-flex items-center transition-colors rounded-full focus:outline-none h-6 w-12 ${
            isOn ? 'bg-green-500' : 'bg-gray-300'
          } ${styles.toggle || ''}`}
        >
          <span
            className={`inline-block h-5 w-5 transform bg-white rounded-full shadow transition-transform duration-200 ease-in-out ${
              isOn ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
          <span className="sr-only">{isOn ? 'On' : 'Off'}</span>
        </button>
      </div>

      {/* Error message if field is touched */}
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  )
}
