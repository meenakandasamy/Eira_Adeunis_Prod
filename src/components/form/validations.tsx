import type { Field } from '@/types/form';

export function validationSchema(field: Field) {
  const validators: Record<string, any> = {};

  validators.onBlur = ({ value }: { value: any }) => {
    if (field.disabled) return null;

    /* ------------------ EMPTY CHECK ------------------ */
    let isEmpty = false;

    if (typeof value === "string") {
      isEmpty = value.trim() === "";
    } else if (value === null || value === undefined) {
      isEmpty = true;
    } else if (Array.isArray(value)) {
      isEmpty = value.length === 0;
    } else if (typeof value === "number") {
      isEmpty = isNaN(value);
    }

    const trimmedValue =
      typeof value === "string" ? value.trim() : value;

    /* ------------------ REQUIRED CHECK ------------------ */
    if (field.required && isEmpty) {
      return `${field.label?.replace(/\s*\([^)]*\)/g, "").trim() || field.name
        } is required`;
    }

    /* ------------------ NUMBER VALIDATION ------------------ */
    if (
      field.type === "number" &&
      !isEmpty &&
      Number(value) <= 0 &&
      (field.name === "povalueExcludeGst" || field.name === "costing")
    ) {
      return `${field.label || field.name} must be greater than 0`;
    }

    /* ------------------ EMAIL VALIDATION ------------------ */
      if (field.name === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedValue)) {
          return 'Please enter a valid email address';
        }
      }

    /* ------------------ MOBILE VALIDATION ------------------ */
    if (field.name === "mobileNumber" && trimmedValue) {
      const mobileRegex =
        /^((\+?\d{1,3}\s?)?\d{10})(\s*,\s*(\+?\d{1,3}\s?)?\d{10})*$/;

      if (!mobileRegex.test(trimmedValue)) {
        return "Please enter valid 10-digit mobile numbers separated by commas";
      }
    }

    /* ------------------ PAN VALIDATION ------------------ */
    if (field.name === "panNo" && !isEmpty) {
      const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
      if (!panRegex.test(trimmedValue)) {
        return "Please enter a valid PAN number";
      }
    }

    /* ------------------ GST VALIDATION ------------------ */
    if (field.name === "gstNo" && !isEmpty) {
      const gstRegex =
        /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[0-9A-Z]{1}[A-Z]{1}[0-9A-Z]{1}$/;

      if (!gstRegex.test(trimmedValue)) {
        return "Please enter a valid GST number";
      }
    }

    return null; // VALID VALUE
  };

  return validators;
}
