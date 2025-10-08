import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { useQueriesFnWithId } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import Loader from '@/utils/common/components/loader'
import { FetchSiteList, commonQuery } from '@/integrations/Services/commonService'
import { AddCurrencyData, UpdateCurrencyData, FetchCurrencyData } from '@/integrations/Services/currencyservice'
import { DynamicCurrencyForm } from './DynamicCurrencyForm'

interface Cost extends BaseProps {}

export default function CostScreen(props: Cost): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props
  const userId = sessionStorage.getItem('userId') || ''

  const [siteList, setSiteList] = useState<Array<{ siteId: number; siteName: string }>>([])
  const [selectedSite, setSelectedSite] = useState<string>('')
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [formFields, setFormFields] = useState<any[]>([])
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
    { id: 'delete', label: 'Delete', defaultView: true, view: true, filterable: false },
  ]

  // Fetch site list
  useQueriesFnWithId([
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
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
          delete: (
            <button
              onClick={() => handleDelete(r.id ?? r.currencyId)}
              className="text-red-500 hover:text-red-700 px-2 py-1 rounded"
            >
              Delete
            </button>
          ),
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


  const handleOpen = () => {
    if (!hasCreateAccess) {
      toast.error('You do not have permission to add cost records.')
      return
    }
    setFormFields([])
    setEdit(false)
    setIsOpen(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields([])
  }

  const handleDelete = async (id: string | number) => {
    if (!hasUpdateAccess) {
      toast.error('You do not have permission to delete cost records.')
      return
    }
    
    try {
      // Call delete API here when available
      console.log('Deleting currency record with id:', id)
      toast.success('Currency record deleted successfully!')
      // Refresh table
      if (selectedSiteId) {
        const controller = new AbortController()
        const fetchCurrency = async (siteId: number) => {
          setLoading(true)
          try {
            const payload = await FetchCurrencyData(siteId)
            if (!payload) {
              setTableValue([])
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
              delete: (
                <button
                  onClick={() => handleDelete(r.id ?? r.currencyId)}
                  className="text-red-500 hover:text-red-700 px-2 py-1 rounded"
                >
                  Delete
                </button>
              ),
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
        fetchCurrency(selectedSiteId)
        return () => controller.abort()
      }
    } catch (err: any) {
      console.error('Error deleting currency:', err)
      toast.error('Failed to delete currency record')
    }
  }

const handleOptionClick = async (option: string, row: any) => {
  if (option === 'Edit') {
    if (!hasUpdateAccess) {
      toast.error('You do not have permission to edit cost records.')
      return
    }

    if (!selectedSiteId) {
      toast.error('Please select a site first.')
      return
    }

    try {
      setLoading(true)
      const payload = await FetchCurrencyData(selectedSiteId)
      const rows = Array.isArray(payload) ? payload : payload?.data ?? []

      if (!rows.length) {
        toast.error('No records found for this site.')
        return
      }

      const normalizeDate = (value: any) => {
        if (!value) return ''
        try {
          const d = new Date(value)
          return d.toISOString().split('T')[0]
        } catch {
          return value
        }
      }

     const editData = rows.map((r: any, idx: number) => ({
  id: r.id ?? r.currencyId ?? idx,
  costOfGrid: String(r.gridCost ?? r.costOfGrid ?? ''),
  costOfDG: String(r.dgCost ?? r.costOfDG ?? ''),
  costOfPV: String(r.pvCost ?? r.costOfPV ?? ''),
  effectiveFrom: normalizeDate(r.effectiveFromDate ?? r.effectiveFrom ?? r.fromDate),
  effectiveTo: normalizeDate(r.effectiveToDate ?? r.effectiveTo ?? r.toDate),
  currency: r.currencyUnits ?? r.currency ?? 'USD',
}))


      setFormFields(editData)
      setEdit(true)
      setIsOpen(true)
    } catch (err) {
      console.error('Error fetching site currency data:', err)
      toast.error('Failed to load data for editing.')
    } finally {
      setLoading(false)
    }
  }
}


  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }

  const tabs: Array<Tab> = [{ label: 'All Costs', value: 'all' }]

  if (isSiteLoading || loading) return <Loader />

  const handleFormSubmit = async (data: any[]) => {
    try {
      const site = siteList.find((s) => s.siteName === selectedSite)
      if (!site) {
        toast.error('Please select a valid site')
        return
      }

      if (edit) {
        // For update - single record
        const payload = {
          id: data[0].id,
          createdBy: Number(userId) || 1,
          status: 1,
          siteId: site.siteId,
          gridCost: Number(data[0].costOfGrid),
          dgCost: Number(data[0].costOfDG),
          pvCost: Number(data[0].costOfPV),
          effectiveFromDate: data[0].effectiveFrom,
          effectiveToDate: data[0].effectiveTo,
          currencyUnits: data[0].currency,
        }
        await UpdateCurrencyData(payload)
        toast.success('Cost updated successfully!')
      } else {
        // For add - multiple records
        const payloads = data.map(item => ({
          siteId: site.siteId,
          gridCost: Number(item.costOfGrid),
          dgCost: Number(item.costOfDG),
          pvCost: Number(item.costOfPV),
          effectiveFromDate: item.effectiveFrom,
          effectiveToDate: item.effectiveTo,
          currencyUnits: item.currency,
        }))
        await AddCurrencyData(payloads)
        toast.success('Costs added successfully!')
      }

      // Refresh table
      if (selectedSiteId) {
        const controller = new AbortController()
        const fetchCurrency = async (siteId: number) => {
          setLoading(true)
          try {
            const payload = await FetchCurrencyData(siteId)
            if (!payload) {
              setTableValue([])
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
              delete: (
                <button
                  onClick={() => handleDelete(r.id ?? r.currencyId)}
                  className="text-red-500 hover:text-red-700 px-2 py-1 rounded"
                >
                  Delete
                </button>
              ),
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
        fetchCurrency(selectedSiteId)
        return () => controller.abort()
      }
      handleClose()
    } catch (err: any) {
      console.error('Error saving cost:', err)
      toast.error(err?.message || 'Failed to save cost data')
    }
  }

  return (
    <div className="m-2.5">
      <DynamicCurrencyForm
        isOpen={isOpen}
        onClose={handleClose}
        onSubmit={handleFormSubmit}
        editMode={edit}
        initialData={formFields}
        siteName={selectedSite}
      />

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
        hide={{
          Delete: true, // Remove delete icon from header
        }}
      />
    </div>
  )
}

