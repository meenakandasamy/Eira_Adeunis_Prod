import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  useMutationFn,
  useQueriesFnWithIdd,
  useQueriesmultiiId,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import {
  AlarmService,
  AlarmQuery,
  UpdateAcknowledge,
} from '@/integrations/Services/alarmService'
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'
import { formatDateTimeDDMMYYYY, formatDate } from '@/utils/Dateformat'
interface AlarmProps extends BaseProps {}

interface Site {
  siteId: number
  siteName: string
}

export default function Alarm() {
  const userId = sessionStorage.getItem('userId') || ''
  const [siteData, setSiteData] = useState<Site[]>([])
  const [Userdefine, setUserdefine] = useState<Row[]>([])
  const [selectedSite, setSelectedSite] = useState(getSelectedSiteName())
  const [siteIdData, setSiteIdData] = useState<number | null>(
    getSelectedSiteId(),
  )

  const [formFields, setFormFields] = useState<any>({})
  const [isOpen, setIsOpen] = useState(false)
  const siteId = siteIdData
  console.log(siteIdData, 'siteIdData')

  const today = new Date()
  const toDate = today.toISOString().split('T')[0]

  const twoDaysAgo = new Date()
  twoDaysAgo.setDate(twoDaysAgo.getDate() - 3)
  const fromDate = twoDaysAgo.toISOString().split('T')[0]

  const headCells: HeadCell[] = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    {
      id: 'equipmentName',
      label: 'Equipment Name',
      view: true,
      filterable: true,
    },
    {
      id: 'errorMessage',
      label: 'Error Message',
      view: true,
      filterable: true,
    },
    { id: 'eventTime', label: 'Event Time', view: true, filterable: true },
    { id: 'priority', label: 'Priority', view: true, filterable: true },
    //  { id: 'eventOccurence', label: 'Occurence', view: true, filterable: true },
    { id: 'alertFlag', label: 'Alert Flag', view: true, filterable: true },
    { id: 'ackflag', label: 'Acknowledge', view: true, filterable: true },
  ]
  const history: HeadCell[] = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    {
      id: 'equipmentName',
      label: 'Equipment Name',
      view: true,
      filterable: true,
    },
    {
      id: 'errorMessage',
      label: 'Error Message',
      view: true,
      filterable: true,
    },
    { id: 'eventTime', label: 'Event Time', view: true, filterable: true },
    { id: 'endTime', label: 'End Time', view: true, filterable: true },
    { id: 'priority', label: 'Priority', view: true, filterable: true },
    { id: 'alertFlag', label: 'Alert Flag', view: true, filterable: true },
    { id: 'ackFlag', label: 'Alert Status', view: true, filterable: true },
  ]
  const [tableValue, setTableValue] = useState<Row[]>([])
  const [activeData, setActiveAlarms] = useState<Row[]>([])
  const [tabValue, setTabValue] = useState<string>('activedata')
  useEffect(() => {
    if (siteIdData === null) {
      const storedId = getSelectedSiteId()
      if (storedId) setSiteIdData(storedId)
    }
  }, [siteIdData])

  const rows = tabValue === 'activedata' ? activeData : tableValue
  const tableHead = tabValue === 'history' ? history : headCells
  console.log(activeData, 'activeData')
  // utils/dateFormatter.ts
  const formatDateTime = (value: string | null) => {
    if (!value) return null

    // "19:12:2025 14:00"
    const [datePart, timePart] = value.split(' ')
    const [dd, mm, yyyy] = datePart.split(':')

    return `${yyyy}-${mm}-${dd} ${timePart}`
  }
  const formatDateTimeWithoutSeconds = (date: string | null) => {
    if (!date) return '-'

    // works for: "2025-12-20 11:45:13" or ISO strings
    const d = new Date(date.replace(' ', 'T'))

    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    const hh = String(d.getHours()).padStart(2, '0')
    const min = String(d.getMinutes()).padStart(2, '0')

    return `${yyyy}-${mm}-${dd} ${hh}:${min}`
  }

  useEffect(() => {
    if (siteData.length > 0 && (!selectedSite || !siteIdData)) {
      setSiteIdData(siteData[0].siteId)
      setSelectedSite(siteData[0].siteName)
      // Save the default site to localStorage
      saveSelectedSite(siteData[0].siteName, siteData[0].siteId)
    }
  }, [siteData, selectedSite, siteIdData])

  const stateCallQuery = [
    {
      queryKey: AlarmQuery.GET_ALL_SITE_DETAILS,
      api: AlarmService.FetchAllSiteDetails,
      setState: setSiteData,
      id: userId,
    },
    //     {
    //       queryKey: AlarmQuery.GET_ALL_SITE_ERROR_LIST,
    //       api: AlarmService.FetchErrorListBySiteId,
    //       setState: (data: any) => {
    //         const formattedData = data.map((item: any) => {

    //           return {
    //             ...item,
    //                priority:item.priority===1?"Low":item.priority===2?"Medium":'High',

    // lastOccurence:formatDateTimeDDMMYYYY(item.lastOccurence),
    //           };
    //         });
    //         setTableValue(formattedData);
    //       },
    //       id: siteIdData,
    //     },
  ]
  const statueinverter = [
    {
      queryKey: AlarmQuery.GET_ALL_SITE_DETAILS,
      api: AlarmService.FetchAllUserDefine,
      args: [siteIdData, userId],
      setState: (response: any) => {
        const formattedData = response.map((item: any) => {
          // Original example: "05:11:2025 12:35"
          const [day, month, rest] = item.timestamp.split(':')
          const [year, time] = rest.trim().split(' ')

          // Construct formatted date string: yyyy-mm-dd hh:mm
          const formattedTimestamp = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')} ${time}`

          return {
            ...item,
            timestamp: formattedTimestamp,
          }
        })

        setUserdefine(formattedData)
      },
    },
  ]

  useQueriesFnWithIdd(statueinverter)
  const statusmulti = [
    {
      queryKey: AlarmQuery.GET_ACTIVE_ALARMS,
      api: AlarmService.FetchAllActive,
      setState: (data: any) => {
        if (!Array.isArray(data)) return

        const formattedData = data
          .map((item: any) => {
            return {
              ...item,
              _rawDate: new Date(item.lastOccurence),
              endTime: formatDateTime(item.endTime),
              priority:
                item.priority === 1
                  ? 'Low'
                  : item.priority === 2
                    ? 'Medium'
                    : 'High',
            }
          })
          .sort((a: any, b: any) => b._rawDate - a._rawDate)

        setActiveAlarms(formattedData)
      },

      args: [toDate, toDate, siteId],
    },
    {
      queryKey: AlarmQuery.GET_ALL_SITE_ERROR_LIST,
      api: AlarmService.FetchErrorListBySiteId,
      setState: (data: any) => {
        if (!Array.isArray(data)) return

        const formattedData = data
          .map((item: any) => {
            return {
              ...item,
              _rawDate: new Date(item.lastOccurence),
              eventTime: formatDateTime(item.eventTime),
              ackDate: formatDateTimeWithoutSeconds(item.ackDate),
                 ackFlag:
                item.ackFlag === true&& item.endTime !== null
                  ? 'Released'
                  :item.ackFlag === true?'Acknowledged': item.endTime === null
                    ? 'Active'
                    : 'Released',
              endTime:
                item.ackFlag === true
                  ? formatDateTimeWithoutSeconds(item.ackDate)
                  : formatDateTime(item.endTime),
           
              priority:
                item.priority === 1
                  ? 'Low'
                  : item.priority === 2
                    ? 'Medium'
                    : 'High',
            }
          })
          .sort((a: any, b: any) => b._rawDate - a._rawDate) // latest first

        setTableValue(formattedData)
      },

      args: [fromDate, toDate, siteId],
    },
  ]

  useQueriesmultiiId(statusmulti)

  const { isLoading, isError } = useQueriesFnWithId(stateCallQuery)

  // Removed user defined query as per requirement

  const handleChangeSite = (value: string) => {
    const found = siteData.find((site) => site.siteName === value)
    if (found) {
      setSelectedSite(value)
      setSiteIdData(found.siteId)
      saveSelectedSite(value, found.siteId)
    }
  }

  // Table row click option handler
  const allFunctions = {
    optionHandler: (option: string, row: Row) => {
      if (option === 'View') {
        setFormFields(row)
        setIsOpen(true)
      }
    },
  }

  const fields = [
    { name: 'siteName', label: 'Site Name', type: 'text', readOnly: true },
    { name: 'displayName', label: 'Equipment Name', type: 'text' },
    { name: 'errorCode', label: 'Error Code', type: 'text' },
    { name: 'errorMessage', label: 'Error Message', type: 'text' },
    {
      name: 'lastOccurence',
      label: 'Event Time',
      type: 'text',
      readOnly: true,
    },
    { name: 'eventOccurence', label: 'Occurrence', type: 'text' },
    { name: 'priority', label: 'Priority', type: 'text' },
    { name: 'dcCapacity', label: 'Capacity', type: 'text' },
  ]

  const tabs: Tab[] = [
    { label: 'Active', value: 'activedata' },
    { label: 'History', value: 'history' },
  ]

  const handleTabChange = (value: string) => {
    setTabValue(value)
  }
  const putMutation = useMutationFn(
    UpdateAcknowledge,
    AlarmQuery.GET_ACTIVE_ALARMS,
    AlarmQuery.GET_ALL_SITE_ERROR_LIST,
  )
  function handleAcknowledgeChange(updatedRow: Row) {
    console.log(updatedRow)

    const now = new Date()

    const formatDateTime = (date: Date) => {
      const pad = (n: number) => String(n).padStart(2, '0')
      return (
        `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
        `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
      )
    }

    const payload = {
      ackFlag: updatedRow?.ackFlag,
      errorId: updatedRow?.errorId,
      ackDate: formatDateTime(now),
    }

    putMutation.mutate(
      {
        alertFlag: updatedRow?.alertFlag,
        error: payload,
      },
      {
        onSuccess: () => {
          toast.success(`Acknowledge on ${formatDateTime(now)}`)
        },
        onError: (error: Error) => {
          toast.error(`Failed to add report: ${error}`)
        },
      },
    )

    setActiveAlarms((prevRows) =>
      prevRows.map((row) =>
        row.errorId === updatedRow.errorId ? updatedRow : row,
      ),
    )

    setTableValue((prevRows) =>
      prevRows.map((row) =>
        row.errorId === updatedRow.errorId ? updatedRow : row,
      ),
    )
  }
  return (
    <div className="m-2.5">
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <CustomTable
          headcells={tableHead}
          rows={rows}
          pageName="Alarm"
          functions={allFunctions}
          labeldata="site:"
          tablabel="Alarms"
          onTabChange={handleTabChange as (val: String) => void}
          tabsData={tabs}
          customSelectOptions={{
            options: siteData.map((x) => x.siteName),
            selectedValue: selectedSite,
            onChange: handleChangeSite,
          }}
          onAcknowledgeChange={handleAcknowledgeChange}
          access={{ hasCreateAccess: false, hasUpdateAccess: false }}
          hide={{
            add: true,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
            downloadTemplate: true,
          }}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto bg-white p-4 rounded">
              <CustomForm
                initialValues={formFields}
                submitFunction={() => setIsOpen(false)}
                onClose={() => setIsOpen(false)}
                fields={fields}
                label="Alarm Details"
                buttonLabel="Close"
                options={{}}
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  )
}
