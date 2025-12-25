import { useEffect, useRef, useState } from 'react'
import { useFieldContext } from '../../hooks/app.form-context'
import { useStore } from '@tanstack/react-form'
import { ErrorMessages } from './errorMessage'
import { CloudUpload, DeleteOutline } from '@mui/icons-material'
import { Button } from '../ui/button'

export function FileUpload({
  label,
  styles,
  disabled,
  hidden,
  required = false,
  onChange,
}: {
  label: string
  styles?: any
  disabled?: boolean
  required?: boolean
  hidden?: boolean
  onChange?: (name: string, value: File | null) => void
}) {
  const field = useFieldContext<File | string | null>()
  const [preview, setPreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const errors = useStore(field.store, (state) => state.meta.errors)
  console.log(preview)

  useEffect(() => {
    if (field.state.value && typeof field.state.value === 'string') {
      setPreview(field.state.value)
    }
  }, [field.state.value])

  if (hidden) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null

    // If user clicked cancel → DO NOT change preview or file
    if (!selectedFile) {
      return // <-- This keeps old preview & old file
    }

    setFile(selectedFile)

    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(selectedFile)

    field.handleChange(selectedFile)
    onChange?.(field.name, selectedFile)
  }

  const handleButtonClick = () => {
    if (!disabled) {
      inputRef.current?.click()
    }
  }

  const handleRemove = () => {
    setFile(null)
    setPreview(null)
    field.handleChange(null)
    onChange?.(field.name, null)
    if (inputRef.current) inputRef.current.value = '' // reset file input
  }

  return (
    <div className={styles?.wrapper ?? 'flex flex-col gap-2 w-[350px]'}>
      <label
        className={
          styles?.label ??
          'text-sm font-medium text-gray-700 dark:text-gray-300'
        }
      >
        {label}
        {required && <span className="text-red-400"> *</span>}
      </label>

      <div
        className={`flex items-center justify-between border-2 border-dashed rounded-md p-3 gap-4
          ${disabled ? 'opacity-50 pointer-events-none' : 'hover:border-blue-400'}
          bg-white dark:bg-zinc-800`}
      >
        {/* Left side: image preview */}
        <div className="flex-shrink-0 w-24 h-15 border rounded-md overflow-hidden bg-gray-50 dark:bg-zinc-700 flex items-center justify-center">
          {preview && preview.trim() !== '' ? (
            <img
              src={preview}
              alt="Preview"
              className="object-contain w-full h-full"
            />
          ) : (
            <CloudUpload fontSize="large" className="text-gray-400" />
          )}
        </div>

        {/* Right side: upload + remove buttons */}
        <div className="flex flex-col items-end gap-2 flex-grow justify-center">
          <input
            type="file"
            ref={inputRef}
            accept="image/*"
            disabled={disabled}
            className="hidden"
            onChange={handleFileChange}
          />

          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            className="cursor-pointer"
            onClick={handleButtonClick}
          >
            {preview ? 'Change Image' : 'Upload Image'}
          </Button>

          {preview && (
            <button
              type="button"
              onClick={handleRemove}
              className="border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]"
            >
              Remove Image
            </button>
          )}
        </div>
      </div>

      {/* Optional error display */}
      {/* {field.state.meta.isTouched && <ErrorMessages errors={errors} />} */}
    </div>
  )
}
