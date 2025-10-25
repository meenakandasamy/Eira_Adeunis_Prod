import { useEffect, useState } from 'react';
import { useFieldContext } from '../../hooks/app.form-context';
import { Input } from '../ui/input';
import { ErrorMessages } from './errorMessage';
import { CloudUpload } from '@mui/icons-material';

export function FileUpload({
  label,
  styles,
  disabled,
  hidden,
  required = false,
  onChange,
}: {
  label: string;
  styles?: any;
  disabled?: boolean;
  required?: boolean;
  hidden?: boolean;
  onChange?: (name: string, value: File | null) => void;
}) {
  const field = useFieldContext<File | string | null>();
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  // const errors = field.state.meta.errors;

  // 👇 if there's already a value (like an image URL), show it initially
  useEffect(() => {
    if (field.state.value && typeof field.state.value === 'string') {
      setPreview(field.state.value);
    }
  }, [field.state.value]);

  if (hidden) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);

    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    } else {
      setPreview(null);
    }

    field.handleChange(selectedFile);
    field.handleBlur();
    onChange?.(field.name, selectedFile);
  };

  return (
    <div className={styles?.wrapper ?? 'flex flex-col gap-1 w-[300px]'}>
      <label
        htmlFor={label}
        className={styles?.label ?? 'text-sm font-medium text-gray-700 dark:text-gray-300'}
      >
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>

      <label
        className={`flex items-center justify-center w-full h-32 border-2 border-dashed rounded-md cursor-pointer
          ${disabled ? 'opacity-50 pointer-events-none' : 'hover:border-blue-400'} 
          bg-white dark:bg-zinc-800`}
      >
        <input
          type="file"
          accept="image/*"
          disabled={disabled}
          className="hidden"
          onChange={handleFileChange}
        />
        {preview ? (
          <img src={preview} alt="Preview" className="object-contain w-full h-full p-2" />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1 text-gray-500 dark:text-gray-400">
            <CloudUpload fontSize="large" />
            <span>Click or drag to upload image</span>
          </div>
        )}
      </label>

      {/* {field.state.meta.isTouched && <ErrorMessages errors={errors} />} */}
    </div>
  );
}
