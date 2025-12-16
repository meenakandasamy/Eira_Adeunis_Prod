import React from 'react'

type FileUploadProps = {
  label?: string
  onChange: (name: string, file: File | null) => void
  required?: boolean
  disabled?: boolean
  styles?: React.CSSProperties
  name?: string
}

const DocumentUpload: React.FC<FileUploadProps> = ({
  label,
  onChange,
  required,
  disabled,
  styles,
  name = 'file',
}) => {
  const [fileName, setFileName] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setFileName(file.name)
    onChange(name, file)
  }

  return (
    <div style={styles} className="w-full">
      {label && (
        <label className="block mb-1 text-sm font-medium">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}

      {/* Upload Field */}
      <div
        className={`flex items-center gap-3 rounded-lg border px-3 py-2
        ${disabled ? 'bg-gray-100' : 'bg-white'}
        `}
      >
        {/* Hidden input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
          disabled={disabled}
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Custom button */}
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
        >
          Choose File
        </button>

        {/* File name display */}
        <span className="text-sm text-gray-700 truncate">
          {fileName || 'No document selected'}
        </span>
      </div>
    </div>
  )
}

export default DocumentUpload
