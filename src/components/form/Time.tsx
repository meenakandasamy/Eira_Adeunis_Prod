import React, { useState, useEffect } from 'react'
import { useFieldContext } from '@/hooks/app.form-context'
import { useStore } from '@tanstack/react-form'
import { ErrorMessages } from './errorMessage'

interface TimeFieldProps {
  label: string
  placeholder?: string
  styles?: {
    wrapper?: string
    label?: string
    input?: string
  }
  value?: string // expected format: "HH:mm"
  disabled?: boolean
  required?: boolean
  onChange?: (name: string, value: string | null) => void
}

export function TimePickers({
  label,
  styles = {},
  value,
  disabled = false,
  onChange,
  required,
}: TimeFieldProps) {
  const field = useFieldContext<string>()
  const errors = useStore(field.store, (state) => state.meta.errors)

  const [timeValue, setTimeValue] = useState<string>(
    value ?? field.state.value ?? '',
  )
  const [hour, setHour] = useState('')
  const [minute, setMinute] = useState('')

  const formatTo24Hour = (time: string | Date | null): string => {
    if (!time) return '00:00'
    if (typeof time === 'string') {
      const [h = '00', m = '00'] = time.split(':')
      return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`
    }
    const hours = time.getHours().toString().padStart(2, '0')
    const minutes = time.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }

  // Sync with external value changes
  useEffect(() => {
    if (value !== undefined) {
      const formatted = value || ''
      setTimeValue(formatted)
      const [h, m] = (formatted || '00:00').split(':')
      setHour(h || '')
      setMinute(m || '')
    }
  }, [value])

  useEffect(() => {
    if (value === undefined && field.state.value !== undefined) {
      const formatted = field.state.value || ''
      setTimeValue(formatted)
      const [h, m] = (formatted || '00:00').split(':')
      setHour(h || '')
      setMinute(m || '')
    }
  }, [field.state.value])

  const updateTime = (newHour: string, newMinute: string) => {
    const formatted = formatTo24Hour(`${newHour}:${newMinute}`)
    setTimeValue(formatted)
    field.setValue(formatted)
    onChange?.(field.name, formatted)
  }

  const handleHourChange = (newHour: string) => {
    setHour(newHour)
    updateTime(newHour, minute)
  }

  const handleMinuteChange = (newMinute: string) => {
    setMinute(newMinute)
    updateTime(hour, newMinute)
  }

  const hoursOptions = Array.from({ length: 24 }, (_, i) =>
    String(i).padStart(2, '0'),
  )
  const minutesOptions = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, '0'),
  )

  return (
    <div className={styles.wrapper || 'mb-4'}>
      {label && (
        <label className={styles.label || 'block mb-1 font-medium'}>
          {label}
          {required && <span className="text-red-400"> *</span>}
        </label>
      )}
      <div className="flex gap-2">
        <select
          value={hour}
          disabled={disabled}
          onChange={(e) => handleHourChange(e.target.value)}
          className={
            styles.input
              ? `${styles.input} flex-1`
              : 'border rounded px-2 py-2 flex-1 bg-white dark:bg-gray-800'
          }
        >
          <option value="" disabled hidden>
            HH
          </option>
          {hoursOptions.map((hr) => (
            <option key={hr} value={hr}>
              {hr}
            </option>
          ))}
        </select>
        <select
          value={minute}
          disabled={disabled}
          onChange={(e) => handleMinuteChange(e.target.value)}
          className={
            styles.input
              ? `${styles.input} flex-1`
              : 'border rounded px-2 py-2 flex-1 bg-white dark:bg-gray-800'
          }
        >
          <option value="" disabled hidden>
            MM
          </option>
          {minutesOptions.map((mm) => (
            <option key={mm} value={mm}>
              {mm}
            </option>
          ))}
        </select>
      </div>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  )
}
