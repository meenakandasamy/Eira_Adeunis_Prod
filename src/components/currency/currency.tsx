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
import { currencyServices } from '@/integrations/Services/currencyservice'
import { Edit, Trash2 } from 'lucide-react'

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
  const [Tableloading, setTableloading] = useState(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)
  const [isSiteLoading, setIsSiteLoading] = useState(true)

  const headCells: Array<HeadCell> = [
    { id: 'costOfGrid', label: 'Cost of Grid', defaultView: true, view: true, filterable: true },
    { id: 'costOfDG', label: 'Cost of DG', defaultView: true, view: true, filterable: true },
    { id: 'costOfPV', label: 'Cost of PV', defaultView: true, view: true, filterable: true },
    { id: 'gridEmissionFactor', label: 'Grid Emission Factor', defaultView: true, view: true, filterable: true },
    { id: 'effectiveFrom', label: 'Effective From', defaultView: true, view: true, filterable: true },
    { id: 'effectiveTo', label: 'Effective To', defaultView: true, view: true, filterable: true },
    { id: 'currency', label: 'Currency', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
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
    const site = siteList.find((x) => x.siteName === selectedSite)
    setSelectedSiteId(site ? site.siteId : null)
  }, [selectedSite, siteList])

  // Fetch currency data for selected site
  useEffect(() => {
    if (!selectedSiteId) {
      setTableValue([])
      return
    }

    const controller = new AbortController()
    const fetchCurrency = async () => {
      setTableloading(true)
      setLoading(true)
      try {
        const payload = await FetchCurrencyData(selectedSiteId)
        const rows = Array.isArray(payload) ? payload : payload?.data ?? []
        const mapped: Array<Row> = rows.map((r: any, idx: number) => ({
          id: r.id ?? r.currencyId ?? idx,
          siteName: r.siteName ?? selectedSite,
          costOfGrid: r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '-',
          costOfDG: r.costOfDG ?? r.dgCost ?? r.costDG ?? '-',
          costOfPV: r.costOfPV ?? r.pvCost ?? r.costPV ?? '-',
          gridEmissionFactor: r.gridEmissionFactor ?? '-',
          effectiveFrom: r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
          effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
          currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
          action: (
            <div className="flex gap-2">
              <button onClick={() => handleOptionClick('Edit', r)} className="text-blue-500 hover:text-blue-700 p-1 rounded">
                <Edit className="w-5 h-5" />
              </button>
              <button onClick={() => handleDelete(r.id ?? r.currencyId)} className="text-red-500 hover:text-red-700 p-1 rounded">
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ),
          __raw: r,
        }))
        setTableValue(mapped)
        setTableloading(false)
      } catch (err: any) {
        console.error('Error fetching currency data:', err)
        toast.error('Failed to load currency data')
      } finally {
        setLoading(false)
      }
    }

    fetchCurrency()
    return () => controller.abort()
  }, [selectedSiteId])

  const handleOpen = () => {
    if (!hasCreateAccess) return toast.error('No permission to add cost records.')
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
    if (!hasUpdateAccess) return toast.error('No permission to delete cost records.')
    if (!id) return toast.error('Invalid record ID')

    try {
      await currencyServices.DeleteCurrencyData(id)
      toast.success('Currency record deleted successfully!')
      setTableValue((prev) => prev.filter((row) => row.id !== id))
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete currency record')
    }
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      if (!hasUpdateAccess) return toast.error('No permission to edit cost records.')
      const normalizeDate = (v: any) => (v ? new Date(v).toISOString().split('T')[0] : '')
      const cleanValue = (v: any) => (v === 0 || v === '' || v == null ? '' : String(v))
      const editData = [{
        id: row.id ?? row.currencyId ?? 0,
        costOfGrid: cleanValue(row.gridCost ?? row.costOfGrid),
        costOfDG: cleanValue(row.dgCost ?? row.costOfDG),
        costOfPV: cleanValue(row.pvCost ?? row.costOfPV),
        gridEmissionFactor: cleanValue(row.gridEmissionFactor),
        effectiveFrom: normalizeDate(row.effectiveFromDate ?? row.effectiveFrom ?? row.fromDate),
        effectiveTo: normalizeDate(row.effectiveToDate ?? row.effectiveTo ?? row.toDate),
        currency: row.currencyUnits ?? row.currency ?? 'USD',
      }]
      setFormFields(editData)
      setEdit(true)
      setIsOpen(true)
    }
  }

  const allFunctions = { addFn: handleOpen, optionHandler: handleOptionClick }
  const tabs: Array<Tab> = [{ label: 'All Costs', value: 'all' }]

  return (
    <div className="m-2.5">
      {/* Dynamic Currency Form */}
      {isOpen && (
        <DynamicCurrencyForm
          isOpen={isOpen}
          onClose={handleClose}
          onSubmit={handleFormSubmit}
          editMode={edit}
          initialData={formFields}
          siteName={selectedSite}
        />
      )}

      {/* Loader */}
      {isSiteLoading || loading || Tableloading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : (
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
            onChange: setSelectedSite,
          }}
          isdropdown
          labeldata="Site:"
          hide={{
            download: false,
            uploadDownload: true,
            downloadTemplate: true,
            Delete: true,
          }}
        />
      )}
    </div>
  )
}
