import React, { useEffect, useState, useRef } from "react";
import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "../../hooks/app.form-context";
import { ErrorMessages } from "./errorMessage";
import { ChevronDown, ChevronUp } from "lucide-react";

export function Bottomselect({
  label,
  values,
  styles,
  disabled,
  onChange,
}: {
  label: string;
  values: Array<string | number>;
  styles?: any;
  disabled?: boolean;
  placeholder?: string;
  onChange?: (name: string, value: any) => void;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredValues, setFilteredValues] = useState(values);
console.log(filteredValues);

  // ✅ Reset dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ Filter & reset list when searchTerm changes
useEffect(() => {
  if (!searchTerm.trim()) {
    setFilteredValues(values); // Show full list when no search
    return;
  }

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // removes diacritics

  const cleanSearch = normalize(searchTerm);

  // Filter values properly
  const filtered = values.filter((v) =>
    normalize(v.toString()).includes(cleanSearch)
  );

  setFilteredValues(filtered);
  console.log("Filtered results:", filtered);
}, [searchTerm, values]);


  // ✅ Handle auto-select when only one value available
  useEffect(() => {
    if (values.length === 1 && field.state.value !== values[0]) {
      field.handleChange(values[0]);
      onChange?.(field.name, values[0]);
    }
  }, [values, field, onChange]);

  const handleSelect = (value: any) => {
    field.handleChange(value);
    onChange?.(field.name, value);
    setSearchTerm("");
    setIsOpen(false);
    setFilteredValues(values); // ✅ Reset list after selecting
  };

  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? "flex flex-col w-[500px] relative"}
    >
      <label
        htmlFor={label}
className={
  styles?.label ??
  "text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
}
      >
        {label}
      </label>

      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          value={isOpen ? searchTerm : field.state.value || ""}
          placeholder={label ? `Enter ${label}` : "Select an option"}
          onChange={(e) => {
            const value = e.target.value;
            setSearchTerm(value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
            setFilteredValues(values); // ✅ ensure full list on focus
          }}
          className="w-full h-10 px-3 py-2 gap-4 pr-10 border-0 border-b-2 border-gray-300 focus:border-blue-400 focus:outline-none"
        />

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

      {isOpen && (
  <ul className="
    absolute top-full z-50 mt-1
    bg-white dark:bg-[#18181b]
    border border-gray-300 dark:border-gray-700
    rounded-md shadow-lg
    max-h-60 overflow-y-auto
  ">
    {filteredValues.length > 0 ? (
      filteredValues.map((val, index) => (
        <li
          key={`${val}-${index}`}
          className="px-3 py-2 hover:bg-blue-100 dark:hover:bg-gray-700 cursor-pointer"
          onClick={() => handleSelect(val)}
        >
          {val}
        </li>
      ))
    ) : (
      <li className="px-3 py-2 text-gray-400">No results found</li>
    )}
  </ul>
)}

      </div>

      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
