import { useState, useEffect } from 'react';
import { CloudUpload } from '@mui/icons-material';

interface FileUploadProps {
  label: string;
  name: string;
  value?: File | string | null;
  onChange: (name: string, value: File | null) => void;
}

export const FileUpload = ({ label, name, value, onChange }: FileUploadProps) => {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (typeof value === 'string') {
      setPreview(value); // for edit mode (existing image URL)
    } else if (value instanceof File) {
      const objectUrl = URL.createObjectURL(value);
      setPreview(objectUrl);
      return () => URL.revokeObjectURL(objectUrl);
    } else {
      setPreview(null);
    }
  }, [value]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      alert('Only JPG and PNG formats are allowed.');
      return;
    }

    if (file.size > 1024 * 1024) {
      alert('File size must be less than 1MB.');
      return;
    }

    onChange(name, file);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-500">{label}</label>
      <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 flex items-center justify-between bg-gray-50">
        <div className="flex items-center gap-3">
          <CloudUpload className="text-gray-400" />
          <div>
            <p className="text-sm font-medium text-gray-700">Select Logo</p>
            <p className="text-xs text-gray-400">JPG or PNG, file size no more than 1MB</p>
          </div>
        </div>
        <label
          htmlFor={`file-upload-${name}`}
          className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1.5 rounded cursor-pointer"
        >
          Select File
        </label>
        <input
          id={`file-upload-${name}`}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {preview && (
        <div className="mt-2">
          <img
            src={preview}
            alt="Preview"
            className="w-32 h-32 object-cover border rounded-md shadow-sm"
          />
        </div>
      )}
    </div>
  );
};
