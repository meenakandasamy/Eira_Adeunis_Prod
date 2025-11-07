import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { X, Plus } from 'lucide-react'

interface CurrencyField {
  id: string
  costOfGrid: string
  costOfDG: string
  costOfPV: string
  gridEmissionFactor: string
  effectiveFrom: string
  effectiveTo: string
  currency: string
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
  siteName
}: DynamicCurrencyFormProps) => {
  const [fields, setFields] = useState<CurrencyField[]>([])
  const [dateRanges, setDateRanges] = useState<Array<{from: string, to: string}>>([])
  const [dateErrors, setDateErrors] = useState<Record<string, boolean>>({})
  const [existingDates, setExistingDates] = useState<Array<{from: string, to: string}>>([])

  useEffect(() => {
  if (editMode && initialData.length > 0) {
    setFields(initialData)
    setDateRanges(initialData.map(f => ({from: f.effectiveFrom, to: f.effectiveTo})))
    
    // Store existing dates for validation
    const existingDateRanges = initialData.map(f => ({
      from: f.effectiveFrom,
      to: f.effectiveTo
    }));
    setExistingDates(existingDateRanges);
  } else {
    // Reset fields whenever the modal opens
    const newField: CurrencyField = {
      id: Date.now().toString(),
      costOfGrid: '',
      costOfDG: '',
      costOfPV: '',
      gridEmissionFactor: '',
      effectiveFrom: '',
      effectiveTo: '',
      currency: 'USD'
    }
    setFields([newField])
    setDateRanges([])
    setDateErrors({})
  }
}, [editMode, initialData, isOpen, siteName]) // add siteName as dependency

  const addField = () => {
    const newField: CurrencyField = {
      id: Date.now().toString(),
      costOfGrid: '',
      costOfDG: '',
      costOfPV: '',
      gridEmissionFactor: '',
      effectiveFrom: '',
      effectiveTo: '',
      currency: 'USD'
    }
    setFields([...fields, newField])
  }

  const removeField = (id: string) => {
    if (fields.length > 1) {
      const updatedFields = fields.filter(f => f.id !== id)
      setFields(updatedFields)
      
      // Update date ranges
      const removedField = fields.find(f => f.id === id)
      if (removedField) {
        setDateRanges(prev => prev.filter(r => 
          !(r.from === removedField.effectiveFrom && r.to === removedField.effectiveTo)
        ))
      }
    }
  }

const updateField = (id: string, field: keyof CurrencyField, value: string) => {
    console.log(`Updating field ${field} of id ${id} to value:`, value)

  setFields(prev => {
    const updatedFields = prev.map(f => {
      if (f.id === id) {
        return { ...f, [field]: value };
      }
      return f;
    });
    
    // Check for date conflicts after updating the field
    if (field === 'effectiveFrom' || field === 'effectiveTo') {
      const updatedField = updatedFields.find(f => f.id === id);
      if (updatedField) {
        const newFrom = updatedField.effectiveFrom;
        const newTo = updatedField.effectiveTo;
        
        if (newFrom && newTo) {
          // Check if from date is after to date
          const fromDate = new Date(newFrom);
          const toDate = new Date(newTo);
          
          if (fromDate > toDate) {
            toast.error('Effective From date must be before Effective To date');
            setDateErrors(prev => ({ ...prev, [id]: true }));
          } else {
            // Check for overlaps with other fields
            const otherFields = updatedFields.filter(f => f.id !== id);
            const hasConflict = otherFields.some(f => {
              if (!f.effectiveFrom || !f.effectiveTo) return false;
              
              const rangeFrom = new Date(f.effectiveFrom);
              const rangeTo = new Date(f.effectiveTo);
              
              return (
                (fromDate >= rangeFrom && fromDate <= rangeTo) ||
                (toDate >= rangeFrom && toDate <= rangeTo) ||
                (fromDate <= rangeFrom && toDate >= rangeTo)
              );
            });
            
            // Check for overlaps with existing dates in the database
            const hasExistingConflict = existingDates.some(dateRange => {
              if (!dateRange.from || !dateRange.to) return false;
              
              // Skip if it's the same date range being edited
              const currentField = prev.find(f => f.id === id);
              if (currentField && 
                  currentField.effectiveFrom === dateRange.from && 
                  currentField.effectiveTo === dateRange.to) {
                return false;
              }
              
              const rangeFrom = new Date(dateRange.from);
              const rangeTo = new Date(dateRange.to);
              
              return (
                (fromDate >= rangeFrom && fromDate <= rangeTo) ||
                (toDate >= rangeFrom && toDate <= rangeTo) ||
                (fromDate <= rangeFrom && toDate >= rangeTo)
              );
            });
            
            if (hasConflict || hasExistingConflict) {
              toast.error('This date range overlaps with another record. Please select a different date range.');
              setDateErrors(prev => ({ ...prev, [id]: true }));
            } else {
              setDateErrors(prev => ({ ...prev, [id]: false }));
            }
          }
        }
      }
    }
    
    return updatedFields;
  })
}


  const handleSubmit = () => {
      console.log('Submitting fields:', fields)

    // Validate fields
    const invalidFields = fields.filter(f => {
      // At least one of grid, dg, pv must be filled
      const hasAtLeastOneCost = 
        f.costOfGrid.trim() !== '' || 
        f.costOfDG.trim() !== '' || 
        f.costOfPV.trim() !== '';
      
      // Dates and currency are still required
      const hasRequiredFields = 
        f.effectiveFrom.trim() !== '' && 
        f.effectiveTo.trim() !== '' && 
        f.currency.trim() !== '';
      
      return !hasAtLeastOneCost || !hasRequiredFields;
    });
    
    if (invalidFields.length > 0) {
      console.error('Invalid fields detected!', invalidFields);
      
      if (invalidFields.some(f => 
        f.costOfGrid.trim() === '' && 
        f.costOfDG.trim() === '' && 
        f.costOfPV.trim() === '')) {
        toast.error('At least one cost field (Grid, DG, or PV) must be filled');
      } else {
        toast.error('Please fill in all required fields (dates and currency)');
      }
      return;
    }

    // Check for date overlaps in the database
    const hasDateOverlap = fields.some((field, index) => {
      // Check if this date range already exists in the database
      const fromDate = new Date(field.effectiveFrom);
      const toDate = new Date(field.effectiveTo);
      
      // Check for overlaps with other fields
      const overlappingField = fields.find((otherField, otherIndex) => {
        if (index === otherIndex) return false; // Skip comparing with itself
        
        const otherFromDate = new Date(otherField.effectiveFrom);
        const otherToDate = new Date(otherField.effectiveTo);
        
        // Check if date ranges overlap
        return (
          (fromDate >= otherFromDate && fromDate <= otherToDate) ||
          (toDate >= otherFromDate && toDate <= otherToDate) ||
          (otherFromDate >= fromDate && otherFromDate <= toDate)
        );
      });
      
      if (overlappingField) {
        toast.error(`Date range ${field.effectiveFrom} to ${field.effectiveTo} overlaps with another entry`, {
          style: { border: '1px solid red', borderRadius: '4px' }
        });
        
        // Highlight the field with error
        setDateErrors(prev => ({
          ...prev,
          [field.id]: true
        }));
        
        return true;
      }
      
      // If dates are invalid, show error
      if (isNaN(fromDate.getTime()) || isNaN(toDate.getTime())) {
        return false; // Will be caught by the required fields check
      }
      
      // If from date is after to date, show error
      if (fromDate > toDate) {
        toast.error('Effective From date must be before Effective To date');
        return true;
      }
      
      return false;
    });
    
    if (hasDateOverlap) {
      return;
    }

    // Process fields to replace empty cost values with "-" for display
    const processedFields = fields.map(f => ({
      ...f,
      costOfGrid: f.costOfGrid.trim() === '' ? '-' : f.costOfGrid,
      costOfDG: f.costOfDG.trim() === '' ? '-' : f.costOfDG,
      costOfPV: f.costOfPV.trim() === '' ? '-' : f.costOfPV
    }));

    onSubmit(processedFields)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return ''
    try {
      const date = new Date(dateString)
      return date.toISOString().split('T')[0]
    } catch {
      return dateString
    }
  }

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {editMode ? 'Update Currency Data Details' : 'Create New Currency Data'}
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Site Name
          </label>
          <input
            type="text"
            value={siteName}
            disabled
            className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 bg-gray-100 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>

        <div className="space-y-6">
          {fields.map((field, index) => (
            <div key={field.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">Currency Field {index + 1}</h3>
                {fields.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeField(field.id)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Effective From
                  </label>
                  <input
                    type="date"
                    value={formatDate(field.effectiveFrom)}
                    onChange={(e) => updateField(field.id, 'effectiveFrom', e.target.value)}
                    className={`w-full h-9 px-3 py-2 rounded-md border ${
                      dateErrors[field.id] 
                        ? 'border-red-500 focus:ring-red-300' 
                        : 'border-gray-300 focus:ring-blue-300'
                    } focus:outline-none focus:ring-2`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Effective To
                  </label>
                  <input
                    type="date"
                    value={formatDate(field.effectiveTo)}
                    onChange={(e) => updateField(field.id, 'effectiveTo', e.target.value)}
                    className={`w-full h-9 px-3 py-2 rounded-md border ${
                      dateErrors[field.id] 
                        ? 'border-red-500 focus:ring-red-300' 
                        : 'border-gray-300 focus:ring-blue-300'
                    } focus:outline-none focus:ring-2`}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Currency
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
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end items-center mt-6">
         

         <div className="flex justify-end gap-3 mt-6">
  <button
    onClick={onClose}
    className="bg-red-500 hover:bg-red-600 text-white font-medium px-4 py-2 rounded transition-all duration-200"
  >
    Cancel
  </button>
  <button
    onClick={handleSubmit}
    className="bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 rounded transition-all duration-200"
  >
    {editMode ? 'Update' : 'Submit'}
  </button>
</div>

        </div>
      </div>
    </Modal>
  )
}
