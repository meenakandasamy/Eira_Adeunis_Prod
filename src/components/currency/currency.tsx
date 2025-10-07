import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import axios from 'axios'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import { useQueriesFnWithId } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { FetchSiteList } from '@/integrations/Services/commonService'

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

      const base = import.meta.env.VITE_CURRENCY_DATA_POST_PUT_BASE_URL
      const endpoint = import.meta.env.VITE_GET_CURRENCY_DATA
      const url = `${base}${endpoint}?siteId=${siteId}`

      try {
        const resp = await axios.get(url, { signal: controller.signal })
        const payload = resp?.data
        if (!payload) {
          setTableValue([])
          toast.error('No data returned from currency API')
          console.warn('Currency API returned empty payload', { url, resp })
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
            r.effectiveFrom ??
            r.fromDate ??
            r.effective_from ??
            r.effectiveFromDate ??
            '',
          effectiveTo:
            r.effectiveTo ??
            r.toDate ??
            r.effective_to ??
            r.effectiveToDate ??
            '',
          currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
          __raw: r,
        }))

        setTableValue(mapped)
      } catch (err: any) {
        console.error('Error fetching currency data:', err)
        if (!axios.isCancel(err)) {
          const serverMessage = err?.response?.data || err?.response?.statusText || err.message
          toast.error(`Failed to load currency data: ${serverMessage}`)
        }
      } finally {
        setLoading(false)
      }
    }

    if (selectedSiteId) {
      fetchCurrency(selectedSiteId)
    } else {
      setTableValue([])
    }

    return () => controller.abort()
  }, [selectedSiteId, selectedSite])

  const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site',
      type: 'select',
      placeholder: 'Select Site',
      required: true,
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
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
      setFormFields({
        siteName: row.siteName ?? selectedSite,
        costOfGrid: payload.gridCost ?? payload.costOfGrid ?? '',
        costOfDG: payload.dgCost ?? payload.costOfDG ?? '',
        costOfPV: payload.pvCost ?? payload.costOfPV ?? '',
        effectiveFrom: payload.effectiveFromDate ?? payload.effectiveFrom ?? '',
        effectiveTo: payload.effectiveToDate ?? payload.effectiveTo ?? '',
        currency: payload.currencyUnits ?? payload.currency ?? 'USD',
        id: payload.id ?? row.id, // include id for update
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
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CustomForm
            initialValues={formFields}
            submitFunction={async (data) => {
              try {
                const base = import.meta.env.VITE_CURRENCY_DATA_POST_PUT_BASE_URL
                const endpoint = edit
                  ? import.meta.env.VITE_UPDATE_CURRENCY_DATA
                  : import.meta.env.VITE_ADD_CURRENCY_DATA
                const url = `${base}${endpoint}`

              const payload = [
  {
    id: data.id,
    siteId: siteList.find((s) => s.siteName === data.siteName)?.siteId,
    gridCost: Number(data.costOfGrid),
    dgCost: Number(data.costOfDG),
    pvCost: Number(data.costOfPV),
    effectiveFromDate: data.effectiveFrom,
    effectiveToDate: data.effectiveTo,
    currencyUnits: data.currency,
  }
]


                if (edit) {
                  await axios.put(url, payload)
                } else {
                  await axios.post(url, payload)
                }

                toast.success(edit ? 'Cost updated successfully!' : 'Cost added successfully!')

                // Refresh table
                if (selectedSiteId) setSelectedSiteId(selectedSiteId)

                handleClose()
              } catch (err: any) {
                console.error('Error saving cost:', err)
                toast.error('Failed to save cost data')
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
        access={{
          hasCreateAccess,
          hasUpdateAccess,
        }}
        customSelectOptions={{
          options: siteList.map((site) => site.siteName),
          selectedValue: selectedSite,
          onChange: (value) => setSelectedSite(value),
        }}
        isdropdown={true}
        labeldata="Site:"
      />
    </div>
  )
}
