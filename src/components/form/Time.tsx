import React, { useState, useEffect } from "react";
import { useFieldContext } from "@/hooks/app.form-context";
import { useStore } from "@tanstack/react-form";
import { ErrorMessages } from "./errorMessage";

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
  placeholder = "Select time",
  styles = {},
  value,
  disabled = false,
  onChange,
}: TimeFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const [localValue, setLocalValue] = useState<string>(
    value ?? field.state.value ?? ""
  );

  // Sync external prop changes
  useEffect(() => {
    if (value !== undefined && value !== localValue) {
      setLocalValue(value);
    }
  }, [value]);

  useEffect(() => {
    if (value === undefined && field.state.value !== localValue) {
      setLocalValue(field.state.value ?? "");
    }
  }, [field.state.value]);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const timeValue = e.target.value;
    setLocalValue(timeValue);
    field.setValue(timeValue);
    onChange?.(field.name, timeValue);
  };

  // Generate times from 06:00 → 19:59 (every minute)
  const options: string[] = [];
  for (let h = 6; h <= 19; h++) {
    for (let m = 0; m < 60; m++) {
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      options.push(`${hh}:${mm}`);
    }
  }

  return (
    <div className={styles.wrapper || "mb-4"}>
      <label
        htmlFor={field.name}
        className={styles.label || "block mb-1 font-medium text-gray-700"}
      >
        {label}
      </label>

      <select
        id={field.name}
        value={localValue}
        onChange={handleChange}
        disabled={disabled}
        className={
          styles.input ||
          "w-full px-2 py-1 border border-gray-300 rounded bg-white"
        }
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>

      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
