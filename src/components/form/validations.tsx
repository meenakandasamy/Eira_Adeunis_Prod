export function validationSchema(field: {
  label: string;
  name: string;
  type?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  return {
    onBlur: ({ value }: { value: string | any[] }) => {
      console.log(field,"value");
      

      if (field.disabled) return null;

      const trimmedValue = typeof value === "string" ? value.trim() : value;

      // ---------------- MULTI EMAIL VALIDATION ----------------
      if (field.name === "emailId" && typeof trimmedValue === "string") {
        const emails = trimmedValue
          .split(",")
          .map((e) => e.trim())
          .filter((e) => e !== "");

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        for (const email of emails) {
          if (!emailRegex.test(email)) {
            return "Please enter valid email addresses (comma separated)";
          }
        }
      }

      // ---------------- REQUIRED VALIDATION ----------------
      if (field.required) {
        if (typeof trimmedValue === "string" && !trimmedValue) {
          return `${field.label || field.name} is required`;
        }

        if (Array.isArray(trimmedValue) && trimmedValue.length === 0) {
          return `${field.label || field.name} is required`;
        }
      }

      // ---------------- MOBILE NUMBER VALIDATION ----------------
      if (
        field.name === "mobileNo" && // <-- FIXED NAME
        typeof trimmedValue === "string" &&
        trimmedValue
      ) {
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
