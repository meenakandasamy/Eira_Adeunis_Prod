import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "../../hooks/app.form-context";
import { ErrorMessages } from "./errorMessage";
import { cn } from "@/lib/utils";

interface MultiSelectProps {
  label: string;
  options: Array<string>; // "Abishek-101"
  selected: Array<string>; // store "Abishek-101"
  onChange: (selected: Array<string>) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  styles?: any;
}

export const MultiSelect: React.FC<MultiSelectProps> = ({
  label,
  options = [],
  selected = [],
  onChange,
  placeholder = "Select options...",
  disabled,
  required,
  styles = {},
}) => {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState(options);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const field = useFieldContext<Array<string>>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  // Helper: extract only the NAME part before "-"
  const getName = (value: string) => value.split("-")[0];

  /* ---------------- FILTER LOGIC ---------------- */
  useEffect(() => {
    if (!search.trim()) {
      setFiltered(options);
    } else {
      const lower = search.toLowerCase();
      setFiltered(
        options.filter((opt) =>
          getName(opt).toLowerCase().includes(lower)
        )
      );
    }
  }, [search, options]);

  /* ---------------- CLICK OUTSIDE ---------------- */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  /* ---------------- SELECT / UNSELECT ---------------- */
  const toggleOption = (option: string) => {
    let updated: string[];

    if (selected.includes(option)) {
      updated = selected.filter((v) => v !== option);
    } else {
      updated = [...selected, option];
    }

    onChange(updated);
    field.handleChange(updated);
  };

  // Display text → show only names
  const displayText =
    selected.length > 0 ? selected.map(getName).join(", ") : "";

  return (
    <div className="relative w-full" ref={wrapperRef}>
      <label
        htmlFor={label}
        className={cn("text-sm font-medium text-gray-700", styles?.label)}
      >
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>

      {/* Input Box */}
      <div
        className={cn(
          "w-full border rounded-md px-3 py-2 flex items-center justify-between bg-white cursor-text",
          disabled && "bg-gray-100 cursor-not-allowed opacity-60",
          styles?.inputWrapper
        )}
        onClick={() => !disabled && setOpen(true)}
      >
        <input
          type="text"
          value={search}
          placeholder={displayText || placeholder}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => setOpen(true)}
          disabled={disabled}
          className="w-full outline-none bg-transparent text-gray-700 placeholder-gray-400"
        />

        <ChevronDown className="ml-2 h-4 w-4 text-gray-500" />
      </div>

      {/* Dropdown List */}
      {open && (
        <div className="absolute z-50 w-full mt-1 bg-white border rounded-md shadow-md max-h-48 overflow-y-auto">
          {filtered.length > 0 ? (
            filtered.map((opt) => (
              <div
                key={opt}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => toggleOption(opt)}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-100 text-sm text-gray-700",
                  selected.includes(opt) && "bg-gray-50 font-medium"
                )}
              >
                <div
                  className={cn(
                    "h-4 w-4 border rounded-sm flex items-center justify-center",
                    selected.includes(opt)
                      ? "bg-primary text-white border-primary"
                      : "border-gray-300"
                  )}
                >
                  {selected.includes(opt) && <Check className="h-3 w-3" />}
                </div>

                {/* Show only the NAME */}
                {getName(opt)}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-gray-400">
              No results found
            </div>
          )}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {field.state.meta.isTouched && selected.length === 0 && (
        <ErrorMessages errors={errors} />
      )}
    </div>
  );
};
