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

  // 1) Fetch site list using your existing query util (same pattern as EquipmentDetails)
  useQueriesFnWithId([
    {
      queryKey: ['GET_USER_BASE_SITE', userId],
      api: FetchSiteList,
      setState: (data: Array<{ siteId: number; siteName: string }>) => {
        setSiteList(data || [])
        setIsSiteLoading(false)
        if (Array.isArray(data) && data.length > 0) {
          setSelectedSite((prev) => (prev ? prev : data[0].siteName))
          setSelectedSiteId((prev) => (prev ? prev : data[0].siteId))
        }
      },
      id: userId,
    },
  ])

  // Update selectedSiteId when selectedSite changes
  useEffect(() => {
    if (!selectedSite || siteList.length === 0) {
      setSelectedSiteId(null)
      return
    }
    const s = siteList.find((x) => x.siteName === selectedSite)
    setSelectedSiteId(s ? s.siteId : null)
  }, [selectedSite, siteList])

  // 2) Fetch currency data for selected siteId
  useEffect(() => {
    const controller = new AbortController()
    const fetchCurrency = async (siteId: number) => {
      setLoading(true)
      setTableValue([])

      const base = import.meta.env.VITE_DATACOLLECTION_API
      const endpoint = import.meta.env.VITE_GET_CURRENCY_DATA
      const url = `${base}${endpoint}?siteId=${siteId}`

      try {
        const resp = await axios.get(url, { signal: controller.signal })
        // Inspect resp.data shape - handle both object-with-array and direct-array responses
        const payload = resp?.data
        if (!payload) {
          setTableValue([])
          toast.error('No data returned from currency API')
          console.warn('Currency API returned empty payload', { url, resp })
          return
        }

        // If your API returns an object like { data: [...] } adjust accordingly:
        const rows = Array.isArray(payload) ? payload : payload.data ?? []

        // Transform rows to expected Row shape if necessary
        const mapped: Array<Row> = (rows || []).map((r: any, idx: number) => {
          // Try to map common keys — you can adjust these to match the real API response fields
          return {
            id: r.id ?? r.currencyId ?? idx,
            siteName: r.siteName ?? selectedSite,
            costOfGrid: r.costOfGrid ?? r.gridCost ?? r.costGrid ?? '',
            costOfDG: r.costOfDG ?? r.dgCost ?? r.costDG ?? '',
            costOfPV: r.costOfPV ?? r.pvCost ?? r.costPV ?? '',
            effectiveFrom: r.effectiveFrom ?? r.fromDate ?? r.effective_from ?? '',
            effectiveTo: r.effectiveTo ?? r.toDate ?? r.effective_to ?? '',
            currency: r.currency ?? r.currencyCode ?? '',
            // include original object for editing if needed
            __raw: r,
          }
        })

        setTableValue(mapped)
      } catch (err: any) {
        // Detailed logging to help troubleshoot the error you were seeing
        console.error('Error fetching currency data:', err)
        if (axios.isCancel(err)) {
          // ignore cancel
        } else {
          // Try to extract a helpful message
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
      // no site selected -> empty table
      setTableValue([])
    }

    return () => controller.abort()
  }, [selectedSiteId, selectedSite])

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
    // Only allow add if user hasCreateAccess
    if (!hasCreateAccess) {
      toast.error('You do not have permission to add cost records.')
      return
    }
    setFormFields({
      siteName: selectedSite,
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
      // If you stored original raw object in __raw, pass it to form so fields map correctly
      const payload = row.__raw ?? row
      // Normalize dates if needed
      setFormFields({
        ...payload,
        siteName: row.siteName ?? selectedSite,
      })
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }

  const tabs: Array<Tab> = [{ label: 'All Costs', value: 'all' }]

  // UI: show loader while sites loading OR currency loading
  if (isSiteLoading || loading) return <Loader />

  return (
    <div className="m-2.5">
      {isOpen && (
        <Modal open={isOpen} onClose={handleClose}>
          <div className="flex justify-center items-center h-full">
            <CustomForm
              initialValues={formFields || {}}
              submitFunction={(data) => {
                // TODO: call POST/PUT API here (Add or Update)
                toast.success(edit ? 'Cost updated successfully!' : 'Cost added successfully!')
                handleClose()
                // optional: refetch currency after add/update
                if (selectedSiteId) {
                  // trigger by resetting selectedSiteId to itself will re-run effect
                  setSelectedSiteId((s) => (s ? s : s))
                }
              }}
              onClose={handleClose}
              fields={fields}
              options={options}
              label={edit ? 'Update Cost' : 'Add Cost'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </div>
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
