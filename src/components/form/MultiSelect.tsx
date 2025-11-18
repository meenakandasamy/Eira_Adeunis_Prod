import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "../../hooks/app.form-context";
import { ErrorMessages } from "./errorMessage";
import { cn } from "@/lib/utils";
import ReactDOM from "react-dom";

export const MultiSelect = ({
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

  const inputWrapperRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const field = useFieldContext<Array<string>>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const getName = (value: string) => value.split("--")[0];

  /* ---------------- FILTER ---------------- */
  useEffect(() => {
    if (!search.trim()) setFiltered(options);
    else {
      const lower = search.toLowerCase();
      setFiltered(options.filter((opt) => getName(opt).toLowerCase().includes(lower)));
    }
  }, [search, options]);

  /* ---------------- CLOSE ON OUTSIDE CLICK ---------------- */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        inputWrapperRef.current?.contains(e.target as Node) ||
        dropdownRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ---------------- SELECT / UNSELECT ---------------- */
  const toggleOption = (option: string) => {
    let updated;

    if (selected.includes(option)) {
      updated = selected.filter((v) => v !== option);
    } else {
      updated = [...selected, option];
    }

    onChange(updated);
    field.handleChange(updated);
  };

  const displayText =
    selected.length > 0 ? selected.map(getName).join(", ") : "";

  /* ---------------- DROPDOWN POSITIONING ---------------- */
  const getPortalStyle = () => {
    const rect = inputWrapperRef.current?.getBoundingClientRect();
    if (!rect) return {};

    return {
      position: "absolute",
      top: rect.bottom + window.scrollY,
      left: rect.left + window.scrollX,
      width: rect.width,
      zIndex: 9999,
    };
  };

  return (
    <div className="w-full">
      <label className={cn("text-sm font-medium text-gray-700", styles?.label)}>
        {label}
        {required && <span className=" text-red-400 "> *</span>}
      </label>

      {/* INPUT WRAPPER */}
      <div
        ref={inputWrapperRef}
        className={cn(
          "w-full border rounded-md h-9 px-3 py-2 flex items-center justify-between bg-white cursor-text",
          disabled && "bg-gray-100 opacity-60 cursor-not-allowed"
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
          className={cn(
            "w-full outline-none bg-transparent placeholder-gray-400",
            selected.length > 0 && " text-gray-900  placeholder-gray-900 " // 🔥 SELECTED SHOW IN RED
          )}
        />

        <ChevronDown className="ml-2 h-4 w-4 text-gray-500" />
      </div>

      {/* ---------------- DROPDOWN PORTAL ---------------- */}
      {open &&
        ReactDOM.createPortal(
          <div
            ref={dropdownRef}
            style={getPortalStyle()}
            className="bg-white border rounded-md shadow-md max-h-48 overflow-y-auto"
          >
            {filtered.length > 0 ? (
              filtered.map((opt) => (
                <div
                  key={opt}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => toggleOption(opt)}
                  className={cn(
                    "flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-100 text-sm",
                    selected.includes(opt) && "bg-gray-50"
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

                  {getName(opt)}
                </div>
              ))
            ) : (
              <div className="px-3 py-2 text-sm text-gray-400">
                No results found
              </div>
            )}
          </div>,
          document.body
        )}

      {/* ERRORS */}
      {field.state.meta.isTouched && field.state.value.length === 0 && (
        <ErrorMessages errors={errors} />
      )}
    </div>
  );
};
