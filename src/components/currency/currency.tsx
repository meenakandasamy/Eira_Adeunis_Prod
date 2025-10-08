import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import { useQueriesFnWithId } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { FetchSiteList } from '@/integrations/Services/commonService'
import { AddCurrencyData, UpdateCurrencyData, FetchCurrencyData } from '@/integrations/Services/currencyservice'
import { CurrencySaveSchema, CurrencyUpdateSchema } from '../../Validation/Schema/CurrencySchema' // import Zod schemas

interface Cost extends BaseProps {}

export default function CostScreen(props: Cost): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props
  const userId = sessionStorage.getItem('userId')

  const [siteList, setSiteList] = useState<Array<{ siteId: number; siteName: string }>>([])
  const [selectedSite, setSelectedSite] = useState<string>('')
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [formFields, setFormFields] = useState<Record<string, any>>({})
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)
  const [isSiteLoading, setIsSiteLoading] = useState(true)

  const headCells: Array<HeadCell> = [
    { id: 'costOfGrid', label: 'Cost of Grid', defaultView: true, view: true, filterable: true },
    { id: 'costOfDG', label: 'Cost of DG', defaultView: true, view: true, filterable: true },
    { id: 'costOfPV', label: 'Cost of PV', defaultView: true, view: true, filterable: true },
    { id: 'effectiveFrom', label: 'Effective From', defaultView: true, view: true, filterable: true },
    { id: 'effectiveTo', label: 'Effective To', defaultView: true, view: true, filterable: true },
    { id: 'currency', label: 'Currency', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: true },
  ]

  // Fetch site list
  useQueriesFnWithId([
    {
      queryKey: ['GET_USER_BASE_SITE', userId],
      api: FetchSiteList,
      setState: (data: Array<{ siteId: number; siteName: string }>) => {
        setSiteList(data || [])
        setIsSiteLoading(false)
        if (Array.isArray(data) && data.length > 0) {
          setSelectedSite((prev) => prev || data[0].siteName)
          setSelectedSiteId((prev) => prev || data[0].siteId)
        }
      },
      id: userId,
    },
  ])

  useEffect(() => {
    if (!selectedSite || siteList.length === 0) {
      setSelectedSiteId(null)
      return
    }
    const s = siteList.find((x) => x.siteName === selectedSite)
    setSelectedSiteId(s ? s.siteId : null)
  }, [selectedSite, siteList])

  useEffect(() => {
    const controller = new AbortController()

    const fetchCurrency = async (siteId: number) => {
      setLoading(true)
      setTableValue([])

      try {
        const payload = await FetchCurrencyData(siteId)
        if (!payload) {
          setTableValue([])
          toast.error('No data returned from currency API')
          return
        }

        const rows = Array.isArray(payload) ? payload : payload.data ?? []
        const mapped: Array<Row> = (rows || []).map((r: any, idx: number) => ({
          id: r.id ?? r.currencyId ?? idx,
          siteName: r.siteName ?? selectedSite,
          costOfGrid: r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '',
          costOfDG: r.costOfDG ?? r.dgCost ?? r.costDG ?? '',
          costOfPV: r.costOfPV ?? r.pvCost ?? r.costPV ?? '',
          effectiveFrom:
            r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
          effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
          currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
          __raw: r,
        }))

        setTableValue(mapped)
      } catch (err: any) {
        console.error('Error fetching currency data:', err)
        toast.error('Failed to load currency data')
      } finally {
        setLoading(false)
      }
    }

    if (selectedSiteId) fetchCurrency(selectedSiteId)
    else setTableValue([])

    return () => controller.abort()
  }, [selectedSiteId, selectedSite])

  const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site',
      type: 'select',
      placeholder: 'Select Site',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'costOfGrid',
      label: 'Cost of Grid',
      type: 'number',
      placeholder: 'Cost of Grid',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]',
      },
    },
    {
      name: 'costOfDG',
      label: 'Cost of DG',
      type: 'number',
      placeholder: 'Cost of DG',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]',
      },
    },
    {
      name: 'costOfPV',
      label: 'Cost of PV',
      type: 'number',
      placeholder: 'Cost of PV',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]',
      },
    },
    {
      name: 'effectiveFrom',
      label: 'Effective From',
      type: 'date',
      placeholder: 'Effective From',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'effectiveTo',
      label: 'Effective To',
      type: 'date',
      placeholder: 'Effective To',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'currency',
      label: 'Currency',
      type: 'select',
      placeholder: 'Currency',
      required: true,
      onChange: (name: string, value: any) =>
        setFormFields((prev) => ({ ...prev, [name]: value })),
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const options = {
    siteName: siteList.map((site) => site.siteName),
    currency: ['USD', 'EUR', 'INR', 'GBP'],
  }

  const handleOpen = () => {
    if (!hasCreateAccess) {
      toast.error('You do not have permission to add cost records.')
      return
    }
    setFormFields({
      siteName: selectedSite,
      costOfGrid: '',
      costOfDG: '',
      costOfPV: '',
      effectiveFrom: '',
      effectiveTo: '',
      currency: 'USD',
    })
    setEdit(false)
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields({})
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      if (!hasUpdateAccess) {
        toast.error('You do not have permission to edit cost records.')
        return
      }
      const payload = row.__raw ?? row
      const normalizeDate = (value: any) => {
        if (!value) return ''
        try {
          const d = new Date(value)
          return d.toISOString().split('T')[0]
        } catch {
          return value
        }
      }
      setFormFields({
        siteName: row.siteName ?? selectedSite,
        costOfGrid: payload.gridCost ?? payload.costOfGrid ?? '',
        costOfDG: payload.dgCost ?? payload.costOfDG ?? '',
        costOfPV: payload.pvCost ?? payload.costOfPV ?? '',
        effectiveFrom: normalizeDate(payload.effectiveFromDate ?? payload.effectiveFrom ?? ''),
        effectiveTo: normalizeDate(payload.effectiveToDate ?? payload.effectiveTo ?? ''),
        currency: payload.currencyUnits ?? payload.currency ?? 'USD',
        id: payload.id ?? row.id,
      })
      setEdit(true)
      setIsOpen(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }

  const tabs: Array<Tab> = [{ label: 'All Costs', value: 'all' }]

  if (isSiteLoading || loading) return <Loader />

  return (
    <div className="m-2.5">
      {isOpen && (
        <Modal
          open={isOpen}
          onClose={handleClose}
          sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          <CustomForm
            initialValues={formFields}
            submitFunction={async (data) => {
              try {
                const site = siteList.find((s) => s.siteName === data.siteName)
                if (!site) {
                  toast.error('Please select a valid site')
                  return
                }

                // Prepare backend-aligned payload
                const payload = {
                  ...(edit && { id: data.id, createdBy: Number(userId) || undefined, status: 1 }),
                  siteId: site.siteId,
                  gridCost: Number(data.costOfGrid),
                  dgCost: Number(data.costOfDG),
                  pvCost: Number(data.costOfPV),
                  effectiveFromDate: data.effectiveFrom, // already yyyy-mm-dd
                  effectiveToDate: data.effectiveTo,     // already yyyy-mm-dd
                  currencyUnits: data.currency,
                }

                // Validate and send data
                if (edit) {
                  // For update
                  await UpdateCurrencyData(payload)
                  toast.success('Cost updated successfully!')
                } else {
                  // For add
                  await AddCurrencyData([payload])
                  toast.success('Cost added successfully!')
                }

                // Refresh table
                if (selectedSiteId) setSelectedSiteId(selectedSiteId)
                handleClose()
              } catch (err: any) {
                console.error('Error saving cost:', err)
                toast.error(err?.message || 'Failed to save cost data')
              }
            }}
            onClose={handleClose}
            fields={fields}
            options={options}
            label={edit ? 'Update Cost' : 'Add Cost'}
            buttonLabel={edit ? 'Update' : 'Submit'}
          />
        </Modal>
      )}

      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Currency"
        functions={allFunctions}
        tabsData={tabs}
        tablabel="Costs"
        access={{ hasCreateAccess, hasUpdateAccess }}
        customSelectOptions={{
          options: siteList.map((site) => site.siteName),
          selectedValue: selectedSite,
          onChange: (value) => setSelectedSite(value),
        }}
        isdropdown
        labeldata="Site:"
      />
    </div>
  )
}
