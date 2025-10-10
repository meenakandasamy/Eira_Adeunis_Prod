import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { CustomTable } from '@/components/table/customTable'
import Loader from '@/utils/common/components/loader'
import { Button } from '@/components/ui/button'
import { ISelect } from '@/components/common/ISelect'

interface SubscriptionMaster extends BaseProps {}

export default function SubscriptionMaster(props: SubscriptionMaster): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props

  // Filter states
  const [companyName, setCompanyName] = useState<string>('')
  const [customerName, setCustomerName] = useState<string>('')
  const [basedOn, setBasedOn] = useState<string>('')
  const [fromDate, setFromDate] = useState<string>('')
  const [toDate, setToDate] = useState<string>('')

  // Table states
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)

  // Mock data for dropdowns
  const companyOptions = [
    { label: 'Company A', value: 'Company A' },
    { label: 'Company B', value: 'Company B' },
    { label: 'Company C', value: 'Company C' },
  ]

  const customerOptions = [
    { label: 'Customer 1', value: 'Customer 1' },
    { label: 'Customer 2', value: 'Customer 2' },
    { label: 'Customer 3', value: 'Customer 3' },
  ]

  const basedOnOptions = [
    { label: 'Site', value: 'Site' },
    { label: 'Equipment', value: 'Equipment' },
    { label: 'Date Range', value: 'Date Range' },
  ]

  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', defaultView: true, view: true, filterable: true },
    { id: 'subscriptionName', label: 'Subscription Name', defaultView: true, view: true, filterable: true },
    { id: 'poFromDate', label: 'PO From Date', defaultView: true, view: true, filterable: true },
    { id: 'poToDate', label: 'PO To Date', defaultView: true, view: true, filterable: true },
    { id: 'poNumber', label: 'PO Number', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ]

  // Mock table data
  const mockData: Array<Row> = [
    {
      id: 1,
      siteName: 'Site A',
      subscriptionName: 'Premium Plan',
      poFromDate: '2024-01-01',
      poToDate: '2024-12-31',
      poNumber: 'PO-001',
      action: (
        <div className="flex gap-2">
          <Button size="sm" variant="outline">Edit</Button>
          <Button size="sm" variant="outline">PO List</Button>
          <Button size="sm" variant="outline">Add</Button>
          <Button size="sm" variant="outline">Email ID</Button>
        </div>
      ),
    },
    {
      id: 2,
      siteName: 'Site B',
      subscriptionName: 'Basic Plan',
      poFromDate: '2024-02-01',
      poToDate: '2024-11-30',
      poNumber: 'PO-002',
      action: (
        <div className="flex gap-2">
          <Button size="sm" variant="outline">Edit</Button>
          <Button size="sm" variant="outline">PO List</Button>
          <Button size="sm" variant="outline">Add</Button>
          <Button size="sm" variant="outline">Email ID</Button>
        </div>
      ),
    },
  ]

  const handleApply = () => {
    if (!companyName || !customerName || !basedOn || !fromDate || !toDate) {
      toast.error('Please fill in all filter fields')
      return
    }

    setLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      // Filter mock data based on criteria
      const filteredData = mockData.filter(item => {
        // Add your filtering logic here based on the dropdown selections
        return true // For now, return all data
      })
      
      setTableValue(filteredData)
      setLoading(false)
      toast.success('Data loaded successfully!')
    }, 1000)
  }

  const handleReset = () => {
    setCompanyName('')
    setCustomerName('')
    setBasedOn('')
    setFromDate('')
    setToDate('')
    setTableValue([])
  }

  const allFunctions = {
    addFn: () => toast.info('Add functionality will be implemented'),
    optionHandler: (option: string, row: any) => {
      if (option === 'Edit') {
        toast.info('Edit functionality will be implemented')
      }
    },
  }

  const tabs: Array<Tab> = [{ label: 'Subscription Master', value: 'subscription' }]

  if (loading) return <Loader />

  return (
    <div className="m-2.5">
      {/* Filter Section */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm mb-4">
        <h3 className="text-lg font-semibold mb-4">Filter Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Company Name
            </label>
            <ISelect
              options={companyOptions}
              value={companyName}
              onChange={setCompanyName}
              placeholder="Select Company"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Customer Name
            </label>
            <ISelect
              options={customerOptions}
              value={customerName}
              onChange={setCustomerName}
              placeholder="Select Customer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Based On
            </label>
            <ISelect
              options={basedOnOptions}
              value={basedOn}
              onChange={setBasedOn}
              placeholder="Select Base"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              From Date
            </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              To Date
            </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300"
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
        pageName="Subscription Master"
        functions={allFunctions}
        tabsData={tabs}
        tablabel="Subscriptions"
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
