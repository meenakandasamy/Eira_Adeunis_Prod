import React, { useEffect, useRef, useState } from "react";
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
  isPlaceholder,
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
  isPlaceholder?:boolean,
  onChange?: (name: string, value: any,from:any) => void;
  disabledOptions?: Array<string>;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLUListElement>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredValues, setFilteredValues] = useState(values);

  // 🔥 Filter logic (works only when typing)
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredValues(values);
      return;
    }

    const normalize = (str: string) =>
      str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const cleanSearch = normalize(searchTerm);

    setFilteredValues(
      values.filter((v) => normalize(v.toString()).includes(cleanSearch))
    );
  }, [searchTerm, values]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        dropdownRef.current?.contains(target) ||
        portalRef.current?.contains(target)
      ) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  // 🔥 FIXED handleSelect
  const handleSelect = (value: string | number) => {
    if (disabledOptions.includes(value.toString())) return;

    field.handleChange(value.toString());
    field.handleBlur();
    onChange?.(field.name, value,"");
    setSearchTerm("");
    setIsOpen(false);
    setFilteredValues(values);
  };

  if (hidden) return null;

  const getDropdownStyle = () => {
    const rect = dropdownRef.current?.getBoundingClientRect();
    if (!rect) return {};

    return {
      position: "absolute",
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      zIndex: 9999,
    };
  };
const displayedValue = values.includes(field.state.value)
  ? field.state.value
  : "";
  console.log(displayedValue);
  
  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? "flex flex-col w-[300px] relative"}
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
        <input
          type="text"
          disabled={disabled}
          value={
            isOpen
              ? searchTerm
              : displayedValue ?? "" // show selected value when closed
          }
          placeholder={isPlaceholder?placeholder:`Enter ${label}`}
          onChange={(e) => {
            const value = e.target.value;
            setSearchTerm(value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            // Always show all values when opening dropdown
            setSearchTerm("");
            setFilteredValues(values);
            setIsOpen(true);
          }}
          className={
            styles.input ||
            "w-full h-9 px-3 py-2 pr-8 rounded-md border border-gray-300 text-sm text-gray-900 dark:text-gray-100 dark:bg-[var(--background)] focus:border-blue-400 focus:outline-none"
          }
        />

        <button
          type="button"
            disabled={disabled}
        onClick={(e) => {
    e.stopPropagation();   // prevent input focus from triggering
    const next = !isOpen;

    // toggle dropdown
    setIsOpen(next);

    if (next) {
      // show all values when opening
      setSearchTerm("");
      setFilteredValues(values);
    }
  }}
  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 focus:outline-none"
>
        
    {isOpen && !disabled ? (
  <ChevronUp className="w-4 h-4" />
) : (
  <ChevronDown className="w-4 h-4" />
)}
        </button>

        {/* 🔥 PORTAL DROPDOWN */}
        {isOpen &&
          ReactDOM.createPortal(
            <ul
              ref={portalRef}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-700 max-h-40 overflow-y-auto shadow-md rounded-md mt-1"
              style={getDropdownStyle()}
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
                <li className="px-3 py-2 text-gray-400 text-sm">
                  No results found
                </li>
              )}
            </ul>,
            document.body
          )}
      </div>

{field.state.meta.isTouched && !displayedValue &&required&& (
  <ErrorMessages errors={[` ${label} is required`]} />
)}
    </div>
  )
}
