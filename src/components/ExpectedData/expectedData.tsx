import { useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { Button } from '@/components/ui/button'
import { ISelect } from '@/components/common/ISelect'
import type { Field } from '@/types/form'
import { FetchSiteList } from '@/integrations/Services/commonService'


interface ExpectedDataProps extends BaseProps {}

const headCells: Array<HeadCell> = [
  { id: 'month', label: 'Month', defaultView: true, view: true, filterable: true },
  { id: 'globalHorizontal', label: 'Global Horizontal', defaultView: true, view: true, filterable: true },
  { id: 'horizontalDiffuse', label: 'Horizontal Diffuse', defaultView: true, view: true, filterable: true },
  { id: 'ambientTemperature', label: 'Ambient Temperature', defaultView: true, view: true, filterable: true },
  { id: 'globalIncident', label: 'Global Incident', defaultView: true, view: true, filterable: true },
  { id: 'effectiveGlobal', label: 'Effective Global', defaultView: true, view: true, filterable: true },
  { id: 'energyGrid', label: 'Energy Grid', defaultView: true, view: true, filterable: true },
  { id: 'performanceRatio', label: 'Performance Ratio', defaultView: true, view: true, filterable: true },
  { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
]

const defaultValues = {
  month: '',
  globalHorizontal: '',
  horizontalDiffuse: '',
  ambientTemperature: '',
  globalIncident: '',
  effectiveGlobal: '',
  energyGrid: '',
  performanceRatio: '',
}

const fields: Array<Field> = [
  {
    name: 'month',
    label: 'Month',
    type: 'text',
    placeholder: 'January',
    required: true,
  },
  {
    name: 'globalHorizontal',
    label: 'Global Horizontal',
    type: 'text',
    placeholder: '4.5',
    required: true,
  },
  {
    name: 'horizontalDiffuse',
    label: 'Horizontal Diffuse',
    type: 'text',
    placeholder: '2.1',
    required: true,
  },
  {
    name: 'ambientTemperature',
    label: 'Ambient Temperature',
    type: 'text',
    placeholder: '25.3',
    required: true,
  },
  {
    name: 'globalIncident',
    label: 'Global Incident',
    type: 'text',
    placeholder: '6.8',
    required: true,
  },
  {
    name: 'effectiveGlobal',
    label: 'Effective Global',
    type: 'text',
    placeholder: '5.2',
    required: true,
  },
  {
    name: 'energyGrid',
    label: 'Energy Grid',
    type: 'text',
    placeholder: '1250',
    required: true,
  },
  {
    name: 'performanceRatio',
    label: 'Performance Ratio',
    type: 'text',
    placeholder: '0.85',
    required: true,
  },
]

const formStyles = {
  label: 'text-sm font-bold dark:text-white text-black mb-1',
  container: 'flex items-center justify-center min-h-screen p-4 overflow-auto',
  form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
  submitButton:
    'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
  cancelButton:
    'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
}

export default function ExpectedData(props: ExpectedDataProps): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props

  // Filter states
  const [siteList, setSiteList] = useState<string>('')
  const [year, setYear] = useState<string>('')

  // Table + form states
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [formFields, setFormFields] = useState<any>(defaultValues)

  // Mock data for dropdowns
  const siteOptions = [
    { label: 'Site A', value: 'Site A' },
    { label: 'Site B', value: 'Site B' },
    { label: 'Site C', value: 'Site C' },
  ]

  const yearOptions = [
    { label: '2024', value: '2024' },
    { label: '2023', value: '2023' },
    { label: '2022', value: '2022' },
  ]

  const mockData: Array<Row> = [
    {
      id: 1,
      month: 'January',
      globalHorizontal: '4.5',
      horizontalDiffuse: '2.1',
      ambientTemperature: '25.3',
      globalIncident: '6.8',
      effectiveGlobal: '5.2',
      energyGrid: '1250',
      performanceRatio: '0.85',
    },
    {
      id: 2,
      month: 'February',
      globalHorizontal: '5.2',
      horizontalDiffuse: '2.3',
      ambientTemperature: '26.1',
      globalIncident: '7.1',
      effectiveGlobal: '5.8',
      energyGrid: '1380',
      performanceRatio: '0.87',
    },
  ]

  const handleApply = () => {
    if (!siteList || !year) {
      toast.error('Please select both Site and Year')
      return
    }

    setLoading(true)

    setTimeout(() => {
      setTableValue(
        mockData.map((row) => ({
          ...row,
          action: 'Edit',
        })),
      )
      setLoading(false)
      toast.success(`Data loaded for ${siteList} - ${year}`)
    }, 500)
  }

  const handleReset = () => {
    setSiteList('')
    setYear('')
    setTableValue([])
  }

  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      const keys = Object.keys(defaultValues)
      const values = keys.reduce((acc: any, key) => {
        acc[key] = row[key] ?? defaultValues[key]
        return acc
      }, {})
      setFormFields(values)
      setEdit(true)
      setIsOpen(true)
    }
  }

  const onSubmit = (data: any) => {
    // For now, just update local table state (mock)
    if (edit) {
      setTableValue((prev) =>
        prev.map((row) =>
          row.month === data.month
            ? {
                ...row,
                ...data,
              }
            : row,
        ),
      )
      toast.success('Expected data updated successfully!')
    } else {
      setTableValue((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          ...data,
          action: 'Edit',
        },
      ])
      toast.success('Expected data added successfully!')
    }

    handleClose()
  }

  const allFunctions = {
    addFn: hasCreateAccess ? handleOpen : undefined,
    optionHandler: (option: string, row: any) => handleOptionClick(option, row),
  }

  const tabs: Array<Tab> = [{ label: 'Expected Data', value: 'expected' }]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    )
  }

  return (
    <div className="m-2.5">
      {/* Filter Section
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm mb-4">
        <h3 className="text-lg font-semibold mb-4">Filter Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Site List
            </label>
            <ISelect
              options={siteOptions}
              value={siteList}
              onChange={setSiteList}
              placeholder="Select Site"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Year
            </label>
            <ISelect
              options={yearOptions}
              value={year}
              onChange={setYear}
              placeholder="Select Year"
            />
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={handleApply} className="flex-1">
              Apply
            </Button>
            <Button variant="outline" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </div>
      </div> */}

      {/* Table Section */}
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Expected Data"
        functions={allFunctions}
        tabsData={[]}
        tablabel="Expected Data"
                  labeldata="Site:"
        access={{ hasCreateAccess, hasUpdateAccess }}
        hide={{
          add: !hasCreateAccess,
          filter: true,
          download: true,
          uploadDownload: true,
          Delete: true,
        }}
      />

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={handleClose}>
            <CustomForm
              initialValues={formFields}
              submitFunction={onSubmit}
              onClose={handleClose}
              fields={fields}
              styles={formStyles}
              label={edit ? 'Update Expected Data' : 'Create Expected Data'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
