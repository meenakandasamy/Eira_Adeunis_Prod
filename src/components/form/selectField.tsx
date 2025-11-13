import React, { useEffect, useState, useRef } from "react";
import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "../../hooks/app.form-context";
import { ErrorMessages } from "./errorMessage";
import { ChevronDown, ChevronUp } from "lucide-react";

export function SelectField({
  label,
  values,
  styles,
  disabled,
  hidden,
  placeholder,
  onChange,
  required = false,
  disabledOptions = [],
}: {
  label: string;
  values: Array<string | number>;
  styles?: any;
  disabled?: boolean;
  required?: boolean;
  hidden?: boolean;
  placeholder?: string;
  onChange?: (name: string, value: any) => void;
  disabledOptions?: Array<string>;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredValues, setFilteredValues] = useState(values);

  // ✅ Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Filter values live while typing
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredValues(values);
      return;
    }

    const normalize = (str: string) =>
      str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const cleanSearch = normalize(searchTerm);

    const filtered = values.filter((v) =>
      normalize(v.toString()).includes(cleanSearch)
    );

    setFilteredValues(filtered);
  }, [searchTerm, values]);

  // ✅ Auto-select if only one option
  useEffect(() => {
    if (values.length === 1 && field.state.value !== values[0]) {
      field.handleChange(values[0].toString());
      onChange?.(field.name, values[0]);
    }
  }, [values, field, onChange]);

  const handleSelect = (val: string | number) => {
    field.handleChange(val.toString());
    onChange?.(field.name, val);
    setSearchTerm(val.toString());
    setIsOpen(false);
  };

  if (hidden) return null;

  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? "flex flex-col gap-1 w-[300px] relative"}
    >
      <label
        htmlFor={label}
        className={
          styles?.label ??
          "text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        }
      >
        {label} {required && <span className="text-red-400">*</span>}
      </label>

      <div className="relative">
        {/* Input acts as both value and search box */}
        <input
          type="text"
          disabled={disabled}
          value={isOpen ? searchTerm : field.state.value || ""}
          placeholder={ `Enter ${label}`}
          onFocus={() => {
            setIsOpen(true);
            setFilteredValues(values);
          }}
          onChange={(e) => {
            const value = e.target.value;
            setSearchTerm(value);
            if (!isOpen) setIsOpen(true);
          }}
          className={
            styles?.input ||
            "w-full h-10 px-3 py-2 pr-10 border border-gray-300 rounded-md text-sm text-gray-900 dark:text-gray-100 dark:bg-[var(--background)] focus:border-blue-400 focus:outline-none"
          }
        />

        {/* Dropdown toggle icon */}
        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            if (!isOpen) {
              setSearchTerm("");
              setFilteredValues(values);
            }
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 focus:outline-none"
        >
          {isOpen ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </button>

        {/* Dropdown list */}
        {isOpen && (
          <ul className="absolute z-10 bg-white border border-gray-200 dark:border-gray-700 w-full max-h-48 overflow-y-auto shadow-md rounded-md mt-1">
            {filteredValues.length > 0 ? (
              filteredValues.map((val, index) => (
                <li
                  key={`${val}-${index}`}
                  onClick={() =>
                    !disabledOptions.includes(val.toString()) && handleSelect(val)
                  }
                  className={`px-3 py-2 text-sm hover:bg-blue-100 cursor-pointer ${
                    disabledOptions.includes(val.toString())
                      ? "opacity-50 cursor-not-allowed"
                      : ""
                  }`}
                >
                  {val}
                </li>
              ))
            ) : (
              <li className="px-3 py-2 text-gray-400 text-sm">
                No results found
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Validation Errors */}
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
