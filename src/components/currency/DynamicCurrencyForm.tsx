import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { X, Loader2 } from 'lucide-react'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import dayjs, { type Dayjs } from 'dayjs'
import { useDarkMode } from '@/hooks/useDarkMode'

interface CurrencyField {
  id: string
  costOfGrid: string
  costOfDG: string
  costOfPV: string
  gridEmissionFactor: string
  effectiveFrom: string
  effectiveTo: string
  currency: string
    status: string      

}

interface DynamicCurrencyFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: CurrencyField[]) => void
  editMode?: boolean
  initialData?: CurrencyField[]
  siteName: string
}

export const DynamicCurrencyForm = ({
  isOpen,
  onClose,
  onSubmit,
  editMode = false,
  initialData = [],
  siteName,
}: DynamicCurrencyFormProps) => {
  const [fields, setFields] = useState<CurrencyField[]>([])
  const [, setDateRanges] = useState<Array<{ from: string; to: string }>>([])
  const [dateErrors, setDateErrors] = useState<Record<string, boolean>>({})
  const [existingDates, setExistingDates] = useState<Array<{ from: string; to: string }>>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { darkMode } = useDarkMode()

  useEffect(() => {
    if (editMode && initialData.length > 0) {
      setFields(initialData)
      setDateRanges(initialData.map((f) => ({ from: f.effectiveFrom, to: f.effectiveTo })))

      const existingDateRanges = initialData.map((f) => ({
        from: f.effectiveFrom,
        to: f.effectiveTo,
      }))
      setExistingDates(existingDateRanges)
    } else {
      const newField: CurrencyField = {
        id: Date.now().toString(),
        costOfGrid: '',
        costOfDG: '',
        costOfPV: '',
        gridEmissionFactor: '',
        effectiveFrom: '',
        effectiveTo: '',
        currency: 'USD',
         status: 'Active', 
      }
      setFields([newField])
      setDateRanges([])
      setDateErrors({})
    }
  }, [editMode, initialData, isOpen, siteName])

  const addField = () => {
    const newField: CurrencyField = {
      id: Date.now().toString(),
      costOfGrid: '',
      costOfDG: '',
      costOfPV: '',
      gridEmissionFactor: '',
      effectiveFrom: '',
      effectiveTo: '',
      currency: 'USD',
    }
    setFields((prev) => [...prev, newField])
  }

  const getPickerValue = (value: string): Dayjs | null => {
    if (!value) return null
    const parsed = dayjs(value)
    return parsed.isValid() ? parsed : null
  }

  const formatPickerValue = (value: Dayjs | null): string => {
    if (!value) return ''
    const normalized = value.startOf('day')
    return normalized.isValid() ? normalized.format('YYYY-MM-DD') : ''
  }

  const removeField = (id: string) => {
    if (fields.length <= 1) return
    setFields((prev) => prev.filter((f) => f.id !== id))
  }

  const updateField = (id: string, field: keyof CurrencyField, value: string) => {
    setFields((prev) => {
      const updatedFields = prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))

      if (field === 'effectiveFrom' || field === 'effectiveTo') {
        const updatedField = updatedFields.find((f) => f.id === id)
        if (!updatedField) return updatedFields

        const newFrom = updatedField.effectiveFrom
        const newTo = updatedField.effectiveTo

        if (newFrom && newTo) {
          const fromDate = new Date(newFrom)
          const toDate = new Date(newTo)

          if (fromDate > toDate) {
            toast.error('Effective From date must be before Effective To date')
            setDateErrors((prevErrors) => ({ ...prevErrors, [id]: true }))
            return updatedFields
          }

          const hasConflict = updatedFields.some((f) => {
            if (f.id === id || !f.effectiveFrom || !f.effectiveTo) return false
            const rangeFrom = new Date(f.effectiveFrom)
            const rangeTo = new Date(f.effectiveTo)

            return (
              (fromDate >= rangeFrom && fromDate <= rangeTo) ||
              (toDate >= rangeFrom && toDate <= rangeTo) ||
              (fromDate <= rangeFrom && toDate >= rangeTo)
            )
          })

          const hasExistingConflict = existingDates.some((dateRange) => {
            if (!dateRange.from || !dateRange.to) return false

            const rangeFrom = new Date(dateRange.from)
            const rangeTo = new Date(dateRange.to)

            return (
              (fromDate >= rangeFrom && fromDate <= rangeTo) ||
              (toDate >= rangeFrom && toDate <= rangeTo) ||
              (fromDate <= rangeFrom && toDate >= rangeTo)
            )
          })

          if (hasConflict || hasExistingConflict) {
            toast.error('This date range overlaps with another record. Please select a different date range.')
            setDateErrors((prevErrors) => ({ ...prevErrors, [id]: true }))
          } else {
            setDateErrors((prevErrors) => ({ ...prevErrors, [id]: false }))
          }
        }
      }

      return updatedFields
    })
  }

  const handleSubmit = async () => {
    const invalidFields = fields.filter((f) => {
      const hasAtLeastOneCost =
        f.costOfGrid.trim() !== '' || f.costOfDG.trim() !== '' || f.costOfPV.trim() !== '' || f.gridEmissionFactor.trim() !== ''

      const hasRequiredFields =
        f.effectiveFrom.trim() !== '' && f.effectiveTo.trim() !== '' && f.currency.trim() !== ''

      return !hasAtLeastOneCost || !hasRequiredFields
    })

    if (invalidFields.length > 0) {
      if (
        invalidFields.some(
          (f) =>
            f.costOfGrid.trim() === '' &&
            f.costOfDG.trim() === '' &&
            f.costOfPV.trim() === '' &&
            f.gridEmissionFactor.trim() === '',
        )
      ) {
        toast.error('Please enter at least one value: Grid, DG, PV, or Grid Emission Factor')
      } else {
        toast.error('Please fill in all required fields (dates and currency)')
      }
      return
    }

    const hasDateOverlap = fields.some((field, index) => {
      const fromDate = new Date(field.effectiveFrom)
      const toDate = new Date(field.effectiveTo)

      const overlappingField = fields.find((otherField, otherIndex) => {
        if (index === otherIndex) return false

        const otherFromDate = new Date(otherField.effectiveFrom)
        const otherToDate = new Date(otherField.effectiveTo)

        return (
          (fromDate >= otherFromDate && fromDate <= otherToDate) ||
          (toDate >= otherFromDate && toDate <= otherToDate) ||
          (otherFromDate >= fromDate && otherFromDate <= toDate)
        )
      })

      if (overlappingField) {
        toast.error(`Date range ${field.effectiveFrom} to ${field.effectiveTo} overlaps with another entry`, {
          style: { border: '1px solid red', borderRadius: '4px' },
        })

        setDateErrors((prevErrors) => ({
          ...prevErrors,
          [field.id]: true,
        }))

        return true
      }

      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        return false
      }

      if (fromDate > toDate) {
        toast.error('Effective From date must be before Effective To date')
        return true
      }

      return false
    })

    if (hasDateOverlap) {
      return
    }

    const processedFields = fields.map((f) => ({
      ...f,
      costOfGrid: f.costOfGrid.trim() === '' ? '-' : f.costOfGrid,
      costOfDG: f.costOfDG.trim() === '' ? '-' : f.costOfDG,
      costOfPV: f.costOfPV.trim() === '' ? '-' : f.costOfPV,
    }))

    setIsSubmitting(true)
    try {
      await Promise.resolve(onSubmit(processedFields))
    } catch (error) {
      console.error('Error submitting currency data:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Modal
        open={isOpen}
        onClose={onClose}
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-sm font-bold text-center text-black dark:text-white w-full">
              {editMode ? 'Update Currency Data Details' : 'Create New Currency Data'}
            </h2>

            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="border-t border-gray-300 dark:border-gray-600 pt-4 mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Site Name
            </label>
            <input
              type="text"
              value={siteName}
              disabled
              className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent"
            />
          </div>

          <div className="space-y-6 border-b border-gray-300 dark:border-gray-600 pb-6">
            {fields.map((field) => (
              <div key={field.id} className="py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Cost of Grid
                    </label>
                    <input
                      type="number"
                      placeholder="E.g: 23.12"
                      value={field.costOfGrid}
                      onChange={(e) => updateField(field.id, 'costOfGrid', e.target.value)}
                      className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Cost of DG
                    </label>
                    <input
                      type="number"
                      placeholder="E.g: 23.12"
                      value={field.costOfDG}
                      onChange={(e) => updateField(field.id, 'costOfDG', e.target.value)}
                      className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Cost of PV
                    </label>
                    <input
                      type="number"
                      placeholder="E.g: 23.12"
                      value={field.costOfPV}
                      onChange={(e) => updateField(field.id, 'costOfPV', e.target.value)}
                      className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Grid Emission Factor
                    </label>
                    <input
                      type="number"
                      placeholder="E.g: 0.85"
                      value={field.gridEmissionFactor}
                      onChange={(e) => updateField(field.id, 'gridEmissionFactor', e.target.value)}
                      className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      min="0"
                      step="0.01"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Effective From <span className="text-red-500">*</span>
                    </label>
                    <DatePicker
                      value={getPickerValue(field.effectiveFrom)}
                      onChange={(newValue) =>
                        updateField(field.id, 'effectiveFrom', formatPickerValue(newValue))
                      }
                      format="DD-MM-YYYY"
                      views={['year', 'month', 'day']}
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                          error: Boolean(dateErrors[field.id]),
                          helperText: dateErrors[field.id]
                            ? 'Date overlaps with another entry'
                            : undefined,
                          sx: darkMode ? {
                            backgroundColor: 'transparent',
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: 'transparent',
                              color: '#f3f4f6',
                              '& fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.23)',
                              },
                              '&:hover fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.5)',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.7)',
                              },
                            },
                            '& .MuiInputBase-input': {
                              color: '#f3f4f6',
                            },
                            '& .MuiFormHelperText-root': {
                              color: 'rgba(255, 255, 255, 0.7)',
                            },
                          } : {},
                        },
                        popper: {
                          sx: darkMode ? {
                            '& .MuiPaper-root': {
                              backgroundColor: '#1f2937',
                              color: '#f3f4f6',
                              '& .MuiPickersDay-root': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                                '&:hover': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                },
                              },
                              '& .MuiPickersCalendarHeader-root': {
                                color: '#f3f4f6',
                              },
                              '& .MuiPickersArrowSwitcher-button': {
                                color: '#f3f4f6',
                              },
                              '& .MuiDayCalendar-weekContainer': {
                                color: '#f3f4f6',
                              },
                              '& .MuiPickersYear-yearButton': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                              },
                              '& .MuiPickersMonth-monthButton': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                              },
                            },
                          } : {},
                        },
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Effective To <span className="text-red-500">*</span>
                    </label>
                    <DatePicker
                      value={getPickerValue(field.effectiveTo)}
                      onChange={(newValue) =>
                        updateField(field.id, 'effectiveTo', formatPickerValue(newValue))
                      }
                      format="DD-MM-YYYY"
                      views={['year', 'month', 'day']}
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                          error: Boolean(dateErrors[field.id]),
                          helperText: dateErrors[field.id]
                            ? 'Date overlaps with another entry'
                            : undefined,
                          sx: darkMode ? {
                            backgroundColor: 'transparent',
                            '& .MuiOutlinedInput-root': {
                              backgroundColor: 'transparent',
                              color: '#f3f4f6',
                              '& fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.23)',
                              },
                              '&:hover fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.5)',
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: 'rgba(255, 255, 255, 0.7)',
                              },
                            },
                            '& .MuiInputBase-input': {
                              color: '#f3f4f6',
                            },
                            '& .MuiFormHelperText-root': {
                              color: 'rgba(255, 255, 255, 0.7)',
                            },
                          } : {},
                        },
                        popper: {
                          sx: darkMode ? {
                            '& .MuiPaper-root': {
                              backgroundColor: '#1f2937',
                              color: '#f3f4f6',
                              '& .MuiPickersDay-root': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                                '&:hover': {
                                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                },
                              },
                              '& .MuiPickersCalendarHeader-root': {
                                color: '#f3f4f6',
                              },
                              '& .MuiPickersArrowSwitcher-button': {
                                color: '#f3f4f6',
                              },
                              '& .MuiDayCalendar-weekContainer': {
                                color: '#f3f4f6',
                              },
                              '& .MuiPickersYear-yearButton': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                              },
                              '& .MuiPickersMonth-monthButton': {
                                color: '#f3f4f6',
                                '&.Mui-selected': {
                                  backgroundColor: '#3b82f6',
                                  color: '#ffffff',
                                },
                              },
                            },
                          } : {},
                        },
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
                      Currency <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={field.currency}
                      onChange={(e) => updateField(field.id, 'currency', e.target.value)}
                      className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="INR">INR</option>
                      <option value="GBP">GBP</option>
                    </select>
                  </div>
                 <div>
  <label className="block text-sm font-medium text-[#79808f] dark:text-gray-300 mb-1">
    Status <span className="text-red-500">*</span>
  </label>
  <select
    value={field.status}
    onChange={(e) => updateField(field.id, 'status', e.target.value)}
    className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
  >
    <option value="Active">Active</option>
    <option value="Inactive">Inactive</option>
  </select>
</div>

                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end items-center mt-6">
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={onClose}
                disabled={isSubmitting}
                className="bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-2 rounded transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span className="flex items-center justify-center gap-2">
                  {/* {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />} */}
                  <span>
                    {isSubmitting
                      ? editMode
                        ? 'Updating...'
                        : 'Submitting...'
                      : editMode
                      ? 'Update'
                      : 'Submit'}
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </LocalizationProvider>
  )
}