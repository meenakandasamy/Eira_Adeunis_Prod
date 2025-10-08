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

  useEffect(() => {
    if (editMode && initialData.length > 0) {
      setFields(initialData)
      setDateRanges(initialData.map(f => ({from: f.effectiveFrom, to: f.effectiveTo})))
    } else {
      // Initialize with one empty field
      const newField: CurrencyField = {
        id: Date.now().toString(),
        costOfGrid: '',
        costOfDG: '',
        costOfPV: '',
        effectiveFrom: '',
        effectiveTo: '',
        currency: 'USD'
      }
      setFields([newField])
      setDateRanges([])
    }
  }, [editMode, initialData, isOpen])

  const addField = () => {
    const newField: CurrencyField = {
      id: Date.now().toString(),
      costOfGrid: '',
      costOfDG: '',
      costOfPV: '',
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
    setFields(prev => prev.map(f => {
      if (f.id === id) {
        const updated = { ...f, [field]: value }
        
        // Check for date conflicts
        if (field === 'effectiveFrom' || field === 'effectiveTo') {
          const otherRanges = dateRanges.filter(r => 
            !(r.from === f.effectiveFrom && r.to === f.effectiveTo)
          )
          
          const newFrom = field === 'effectiveFrom' ? value : updated.effectiveFrom
          const newTo = field === 'effectiveTo' ? value : updated.effectiveTo
          
          if (newFrom && newTo) {
            const hasConflict = otherRanges.some(range => {
              const fromDate = new Date(newFrom)
              const toDate = new Date(newTo)
              const rangeFrom = new Date(range.from)
              const rangeTo = new Date(range.to)
              
              return (
                (fromDate >= rangeFrom && fromDate <= rangeTo) ||
                (toDate >= rangeFrom && toDate <= rangeTo) ||
                (fromDate <= rangeFrom && toDate >= rangeTo)
              )
            })
            
            if (hasConflict) {
              toast.error('This date range overlaps with another field. Please select a different date range.')
              return f
            }
          }
        }
        
        return updated
      }
      return f
    }))

    // Update date ranges when dates change
    if (field === 'effectiveFrom' || field === 'effectiveTo') {
      const fieldData = fields.find(f => f.id === id)
      if (fieldData) {
        const newFrom = field === 'effectiveFrom' ? value : fieldData.effectiveFrom
        const newTo = field === 'effectiveTo' ? value : fieldData.effectiveTo
        
        if (newFrom && newTo) {
          setDateRanges(prev => {
            const filtered = prev.filter(r => 
              !(r.from === fieldData.effectiveFrom && r.to === fieldData.effectiveTo)
            )
            return [...filtered, {from: newFrom, to: newTo}]
          })
        }
      }
    }
  }

  const handleSubmit = () => {
    // Validate all fields
    const hasEmptyFields = fields.some(f => 
      !f.costOfGrid || !f.costOfDG || !f.costOfPV || !f.effectiveFrom || !f.effectiveTo || !f.currency
    )
    
    if (hasEmptyFields) {
      toast.error('Please fill in all fields')
      return
    }

    onSubmit(fields)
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
            {editMode ? 'Edit Currency Data' : 'Add Currency Data'}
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

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                    className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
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
                    className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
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

        <div className="flex justify-between items-center mt-6">
          <Button
            variant="outline"
            onClick={addField}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Field
          </Button>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {editMode ? 'Update' : 'Submit'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
