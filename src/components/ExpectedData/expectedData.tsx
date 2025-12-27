import { useEffect, useState } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { FetchExpectedData } from '@/integrations/Services/expectedDataService'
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
  { name: 'month', label: 'Month', type: 'text', required: true },
  { name: 'globalHorizontal', label: 'Global Horizontal', type: 'text', required: true },
  { name: 'horizontalDiffuse', label: 'Horizontal Diffuse', type: 'text', required: true },
  { name: 'ambientTemperature', label: 'Ambient Temperature', type: 'text', required: true },
  { name: 'globalIncident', label: 'Global Incident', type: 'text', required: true },
  { name: 'effectiveGlobal', label: 'Effective Global', type: 'text', required: true },
  { name: 'energyGrid', label: 'Energy Grid', type: 'text', required: true },
  { name: 'performanceRatio', label: 'Performance Ratio', type: 'text', required: true },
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
    setFormFields(defaultValues)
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
      setFormFields(row)
      setEdit(true)
      setIsOpen(true)
    }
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
            styles={formStyles}
            label={edit ? 'Update Expected Data' : 'Create Expected Data'}
            buttonLabel={edit ? 'Update' : 'Submit'}
          />
        </Modal>
      )}
    </div>
  )
}
