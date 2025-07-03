import React from 'react';
import { useStore } from '@tanstack/react-form';

import { useFieldContext } from '../../hooks/app.form-context';
import { ErrorMessages } from './errorMessage';
import { Input } from '@/components/ui/input';
import { base64FromFiles } from '@/base64converter';
export default function MultiPdfUploader({
  label,
  styles,
  placeholder,
  type,
  onChange,
}: {
  label: string;
  styles?: any;
  type?: string;
  placeholder?: string;
  onChange: (name: string, value: any) => void;
}) {
  const field = useFieldContext<string>();
  const errors = useStore(field.store, (state) => state.meta.errors);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      const pdfFiles = Array.from(selectedFiles);
      const filesWithBase64 = await base64FromFiles(pdfFiles);
      onChange(field.name, filesWithBase64);
    }
  };

  return (
    <div className="space-y-4 w-full max-w-sm">
      <label
        htmlFor={label}
        className={styles?.label ?? 'text-sm font-medium text-gray-600'}
      >
        {label}
      </label>
      <Input
        id="pdf-upload"
        type={type}
        accept=".pdf,application/pdf,.xlsx"
        multiple
        onChange={handleChange}
        className="cursor-pointer"
        placeholder={placeholder}
      />
      {field.state.meta.isTouched && <ErrorMessages errors={errors} />}
    </div>
  );
}
