import React, { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@tanstack/react-form";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFieldContext } from "../../hooks/app.form-context";
import { ErrorMessages } from "./errorMessage";
import ReactDOM from "react-dom";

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

  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredValues, setFilteredValues] = useState(values);

  // ✅ Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Filter logic like Bottomselect
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredValues(values);
      return;
    }
    const normalize = (str: string) =>
      str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const cleanSearch = normalize(searchTerm);
    setFilteredValues(values.filter((v) => normalize(v.toString()).includes(cleanSearch)));
  }, [searchTerm, values]);

  // ✅ Handle value change
  const handleSelect = (value: string | number) => {
    if (disabledOptions.includes(value.toString())) return;
    field.handleChange(value);
    field.handleBlur();
    onChange?.(field.name, value);
    setIsOpen(false);
    setSearchTerm("");
    setFilteredValues(values);
  };

  if (hidden) return null;

  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? "flex flex-col w-[300px] relative"}
    >
      <label
        htmlFor={label}
        className={styles?.label ?? "text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"}
      >
        {label} {required && <span className="text-red-400">*</span>}
      </label>

      <div className="relative">
        {/* 🔍 Main input for search and selection */}
        <input
          type="text"
          disabled={disabled}
          value={isOpen ? searchTerm : field.state.value || ""}
          placeholder={placeholder || `Enter ${label}`}
          onChange={(e) => {
            const value = e.target.value;
            setSearchTerm(value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
            setFilteredValues(values);
          }}
          className={
            styles.input ||
            "w-full h-9 px-3 py-2 pr-8 rounded-md border border-gray-300 text-sm text-gray-900 dark:text-gray-100 dark:bg-[var(--background)] focus:border-blue-400 focus:outline-none"
          }
        />

        {/* Chevron icons */}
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
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {/* Dropdown list */}
      {isOpen &&
  ReactDOM.createPortal(
    <ul
      style={{
        position: "absolute",
        top:
          dropdownRef.current?.getBoundingClientRect().bottom +
          window.scrollY +
          "px",
        left:
          dropdownRef.current?.getBoundingClientRect().left +
          window.scrollX +
          "px",
        width: dropdownRef.current?.offsetWidth,
      }}
      className="z-[9999] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-700 max-h-40 overflow-y-auto shadow-lg rounded-md"
    >
      {filteredValues.length > 0 ? (
        filteredValues.map((val, index) => (
          <li
            key={`${val}-${index}`}
            onClick={() => handleSelect(val)}
            className={`px-3 py-2 text-sm cursor-pointer ${
              disabledOptions.includes(val.toString())
                ? "opacity-50 cursor-not-allowed"
                : "hover:bg-blue-100 dark:hover:bg-zinc-800"
            }`}
          >
            {val}
          </li>
        ))
      ) : (
        <li className="px-3 py-2 text-gray-400 text-sm">No results found</li>
      )}
    </ul>,
    document.body
  )}

      </div>

      {/* Error messages */}
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
