import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { CustomTable } from '@/components/table/customTable'
import Loader from '@/utils/common/components/loader'
import { Button } from '@/components/ui/button'
import { ISelect } from '@/components/common/ISelect'

interface ExpectedData extends BaseProps {}

export default function ExpectedData(props: ExpectedData): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props

  // Filter states
  const [siteList, setSiteList] = useState<string>('')
  const [year, setYear] = useState<string>('')

  // Table states
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)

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

  const headCells: Array<HeadCell> = [
    { id: 'month', label: 'Month', defaultView: true, view: true, filterable: true },
    { id: 'globalHorizontal', label: 'Global Horizontal', defaultView: true, view: true, filterable: true },
    { id: 'horizontalDiffuse', label: 'Horizontal Diffuse', defaultView: true, view: true, filterable: true },
    { id: 'ambientTemperature', label: 'Ambient Temperature', defaultView: true, view: true, filterable: true },
    { id: 'globalIncident', label: 'Global Incident', defaultView: true, view: true, filterable: true },
    { id: 'effectiveGlobal', label: 'Effective Global', defaultView: true, view: true, filterable: true },
    { id: 'energyGrid', label: 'Energy Grid', defaultView: true, view: true, filterable: true },
    { id: 'performanceRatio', label: 'Performance Ratio', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ]

  // Mock table data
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
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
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
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 3,
      month: 'March',
      globalHorizontal: '6.1',
      horizontalDiffuse: '2.8',
      ambientTemperature: '28.5',
      globalIncident: '8.2',
      effectiveGlobal: '6.5',
      energyGrid: '1520',
      performanceRatio: '0.89',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 4,
      month: 'April',
      globalHorizontal: '6.8',
      horizontalDiffuse: '3.1',
      ambientTemperature: '30.2',
      globalIncident: '9.1',
      effectiveGlobal: '7.2',
      energyGrid: '1680',
      performanceRatio: '0.91',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 5,
      month: 'May',
      globalHorizontal: '7.2',
      horizontalDiffuse: '3.4',
      ambientTemperature: '32.1',
      globalIncident: '9.8',
      effectiveGlobal: '7.8',
      energyGrid: '1820',
      performanceRatio: '0.93',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 6,
      month: 'June',
      globalHorizontal: '7.5',
      horizontalDiffuse: '3.6',
      ambientTemperature: '33.8',
      globalIncident: '10.2',
      effectiveGlobal: '8.1',
      energyGrid: '1950',
      performanceRatio: '0.94',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 7,
      month: 'July',
      globalHorizontal: '7.3',
      horizontalDiffuse: '3.5',
      ambientTemperature: '33.2',
      globalIncident: '10.0',
      effectiveGlobal: '7.9',
      energyGrid: '1880',
      performanceRatio: '0.92',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 8,
      month: 'August',
      globalHorizontal: '6.9',
      horizontalDiffuse: '3.2',
      ambientTemperature: '31.5',
      globalIncident: '9.5',
      effectiveGlobal: '7.5',
      energyGrid: '1750',
      performanceRatio: '0.90',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 9,
      month: 'September',
      globalHorizontal: '6.2',
      horizontalDiffuse: '2.9',
      ambientTemperature: '29.8',
      globalIncident: '8.7',
      effectiveGlobal: '6.8',
      energyGrid: '1620',
      performanceRatio: '0.88',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 10,
      month: 'October',
      globalHorizontal: '5.5',
      horizontalDiffuse: '2.5',
      ambientTemperature: '27.9',
      globalIncident: '7.8',
      effectiveGlobal: '6.1',
      energyGrid: '1480',
      performanceRatio: '0.86',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 11,
      month: 'November',
      globalHorizontal: '4.8',
      horizontalDiffuse: '2.2',
      ambientTemperature: '26.4',
      globalIncident: '6.9',
      effectiveGlobal: '5.4',
      energyGrid: '1320',
      performanceRatio: '0.84',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
    {
      id: 12,
      month: 'December',
      globalHorizontal: '4.1',
      horizontalDiffuse: '1.9',
      ambientTemperature: '24.7',
      globalIncident: '6.2',
      effectiveGlobal: '4.9',
      energyGrid: '1180',
      performanceRatio: '0.82',
      action: (
        <Button size="sm" variant="outline">
          View Details
        </Button>
      ),
    },
  ]

  const handleApply = () => {
    if (!siteList || !year) {
      toast.error('Please select both Site and Year')
      return
    }

    setLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      // Filter mock data based on criteria
      const filteredData = mockData.filter(item => {
        // Add your filtering logic here based on site and year
        return true // For now, return all data
      })
      
      setTableValue(filteredData)
      setLoading(false)
      toast.success(`Data loaded for ${siteList} - ${year}`)
    }, 1000)
  }

  const handleReset = () => {
    setSiteList('')
    setYear('')
    setTableValue([])
  }

  const allFunctions = {
    addFn: () => toast.info('Add functionality will be implemented'),
    optionHandler: (option: string, row: any) => {
      if (option === 'View Details') {
        toast.info(`Viewing details for ${row.month}`)
      }
    },
  }

  const tabs: Array<Tab> = [{ label: 'Expected Data', value: 'expected' }]

  if (loading) return <Loader />

  return (
    <div className="m-2.5">
      {/* Filter Section */}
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
      </div>

      {/* Table Section */}
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Expected Data"
        functions={allFunctions}
        tabsData={tabs}
        tablabel="Expected Data"
        access={{ hasCreateAccess, hasUpdateAccess }}
        hide={{
          add: true,
          filter: true,
          download: true,
          uploadDownload: true,
          Delete: true,
        }}
      />
    </div>
  )
}
