export function validationSchema(field: {
  label: string;
  name: string;
  disabled?: boolean;
    required?: boolean 
}) {
  return {
    onBlur: ({ value }: { value: string }) => {
      if (field.disabled) return null; // ✅ Skip validation if field is disabled
            console.log(`Validating field: ${field.name}, value:`, value);


      const trimmedValue = typeof value !== 'string' ? value : value.trim();

      if (field.required &&!trimmedValue && typeof value === 'string') {
        return `${field.label || field.name} is required`;
      }

      if (field.name === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmedValue)) {
          return 'Please enter a valid email address';
        }
      }
 // ✅ Mobile validation — only if not empty
  if (field.name === "mobileNumber" && trimmedValue) {
  const mobileRegex =
    /^((\+?\d{1,3}\s?)?\d{10})(\s*,\s*(\+?\d{1,3}\s?)?\d{10})*$/;

  if (!mobileRegex.test(trimmedValue)) {
    return "Please enter valid 10-digit mobile numbers separated by commas";
  }
}


      return null;
    },
  };
}
