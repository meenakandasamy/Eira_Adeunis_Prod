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
  onChange?: (name: string, value: any) => void;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredValues, setFilteredValues] = useState(values);

  // 🔹 Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🔹 Filter values whenever searchTerm changes
  useEffect(() => {
    const normalize = (str: string) =>
      str
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

    const cleanSearch = normalize(searchTerm.trim());

    if (cleanSearch === "") {
      setFilteredValues(values); // show all when empty
    } else {
      const filtered = values.filter((v) =>
        normalize(v.toString()).includes(cleanSearch)
      );
      setFilteredValues(filtered);
    }
  }, [searchTerm, values]);

  // 🔹 Handle auto-select when single value available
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
    setFilteredValues(values); // reset to full list after selection
  };

  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? "flex flex-col w-[500px] relative"}
    >
      <label
        htmlFor={label}
        className={styles?.label ?? "text-sm font-medium text-gray-700 mb-1"}
      >
        {label}
      </label>

      <div className="relative">
        <input
          type="text"
          disabled={disabled}
          value={searchTerm || field.state.value || ""}
          placeholder={label ? `Enter ${label}` : "Select an option"}
          onChange={(e) => {
            const value = e.target.value;
            setSearchTerm(value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
          }}
          className="w-full h-10 px-3 py-2 pr-10 border-0 border-b-2 border-gray-300 focus:border-blue-400 focus:outline-none"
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
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
        >
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>

        {isOpen && (
          <ul className="absolute z-10 bg-white border border-gray-200 w-full max-h-52 overflow-y-auto shadow-md rounded-md mt-1">
            {filteredValues.length > 0 ? (
              filteredValues.map((val, idx) => (
                <li
                  key={idx}
                  className="px-3 py-2 hover:bg-blue-100 cursor-pointer"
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
