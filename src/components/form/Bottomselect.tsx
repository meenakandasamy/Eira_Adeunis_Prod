import React, { useEffect, useState, useRef } from 'react';
import { useStore } from '@tanstack/react-form';
import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
import { ChevronDown, ChevronUp } from 'lucide-react'; // ✅ icons from lucide-react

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

  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered list based on search input
  const filteredValues = values.filter((v) =>
    v.toString().toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Auto-select if only one option
  useEffect(() => {
    if (values.length === 1 && field.state.value !== values[0]) {
      field.handleChange(values[0]);
      onChange?.(field.name, values[0]);
    }
  }, [values, field, onChange]);

  const handleSelect = (value: any) => {
    field.handleChange(value);
    onChange?.(field.name, value);
    setIsOpen(false);
  };

  return (
    <div
      ref={dropdownRef}
      className={styles?.wrapper ?? 'flex flex-col w-[500px] relative'}
    >
      <label
        htmlFor={label}
        className={styles?.label ?? 'text-sm font-medium text-gray-700 mb-1'}
      >
        {label}
      </label>

      <div className="relative">
        {/* Input that opens dropdown */}
        <input
          type="text"
          disabled={disabled}
          value={isOpen ? searchTerm : field.state.value || ''}
          placeholder={label ? `Select ${label}` : 'Select an option'}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="w-full h-10 px-3 py-2  gap-4 pr-10 border-0 border-b-2 border-gray-300 focus:border-blue-400 focus:outline-none"
        />

        {/* Dropdown toggle icon */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 focus:outline-none"
        >
          {isOpen ? (
            <ChevronUp className="w-5 h-5" />
          ) : (
            <ChevronDown className="w-5 h-5" />
          )}
        </button>

        {/* Dropdown List */}
        {isOpen && (
          <ul className="absolute z-10 bg-white border border-gray-200 w-full max-h-40 overflow-y-auto shadow-md rounded-md mt-1">
            {filteredValues.length > 0 ? (
              filteredValues.map((val) => (
                <li
                  key={val}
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
