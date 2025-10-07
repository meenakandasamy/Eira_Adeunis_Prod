import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import { useMutationFn, useQueriesFnWithId } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'

import { FetchSiteList } from '@/integrations/Services/commonService'

interface Cost extends BaseProps {}

export default function CostScreen(props: Cost): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const userId = sessionStorage.getItem('userId')

  const [siteList, setSiteList] = useState<Array<{ siteId: number; siteName: string }>>([])
  const [selectedSite, setSelectedSite] = useState<string>('')
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)

  const headCells: Array<HeadCell> = [
    { id: 'costOfGrid', label: 'Cost of Grid', defaultView: true, view: true, filterable: true },
    { id: 'costOfDG', label: 'Cost of DG', defaultView: true, view: true, filterable: true },
    { id: 'costOfPV', label: 'Cost of PV', defaultView: true, view: true, filterable: true },
    { id: 'effectiveFrom', label: 'Effective From', defaultView: true, view: true, filterable: true },
    { id: 'effectiveTo', label: 'Effective To', defaultView: true, view: true, filterable: true },
    { id: 'currency', label: 'Currency', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ]

  const defaultValues = {
    id: undefined,
    siteName: '',
    costOfGrid: 0,
    costOfDG: 0,
    costOfPV: 0,
    effectiveFrom: '',
    effectiveTo: '',
    currency: 'USD',
  }

  const [formFields, setFormFields] = useState(defaultValues)
  const [tableValue, setTableValue] = useState<Array<Row>>([])

  // Fetch site list from same API as Equipment Details
  useQueriesFnWithId([
    {
      queryKey: ['GET_USER_BASE_SITE', userId],
      api: FetchSiteList,
      setState: (data: Array<{ siteId: number; siteName: string }>) => {
        setSiteList(data)
        if (data.length > 0) {
          setSelectedSite(data[0].siteName)
          setFormFields((prev) => ({ ...prev, siteName: data[0].siteName }))
        }
      },
      id: userId,
    },
  ])

  const fields: Array<Field> = [
    { name: 'siteName', label: 'Site', type: 'select', placeholder: 'Select Site', required: true },
    { name: 'costOfGrid', label: 'Cost of Grid', type: 'number', placeholder: 'Cost of Grid', required: true },
    { name: 'costOfDG', label: 'Cost of DG', type: 'number', placeholder: 'Cost of DG', required: true },
    { name: 'costOfPV', label: 'Cost of PV', type: 'number', placeholder: 'Cost of PV', required: true },
    { name: 'effectiveFrom', label: 'Effective From', type: 'date', placeholder: 'Effective From', required: true },
    { name: 'effectiveTo', label: 'Effective To', type: 'date', placeholder: 'Effective To', required: true },
    { name: 'currency', label: 'Currency', type: 'select', placeholder: 'Currency', required: true },
  ]

  const options = {
    siteName: siteList.map((site) => site.siteName),
    currency: ['USD', 'EUR', 'INR', 'GBP'],
  }

  const handleOpen = () => {
    setFormFields({ ...defaultValues, siteName: selectedSite })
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
      setFormFields({ ...row })
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }


  {/* Site dropdown */}
<div className="mb-4 flex items-center gap-2">
  <label className="text-sm font-medium">Site:</label>
  <select
    value={selectedSite}
    onChange={(e) => setSelectedSite(e.target.value)}
    className="border px-2 py-1 rounded"
  >
    {siteList.map((site) => (
      <option key={site.siteId} value={site.siteName}>
        {site.siteName}
      </option>
    ))}
  </select>
</div>

  const tabs: Array<Tab> = [
    { label: 'All Costs', value: 'all' },
  ]

  const filteredTable = tableValue.filter((row) => row.siteName === selectedSite)

 return (
  <div className="m-2.5">
    {isOpen && (
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Modal open={isOpen} onClose={handleClose}>
          <CustomForm
            initialValues={formFields}
            submitFunction={(data) => {
              if (edit) {
                setTableValue((prev) =>
                  prev.map((item) => (item.id === data.id ? data : item))
                )
              } else {
                setTableValue((prev) => [...prev, { ...data, id: Date.now() }])
              }
              handleClose()
            }}
            onClose={handleClose}
            fields={fields}
            options={options}
            label={edit ? 'Update Cost' : 'Add Cost'}
            buttonLabel={edit ? 'Update' : 'Submit'}
          />
        </Modal>
      </div>
    )}

    {/* Table with Site dropdown inside header */}
    <CustomTable
      headcells={headCells}
      rows={filteredTable}
      pageName="Currency"
      functions={allFunctions}
      tabsData={tabs}
      tablabel="Costs"
   access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}   
       customSelectOptions={{
        options: siteList.map((site) => site.siteName),
        selectedValue: selectedSite,
        onChange: (value) => setSelectedSite(value),
      }}
      isdropdown={true}
      labeldata="Site:"
      hide={{
        add: !hasCreateAccess,
        filter: false,
        hidden: false,
        download: false,
        Delete: true,
        uploadDownload: true,
      }}
    />
  </div>
)

}
