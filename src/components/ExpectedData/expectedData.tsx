import { useEffect, useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { FetchExpectedData, FindMonthList, AddExpectedData,UpdateExpectedData, } from '@/integrations/Services/expectedDataService'
import type { Field } from '@/types/form'

import { FetchSiteList, commonQuery } from '@/integrations/Services/commonService'
import { useQueriesFnWithId } from '@/utils/common/queryUtils'
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'

/* ---------------------------------- Types --------------------------------- */

interface ExpectedDataProps extends BaseProps {}

/* -------------------------------- HeadCells -------------------------------- */

const headCells: Array<HeadCell> = [
  { id: 'month', label: 'Month', defaultView: true, view: true, filterable: true },
  { id: 'globalHorizontal', label: 'Global Horizontal', defaultView: true, view: true },
  { id: 'horizontalDiffuse', label: 'Horizontal Diffuse', defaultView: true, view: true },
  { id: 'ambientTemperature', label: 'Ambient Temperature', defaultView: true, view: true },
  { id: 'globalIncident', label: 'Global Incident', defaultView: true, view: true },
  { id: 'effectiveGlobal', label: 'Effective Global', defaultView: true, view: true },
  { id: 'energyGrid', label: 'Energy Grid', defaultView: true, view: true },
  { id: 'performanceRatio', label: 'Performance Ratio', defaultView: true, view: true },
  { id: 'action', label: 'Action', defaultView: true, view: true },
]

/* ------------------------------ Form Config ------------------------------ */

const defaultValues = {
    siteName: '',
  year: '',
  month: '',
  globalHorizontal: '',
  horizontalDiffuse: '',
  ambientTemperature: '',
  globalIncident: '',
  effectiveGlobal: '',
  energyGrid: '',
  performanceRatio: '',
}

const fields: Array<Field> = [
   {
    name: 'siteName',
    label: 'Site',
    type: 'text',
    disabled: true,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
  },
  {
    name: 'year',
    label: 'Year',
    type: 'select',
    required: false,
     styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    
  },
  { name: 'month', label: 'Month', type: 'select', required: true,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
  { name: 'globalHorizontal', label: 'Global Horizontal', type: 'text', required: false,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },},
  { name: 'horizontalDiffuse', label: 'Horizontal Diffuse', type: 'text', required: false, styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
  { name: 'ambientTemperature', label: 'Ambient Temperature', type: 'text', required: false, styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
  { name: 'globalIncident', label: 'Global Incident', type: 'text', required: false,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
  { name: 'effectiveGlobal', label: 'Effective Global', type: 'text', required: false,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
  { name: 'energyGrid', label: 'Energy Grid', type: 'text', required: true,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },},
  { name: 'performanceRatio', label: 'Performance Ratio', type: 'text', required: false,  styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, },
]

 const formStyles = {
    label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
    form: 'w-[60%] max-h-[100vh] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] ',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white dark:bg-[var(--primary)] dark:hover:bg-[var(--primary)] dark:text-[var(--primary-foreground)]',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]',
  }

/* =============================== COMPONENT =============================== */

export default function ExpectedData(props: ExpectedDataProps): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess } = props
  const userId = sessionStorage.getItem('userId') || ''

  /* ----------------------------- Site Dropdown ----------------------------- */

  const [siteList, setSiteList] = useState<Array<{ siteId: number; siteName: string }>>([])
  const [selectedSite, setSelectedSite] = useState<string>(getSelectedSiteName())
  const [selectedSiteId, setSelectedSiteId] = useState<number | null>(getSelectedSiteId())
  const [isSiteLoading, setIsSiteLoading] = useState(true)
const currentYear = String(new Date().getFullYear())

  const yearOptions = Array.from({ length: 2031 - 2009 + 1 }, (_, i) =>
    String(2009 + i),
  )

  /* ----------------------------- Filters ----------------------------- */

const [year, setYear] = useState<string>(currentYear)

  /* ----------------------------- Table ----------------------------- */

  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)

  /* ----------------------------- Modal ----------------------------- */

  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [formFields, setFormFields] = useState<any>(defaultValues)

  /* ----------------------------- Month List ----------------------------- */

  const [monthList, setMonthList] = useState<Array<string>>([])
  const [isMonthLoading, setIsMonthLoading] = useState(false)

  /* -------------------------- Fetch Site List -------------------------- */

  useQueriesFnWithId([
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      id: userId,
      setState: (data: Array<{ siteId: number; siteName: string }>) => {
        const list = Array.isArray(data) ? data : []
        setSiteList(list)
        setIsSiteLoading(false)

        if (!list.length) return

        const storedId = getSelectedSiteId()
        const stored = list.find((s) => s.siteId === storedId)

        if (stored) {
          setSelectedSite(stored.siteName)
          setSelectedSiteId(stored.siteId)
        } else {
          setSelectedSite(list[0].siteName)
          setSelectedSiteId(list[0].siteId)
          saveSelectedSite(list[0].siteName, list[0].siteId)
        }
      },
    },
  ])

  /* -------------------------- Fetch Month List -------------------------- */

 useEffect(() => {
  const fetchMonthList = async () => {
    try {
      setIsMonthLoading(true)
      const data = await FindMonthList()

      const months = Array.isArray(data)
        ? data.map((item: any) =>
            String(item.month || item.monthName || item).toUpperCase(), // ✅ HERE
          )
        : []

      setMonthList(months)
    } catch (error) {
      console.error('Error fetching month list:', error)
      toast.error('Failed to fetch month list')
    } finally {
      setIsMonthLoading(false)
    }
  }

  fetchMonthList()
}, [])

  /* -------------------- AUTO FETCH EXPECTED DATA -------------------- */

  useEffect(() => {
    if (!selectedSiteId || !year) return

    let isMounted = true

    const timer = setTimeout(async () => {
      try {
        setLoading(true)

        const data = await FetchExpectedData(
          selectedSiteId,
          Number(year),
        )

        if (!isMounted) return

     const rows: Row[] = (data || []).map((item: any) => ({
      siteName: selectedSite, // Use currently selected site
      year: year || String(new Date().getFullYear()),
  id: item.id,
  month: item.month,

  globalHorizontal: item.globHor,
  horizontalDiffuse: item.diffHor,
  ambientTemperature: item.tAmb,
  globalIncident: item.globInc,
  effectiveGlobal: item.globEff,
  energyGrid: item.eGrid,
  performanceRatio: item.pr,

  action: hasUpdateAccess ? 'Edit' : '',
}))


        setTableValue(rows)

        if (!rows.length) toast.info('No expected data found')
      } catch (err) {
        console.error(err)
        toast.error('Failed to fetch expected data')
      } finally {
        if (isMounted) setLoading(false)
      }
    }, 500)

    return () => {
      isMounted = false
      clearTimeout(timer)
    }
  }, [selectedSiteId, year, hasUpdateAccess])

  /* ----------------------------- CRUD ----------------------------- */

 const handleOpen = () => {
  setFormFields({
    ...defaultValues,
    siteName: selectedSite, // ✅ REQUIRED
   year: year || String(new Date().getFullYear()),      // optional but recommended
  })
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
    setFormFields({
      ...row,
      siteName: row.siteName ?? selectedSite,
      year: row.year ?? year,
    })
    setEdit(true)
    setIsOpen(true)
  }
}
  const options = {
    year: Array.from(
      { length: 2031 - 2009 + 1 },
      (_, i) => String(2009 + i),
    ), // ✅ 2009 → 2031
    month: monthList, // ✅ Month list from API
  }


  const onSubmit = async (data: any) => {
    if (!selectedSiteId) {
      toast.error('Please select a site')
      return
    }

    try {
      // Transform form data to API format
      const apiPayload = {
        siteId: selectedSiteId,
        month: data.month,
        currentYear: Number(data.year) || Number(year),
        globHor: data.globalHorizontal || '',
        diffHor: data.horizontalDiffuse || '',
        tAmb: data.ambientTemperature || '',
        globInc: data.globalIncident || '',
        globEff: data.effectiveGlobal || '',
        eGrid: data.energyGrid || '',
        pr: data.performanceRatio || '',
      }

      if (edit) {
        // Update existing data
        if (!data.id) {
          toast.error('Record ID is missing')
          return
        }

        await UpdateExpectedData({
          id: data.id,
          data: apiPayload,
        })

        // Refresh table data
        const updatedData = await FetchExpectedData(
          selectedSiteId,
          Number(year),
        )

        const rows: Row[] = (updatedData || []).map((item: any) => ({
          siteName: selectedSite,
          year: year || String(new Date().getFullYear()),
          id: item.id,
          month: item.month,
          globalHorizontal: item.globHor,
          horizontalDiffuse: item.diffHor,
          ambientTemperature: item.tAmb,
          globalIncident: item.globInc,
          effectiveGlobal: item.globEff,
          energyGrid: item.eGrid,
          performanceRatio: item.pr,
          action: hasUpdateAccess ? 'Edit' : '',
        }))

        setTableValue(rows)
        toast.success('Updated successfully')
      } else {
        // Add new data
        await AddExpectedData([apiPayload])

        // Refresh table data
        const updatedData = await FetchExpectedData(
          selectedSiteId,
          Number(year),
        )

        const rows: Row[] = (updatedData || []).map((item: any) => ({
          siteName: selectedSite,
          year: year || String(new Date().getFullYear()),
          id: item.id,
          month: item.month,
          globalHorizontal: item.globHor,
          horizontalDiffuse: item.diffHor,
          ambientTemperature: item.tAmb,
          globalIncident: item.globInc,
          effectiveGlobal: item.globEff,
          energyGrid: item.eGrid,
          performanceRatio: item.pr,
          action: hasUpdateAccess ? 'Edit' : '',
        }))

        setTableValue(rows)
        toast.success('Added successfully')
      }

      handleClose()
    } catch (error: any) {
      console.error('Error submitting form:', error)
      toast.error(error?.message || 'Failed to save data')
    }
  }

  const allFunctions = {
    addFn: hasCreateAccess ? handleOpen : undefined,
    optionHandler: handleOptionClick,
  }

  /* -------------------------------- Render -------------------------------- */

  return (
    <div className="m-3">
      {(isSiteLoading || loading) && (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      )}

      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Expected Data"
        functions={allFunctions}
        tabsData={[]}
        tablabel="Expected Data"
        access={{ hasCreateAccess, hasUpdateAccess }}
        customSelectOptions={{
          options: siteList.map((s) => s.siteName),
          selectedValue: selectedSite,
          onChange: (value) => {
            const site = siteList.find((s) => s.siteName === value)
            if (!site) return
            setSelectedSite(site.siteName)
            setSelectedSiteId(site.siteId)
            saveSelectedSite(site.siteName, site.siteId)
          },
        }}
        secondarySelectOptions={{
          label: 'Year',
          options: yearOptions,
          selectedValue: year,
          onChange: setYear,
        }}
        isdropdown
        labeldata="Site:"
        labeldatayear="Year:"
        hide={{
          filter: true,
          download: true,
          uploadDownload: true,
          Delete: true,
        }}
      />

      {isOpen && (
        <Modal open={isOpen} onClose={handleClose}>
          <CustomForm
            initialValues={formFields}
            submitFunction={onSubmit}
            onClose={handleClose}
            fields={fields}
             options={options}
            styles={formStyles}
            label={edit ? 'Update Expected Data' : 'Create Expected Data'}
            buttonLabel={edit ? 'Update' : 'Submit'}
          />
        </Modal>
      )}
    </div>
  )
}
