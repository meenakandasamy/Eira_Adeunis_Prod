import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

interface CommonSelectProps {
    label?:string,
  value: string | number;
  options: Array<string | number>;
  onChange: (value: string) => void;
  className?: string;
  placeholder?: string;
  disabled?:boolean
  labeldata?:string
}

export const CommonSelect: React.FC<CommonSelectProps> = ({
  value,
  options,
  onChange,
  className = "",
  disabled=false,
  labeldata,
  placeholder = `Enter ${labeldata}`,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) setSearchTerm("");
  }, [isOpen]);

  const filteredOptions =
    searchTerm.trim() === ""
      ? options
      : options.filter((option) =>
          option.toString().toLowerCase().includes(searchTerm.toLowerCase())
        );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const handleSelect = (val: string | number) => {
    onChange(val.toString());
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className="flex items-center border rounded px-2 py-1 bg-white dark:bg-[var(--background)] cursor-pointer"
        // onClick={() => setIsOpen(!isOpen)}
      >
        <input
          type="text"
          className="w-full outline-none bg-transparent"
          value={isOpen ? searchTerm : value}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            setIsOpen(true);
          }}
        />
{isOpen ? (
  <ChevronUp
    size={18}
    className="text-gray-500 cursor-pointer"
    onClick={(e) => {
      e.stopPropagation(); // prevents input click
      setIsOpen(false);
    }}
  />
) : (
  <ChevronDown
    size={18}
    className="text-gray-500 cursor-pointer"
    onClick={(e) => {
      e.stopPropagation(); // prevents input click
      setIsOpen(true);
    }}
  />
)}

      </div>

      {isOpen && (
        <ul
          className="
          absolute z-20 w-full max-h-78 overflow-y-auto
          mt-1 rounded-lg shadow-lg border border-gray-200
          bg-white dark:bg-gray-800
        "
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <li
                key={index}
                className="
                  px-3 py-2 
                  hover:bg-blue-100 dark:hover:bg-gray-700 
                  cursor-pointer rounded
                "
                onClick={() => handleSelect(option)}
              >
                {option}
              </li>
            ))
          ) : (
            <div className="px-3 py-2 text-gray-500">No results found</div>
          )}
        </ul>
      )}
    </div>
  );
};