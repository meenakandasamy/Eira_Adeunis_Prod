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
  { name: 'month', label: 'Month', type: 'text', required: true,  styles: {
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
  label: 'text-sm font-bold mb-1',
  container: 'flex items-center justify-center min-h-screen p-4',
  form: 'w-[90%] md:w-[70%] border rounded-xl p-5 shadow-xl bg-white',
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

  const yearOptions = Array.from({ length: 2031 - 2009 + 1 }, (_, i) =>
    String(2009 + i),
  )

  /* ----------------------------- Filters ----------------------------- */

  const [year, setYear] = useState<string>('')

  /* ----------------------------- Table ----------------------------- */

  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [loading, setLoading] = useState(false)

  /* ----------------------------- Modal ----------------------------- */

  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)
  const [formFields, setFormFields] = useState<any>(defaultValues)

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
    year: year || '',       // optional but recommended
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

  
}


  const onSubmit = (data: any) => {
    if (edit) {
      setTableValue((prev) =>
        prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)),
      )
      toast.success('Updated successfully')
    } else {
      setTableValue((prev) => [
        ...prev,
        { id: prev.length + 1, ...data, action: 'Edit' },
      ])
      toast.success('Added successfully')
    }
    handleClose()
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
          label: 'Year:',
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
