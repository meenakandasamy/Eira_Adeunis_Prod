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
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'

interface Cost extends BaseProps {}

export default function CostScreen(props: Cost): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props
  const userId = sessionStorage.getItem('userId') || ''

  const [siteList, setSiteList] = useState<Array<{ siteId: number; siteName: string }>>([])
  const [selectedSite, setSelectedSite] = useState<string>(getSelectedSiteName())
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(
    getSelectedSiteId(),
  )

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
    { id: 'gridEmissionFactor', label: 'Grid Emission Factor', defaultView: true, view: true, filterable: true },
    { id: 'effectiveFrom', label: 'Effective From', defaultView: true, view: true, filterable: true },
    { id: 'effectiveTo', label: 'Effective To', defaultView: true, view: true, filterable: true },
    { id: 'currency', label: 'Currency', defaultView: true, view: true, filterable: true },
    { id: 'status', label: 'Status', defaultView: true, view: true, filterable: true },
    { id: 'action', label: 'Action', defaultView: true, view: true, filterable: false },
   // { id: 'delete', label: 'Delete', defaultView: true, view: true, filterable: false },
  ]
  console.log('🧱 HeadCells:', headCells)

  // Fetch site list
  useQueriesFnWithId([
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: (data: Array<{ siteId: number; siteName: string }>) => {
        const normalizedList = Array.isArray(data) ? data : []
        setSiteList(normalizedList)
        setIsSiteLoading(false)
        if (normalizedList.length === 0) {
          setSelectedSite('')
          setSelectedSiteId(null)
          return
        }

        const storedId = getSelectedSiteId()
        const storedSite = storedId
          ? normalizedList.find((site) => site.siteId === storedId)
          : null

        if (storedSite) {
          setSelectedSite(storedSite.siteName)
          setSelectedSiteId(storedSite.siteId)
        } else {
          const fallback = normalizedList[0]
          setSelectedSite(fallback.siteName)
          setSelectedSiteId(fallback.siteId)
          saveSelectedSite(fallback.siteName, fallback.siteId)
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
    if (s) {
      setSelectedSiteId((prev) => (prev === s.siteId ? prev : s.siteId))
      saveSelectedSite(s.siteName, s.siteId)
    } else {
      setSelectedSiteId(null)
    }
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
          costOfGrid: r.costOfGrid === 0 || r.gridCost === 0 || r.costGrid === 0 ? '-' : 
                     (r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '-'),
          costOfDG: r.costOfDG === 0 || r.dgCost === 0 || r.costDG === 0 ? '-' : 
                   (r.costOfDG ?? r.dgCost ?? r.costDG ?? '-'),
          costOfPV: r.costOfPV === 0 || r.pvCost === 0 || r.costPV === 0 ? '-' : 
                   (r.costOfPV ?? r.pvCost ?? r.costPV ?? '-'),
gridEmissionFactor:
  r.gridEmissionFactor === 0 || r.gridEmissionFactor == null
    ? '-'
    : r.gridEmissionFactor,
          effectiveFrom:
            r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
          effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
          currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
          status: r.status === 1 ? "Active" : "Inactive",
    action: (
  <div className="flex gap-2">
    {/* Edit Icon */}
    <button
      onClick={() => handleOptionClick('Edit', r)}
      className="text-blue-500 hover:text-blue-700 p-1 rounded"
      title="Edit"
    >
      <Edit className="w-5 h-5" />
    </button>

    {/* Delete Icon */}
    {/* <button
      onClick={() => handleDelete(r.id ?? r.currencyId)}
      className="text-red-500 hover:text-red-700 p-1 rounded"
      title="Delete"
    >
      <Trash2 className="w-5 h-5" />
    </button> */}
  </div>
),

          __raw: r,
        }))
        console.log('✅ Mapped table rows:', mapped)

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

// const handleDelete = async (id: string | number) => {
//   if (!hasUpdateAccess) {
//     toast.error('You do not have permission to delete cost records.')
//     return
//   }

//   if (!id) {
//     toast.error('Invalid record ID for deletion.')
//     return
//   }

//   try {
//     // Call the delete service
//     await currencyServices.DeleteCurrencyData(id)
//     toast.success('Currency record deleted successfully!')

//     // Update table locally to remove deleted record
//     setTableValue(prev => prev.filter(row => row.id !== id))
//   } catch (err: any) {
//     console.error('Error deleting currency:', err)
//     toast.error(err?.message || 'Failed to delete currency record')
//   }
// }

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
    const normalizeDate = (value: any) => {
  if (!value) return ''
  try {
    const d = new Date(value)
    return d.toISOString().split('T')[0]
  } catch {
    return value
  }
}
const cleanValue = (v: any) => {
  return v === 0 || v === '' || v == null ? '' : String(v)
}

// Prepare just the clicked record
const editData = [{
  id: row.id ?? row.currencyId ?? 0,
  costOfGrid: cleanValue(row.gridCost ?? row.costOfGrid),
  costOfDG: cleanValue(row.dgCost ?? row.costOfDG),
  costOfPV: cleanValue(row.pvCost ?? row.costOfPV),
  gridEmissionFactor: cleanValue(row.gridEmissionFactor),
  effectiveFrom: normalizeDate(row.effectiveFromDate ?? row.effectiveFrom ?? row.fromDate),
  effectiveTo: normalizeDate(row.effectiveToDate ?? row.effectiveTo ?? row.toDate),
  currency: row.currencyUnits ?? row.currency ?? 'USD',
  status: row.status === 1 ? "Active" : "Inactive",
}]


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

const getActionButtons = (r: any) => (
  <div className="flex gap-2">
    <button
      onClick={() => handleOptionClick('Edit', r)}
      className="text-blue-500 hover:text-blue-700 p-1 rounded"
      title="Edit"
    >
      <Edit className="w-5 h-5" />
    </button>
    {/* <button
      onClick={() => handleDelete(r.id ?? r.currencyId)}
      className="text-red-500 hover:text-red-700 p-1 rounded"
      title="Delete"
    >
      <Trash2 className="w-5 h-5" />
    </button> */}
  </div>
);


  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }

  const tabs: Array<Tab> = [{ label: 'All Costs', value: 'all' }]

  if (isSiteLoading || loading) return   <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>

 const handleFormSubmit = async (data: any[]) => {
  try {
    const site = siteList.find((s) => s.siteName === selectedSite)
    if (!site) {
      toast.error('Please select a valid site')
      return
    }

    // ✅ Reset previous highlights
    const resetFields = data.map((item) => ({ ...item, highlightError: false }))

    // ✅ Check for overlapping date ranges
    const overlapDetails: string[] = []
    const updatedFields = resetFields.map((newItem) => {
      const newFrom = new Date(newItem.effectiveFrom)
      const newTo = new Date(newItem.effectiveTo)
      let hasOverlap = false

      tableValue.forEach((existing) => {
        if (edit && existing.id === newItem.id) return

        const existFrom = new Date(existing.effectiveFrom)
        const existTo = new Date(existing.effectiveTo)

        const isOverlap = existFrom <= newTo && newFrom <= existTo
        if (isOverlap) {
          hasOverlap = true
          overlapDetails.push(
            `Entered range (${newItem.effectiveFrom} → ${newItem.effectiveTo}) overlaps with existing range (${existing.effectiveFrom} → ${existing.effectiveTo})`
          )
        }
      })

      return { ...newItem, highlightError: hasOverlap }
    })

    if (overlapDetails.length > 0) {
      overlapDetails.forEach((msg) => toast.error(msg))
      // 👇 Highlight rows in red (update your form fields state)
     // setFields(updatedFields)
      // ❌ Don’t close modal
      return
    }

    // ✅ Proceed with save if no overlaps
   if (edit) {
  const updatePromises = updatedFields.map(async (item) => {
    const gridCost = item.costOfGrid === '-' ? 0 : Number(item.costOfGrid)
    const dgCost = item.costOfDG === '-' ? 0 : Number(item.costOfDG)
    const pvCost = item.costOfPV === '-' ? 0 : Number(item.costOfPV)

    const payload = {
      id: item.id,
      createdBy: Number(userId) || 1,
      siteId: site.siteId,
      gridCost,
      dgCost,
      pvCost,
      effectiveFromDate: item.effectiveFrom,
      effectiveToDate: item.effectiveTo,
      gridEmissionFactor: item.gridEmissionFactor === '-' ? 0 : Number(item.gridEmissionFactor),
      currencyUnits: item.currency,
      status: item.status === "Active" ? 1 : 0,

    }
    return UpdateCurrencyData(payload)
  })
  await Promise.all(updatePromises)
  toast.success('Currency updated successfully!')
  handleClose()  // ✅ close modal here
} else {
  const payloads = updatedFields.map(item => ({
    siteId: site.siteId,
    gridCost: item.costOfGrid === '-' ? 0 : Number(item.costOfGrid),
    dgCost: item.costOfDG === '-' ? 0 : Number(item.costOfDG),
    pvCost: item.costOfPV === '-' ? 0 : Number(item.costOfPV),
    gridEmissionFactor: item.gridEmissionFactor === '-' ? 0 : Number(item.gridEmissionFactor),
    effectiveFromDate: item.effectiveFrom,
    effectiveToDate: item.effectiveTo,
    currencyUnits: item.currency,
    status: item.status === "Active" ? 1 : 0,
    createdBy: Number(userId) || 1,
  }))
  await AddCurrencyData(payloads)
  toast.success('Currency added successfully!')
  handleClose()  // ✅ close modal here too
}
const formatValue = (v: any) => {
  return v === 0 || v === '' || v == null || Number.isNaN(v) ? '-' : v
}

    // ✅ Refresh
    if (selectedSiteId) {
      const controller = new AbortController()
      const fetchCurrency = async (siteId: number) => {
        setLoading(true)
        try {
          const payload = await FetchCurrencyData(siteId)
          const rows = Array.isArray(payload) ? payload : payload.data ?? []
          const mapped: Array<Row> = (rows || []).map((r: any, idx: number) => ({
            id: r.id ?? r.currencyId ?? idx,
            siteName: r.siteName ?? selectedSite,
costOfGrid: formatValue(r.costOfGrid ?? r.gridCost ?? r.costGrid),
costOfDG: formatValue(r.costOfDG ?? r.dgCost ?? r.costDG),
costOfPV: formatValue(r.costOfPV ?? r.pvCost ?? r.costPV),
gridEmissionFactor: formatValue(r.gridEmissionFactor),

            effectiveFrom: r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
            effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
            currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
            status: r.status === 1 ? "Active" : "Inactive",
            action: getActionButtons(r),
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


  console.log('📊 TableValue before render:', tableValue)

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
        tabsData={[]}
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
          download: false,
          uploadDownload: true,
                        downloadTemplate: true,
          Delete: true
        }}
       
      />
    </div>
  )
}

