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
import { Edit, Trash2 } from 'lucide-react';
import { number } from 'zod'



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

   useEffect(() => {
    console.log('Modal open state changed:', isOpen)
  }, [isOpen])

  const headCells: Array<HeadCell> = [
    { id: 'costOfGrid', label: 'Cost of Grid', defaultView: true, view: true, filterable: true },
    { id: 'costOfDG', label: 'Cost of DG', defaultView: true, view: true, filterable: true },
    { id: 'costOfPV', label: 'Cost of PV', defaultView: true, view: true, filterable: true },
    { id: 'gridEmissionFactor', label: 'Grid Emission Factor', defaultView: true, view: true, filterable: true },
    { id: 'effectiveFrom', label: 'Effective From', defaultView: true, view: true, filterable: true },
    { id: 'effectiveTo', label: 'Effective To', defaultView: true, view: true, filterable: true },
    { id: 'currency', label: 'Currency', defaultView: true, view: true, filterable: true },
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
    console.log('📍 Selected site:', selectedSite)
    console.log('📍 Site list:', siteList)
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
          costOfGrid: r.costOfGrid === 0 || r.gridCost === 0 || r.costGrid === 0 ? '-' : 
                     (r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '-'),
          costOfDG: r.costOfDG === 0 || r.dgCost === 0 || r.costDG === 0 ? '-' : 
                   (r.costOfDG ?? r.dgCost ?? r.costDG ?? '-'),
          costOfPV: r.costOfPV === 0 || r.pvCost === 0 || r.costPV === 0 ? '-' : 
                   (r.costOfPV ?? r.pvCost ?? r.costPV ?? '-'),
          gridEmissionFactor: r.gridEmissionFactor ?? '-',
          effectiveFrom:
            r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
          effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
          currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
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
    <button
      onClick={() => handleDelete(r.id ?? r.currencyId)}
      className="text-red-500 hover:text-red-700 p-1 rounded"
      title="Delete"
    >
      <Trash2 className="w-5 h-5" />
    </button>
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

const handleDelete = async (id: string | number) => {
  if (!hasUpdateAccess) {
    toast.error('You do not have permission to delete cost records.')
    return
  }

  if (!id) {
    toast.error('Invalid record ID for deletion.')
    return
  }

  try {
    // Call the delete service
    await currencyServices.DeleteCurrencyData(id)
    toast.success('Currency record deleted successfully!')

    // Update table locally to remove deleted record
    setTableValue(prev => prev.filter(row => row.id !== id))
  } catch (err: any) {
    console.error('Error deleting currency:', err)
    toast.error(err?.message || 'Failed to delete currency record')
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
    const normalizeDate = (value: any) => {
  if (!value) return ''
  try {
    const d = new Date(value)
    return d.toISOString().split('T')[0]
  } catch {
    return value
  }
}

// Prepare just the clicked record
const editData = [{
  id: row.id ?? row.currencyId ?? 0,
  costOfGrid: String(row.gridCost ?? row.costOfGrid ?? ''),
  costOfDG: String(row.dgCost ?? row.costOfDG ?? ''),
  costOfPV: String(row.pvCost ?? row.costOfPV ?? ''),
  gridEmissionFactor: Number(row.gridEmissionFactor ?? ''),
  effectiveFrom: normalizeDate(row.effectiveFromDate ?? row.effectiveFrom ?? row.fromDate),
  effectiveTo: normalizeDate(row.effectiveToDate ?? row.effectiveTo ?? row.toDate),
  currency: row.currencyUnits ?? row.currency ?? 'USD',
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
    <button
      onClick={() => handleDelete(r.id ?? r.currencyId)}
      className="text-red-500 hover:text-red-700 p-1 rounded"
      title="Delete"
    >
      <Trash2 className="w-5 h-5" />
    </button>
  </div>
);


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
        // For update - handle all records in the data array
        const updatePromises = data.map(async (item) => {
          // Convert string values to appropriate types
          const gridCost = item.costOfGrid === '-' ? 0 : Number(item.costOfGrid);
          const dgCost = item.costOfDG === '-' ? 0 : Number(item.costOfDG);
          const pvCost = item.costOfPV === '-' ? 0 : Number(item.costOfPV);
          
          const payload = {
            id: item.id,
            createdBy: Number(userId) || 1,
            status: 1,
            siteId: site.siteId,
            gridCost: gridCost,
            dgCost: dgCost,
            pvCost: pvCost,
            effectiveFromDate: item.effectiveFrom,
                       gridEmissionFactor: item.gridEmissionFactor === '-' ? 0 : Number(item.gridEmissionFactor),
            effectiveToDate: item.effectiveTo,
            currencyUnits: item.currency,
          }
          return UpdateCurrencyData(payload);
        });
        
        await Promise.all(updatePromises);
        toast.success('Currency updated successfully!')
      } else {
        // For add - multiple records
        const payloads = data.map(item => ({
           siteId: site.siteId,
           gridCost: item.costOfGrid === '-' ? 0 : Number(item.costOfGrid),
           dgCost: item.costOfDG === '-' ? 0 : Number(item.costOfDG),
           pvCost: item.costOfPV === '-' ? 0 : Number(item.costOfPV),
           gridEmissionFactor: item.gridEmissionFactor === '-' ? 0 : Number(item.gridEmissionFactor),
           effectiveFromDate: item.effectiveFrom,
           effectiveToDate: item.effectiveTo,
           currencyUnits: item.currency,
         }))
       // Check for overlapping date ranges before submit
// --- Enhanced overlap detection with detailed feedback and highlighting ---
// --- Simplified overlap detection with user-friendly toast ---
// --- Simplified overlap detection with user-friendly toast and form highlighting ---
let hasOverlap = false
const overlappingIndices: number[] = []
let firstOverlap: { from: string; to: string } | null = null

data.forEach((item, idx) => {
  const fromDate = new Date(item.effectiveFrom)
  const toDate = new Date(item.effectiveTo)

  tableValue.forEach(row => {
    const existingFrom = new Date(row.effectiveFrom)
    const existingTo = new Date(row.effectiveTo)

    if (fromDate <= existingTo && toDate >= existingFrom) {
      hasOverlap = true
      overlappingIndices.push(idx)
      if (!firstOverlap) {
        firstOverlap = { from: item.effectiveFrom, to: item.effectiveTo }
      }
    }
  })
})

if (hasOverlap && firstOverlap) {
  // Show clear toast
  toast.error(
    `This date range already exists for the selected site.\n• Your range ${firstOverlap.from} → ${firstOverlap.to} overlaps.`,
    { duration: 7000 }
  )

  // Keep all data exactly as user entered, but mark overlaps red
  setFormFields((prev) =>
    prev.map((field, index) =>
      overlappingIndices.includes(index)
        ? { ...field, highlight: true } // red border only for overlapped
        : { ...field, highlight: false }
    )
  )

  // ❌ Stop submit & do NOT close modal
  return
}




await AddCurrencyData(payloads)
toast.success('Currency added successfully!')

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
              costOfGrid: r.costOfGrid === 0 || r.gridCost === 0 || r.costGrid === 0 ? '-' : 
                         (r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '-'),
              costOfDG: r.costOfDG === 0 || r.dgCost === 0 || r.costDG === 0 ? '-' : 
                       (r.costOfDG ?? r.dgCost ?? r.costDG ?? '-'),
              costOfPV: r.costOfPV === 0 || r.pvCost === 0 || r.costPV === 0 ? '-' : 
                       (r.costOfPV ?? r.pvCost ?? r.costPV ?? '-'),
              gridEmissionFactor: r.gridEmissionFactor ?? '-',
              effectiveFrom:
                r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? r.effectiveFromDate ?? '',
              effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? r.effectiveToDate ?? '',
              currency: r.currency ?? r.currencyCode ?? r.currencyUnits ?? '',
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
  } finally {
  // Close the modal only if form submitted successfully and no overlap
  if (!hasOverlap && !Object.keys(dateErrors).length) {
    handleClose()
  }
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

