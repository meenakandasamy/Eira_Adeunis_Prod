import React from "react";

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  checked: boolean; // fully controlled
  onChange: (checked: boolean) => void; // callback returns boolean
}

export const Checkbox: React.FC<CheckboxProps> = ({
  label,
  checked,
  onChange,
  ...props
}) => {
  return (
    <label className="inline-flex items-center space-x-2 cursor-pointer select-none">
      <input
        type="checkbox"
        className="peer sr-only" // hidden visually, but still interactive
        checked={checked}
        onChange={(e) => onChange(e.target.checked)} // ✅ sync checked state
        {...props}
      />
      <span
        className="
          w-5 h-5 flex items-center justify-center rounded-md border 
          border-gray-400 bg-white 
          peer-checked:bg-blue-500 peer-checked:border-blue-500
          peer-focus:ring-2 peer-focus:ring-blue-300
          transition-colors duration-200
        "
      >
        {/* Check icon */}
        <svg
          className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-200"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      </span>
      {label && <span className="text-gray-700">{label}</span>}
    </label>
  );
};
