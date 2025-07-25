import React, { useState, useEffect } from 'react';
import { useFieldContext } from '@/hooks/app.form-context';
import { useStore } from '@tanstack/react-form';
import { ErrorMessages } from './errorMessage';
import { Clock } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@radix-ui/react-popover';

interface TimeFieldProps {
  label: string;
  placeholder?: string;
  styles?: {
    wrapper?: string;
    label?: string;
    input?: string;
  };
  value?: string;
  disabled?: boolean;
  onChange?: (name: string, value: any) => void;
}

export function TimePicker({
  label,
  placeholder = 'Select time',
  styles = {},
  value,
  disabled = false,
  onChange,
}: TimeFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  // Use controlled local state to reflect input value immediately
  const [localValue, setLocalValue] = useState<string>(value ?? field.state.value ?? '');

  // Sync external prop changes to local state
  useEffect(() => {
    if (value !== undefined && value !== localValue) {
      setLocalValue(value);
    }
  }, [value]);

  // Also sync field state value to local if external value is undefined
  useEffect(() => {
    if (value === undefined && field.state.value !== localValue) {
      setLocalValue(field.state.value ?? '');
    }
  }, [field.state.value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const timeValue = e.target.value;
    setLocalValue(timeValue); // Update local value immediately for UI responsiveness
  };

  const handleBlur = () => {
    field.setValue(localValue); // Commit the value to form state on blur
    onChange?.(field.name, localValue);
    field.handleBlur();
  };

  return (
    <div className={styles.wrapper || 'mb-4'}>
      <label
        htmlFor={field.name}
        className={styles.label || 'block mb-1 font-medium text-gray-700'}
      >
        {label}
      </label>
      <Popover>
        <PopoverTrigger asChild>
 <input
  id={field.name}
  type="time"
  value={localValue}
  onChange={handleChange}
  onBlur={handleBlur}
  step={60}
  pattern="[0-9]{2}:[0-9]{2}"
  min="06:00"
  max="19:59"
  className="w-full px-2 py-1 border border-gray-300 rounded"
  autoFocus
/>
        </PopoverTrigger>
     
      </Popover>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
