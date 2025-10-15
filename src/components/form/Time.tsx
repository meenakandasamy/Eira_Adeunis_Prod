import React, { useState, useEffect, ChangeEvent } from "react";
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
  value?: string; // expected format: "HH:mm"
  disabled?: boolean;
  required?: boolean;
  onChange?: (name: string, value: string | null) => void;
}

export function TimePickers({
  label,
  styles = {},
  value,
  disabled = false,
  onChange,
  required,
}: TimeFieldProps) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const [timeValue, setTimeValue] = useState<string>(value ?? field.state.value ?? "00:00");

  // Sync with external value changes
  useEffect(() => {
    if (value !== undefined) {
      setTimeValue(value || "00:00");
    }
  }, [value]);

  useEffect(() => {
    if (value === undefined && field.state.value !== undefined) {
      setTimeValue(field.state.value || "00:00");
    }
  }, [field.state.value]);

  const handleTimeChange = (e: ChangeEvent<HTMLInputElement>) => {
    let newTime = e.target.value;

    // Ensure 24-hour format "HH:mm"
    if (newTime) {
      const [h, m] = newTime.split(":");
      const hours = String(h).padStart(2, "0");
      const minutes = String(m).padStart(2, "0");
      newTime = `${hours}:${minutes}`;
    }

    setTimeValue(newTime);
    field.setValue(newTime);
    onChange?.(field.name, newTime);
  };

  return (
    <div className={styles.wrapper || "mb-4"}>
      {label && (
        <label className={styles.label || "block mb-1 font-medium"}>
          {label}
          {required && <span className="text-red-400"> *</span>}
        </label>
      )}
      <input
  type="time"
  value={timeValue}
  step={60} // 1-minute steps
  onChange={handleTimeChange}
  disabled={disabled}
  // lang="en-GB" // ✅ Force 24-hour format
  className={styles.input || "border rounded px-2 py-1 w-full"}
/>
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
