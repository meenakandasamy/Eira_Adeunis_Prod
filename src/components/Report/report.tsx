import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { ReportDTO, ReportUpdateDTO } from '@/modal/reportDto'
import DraggableList from './../ui/draggableList'
import type { DraggableItem } from './../ui/draggableList'
import type { Field } from '@/types/form'

import { useRouter } from '@tanstack/react-router'
import type { BaseProps } from '@/types/common'
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  UpdateReportsById,
  AddNewReports,FetchReportDownload,FetchcsvReportDownload
} from '@/integrations/Services/reportService'
import {
  ReportsQuery,
  Reportsservices,
} from '@/integrations/Services/reportService'
interface Report extends BaseProps {}
export const Report = (props: Report): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const userId = Number(sessionStorage.getItem('userId'))
  interface customerdata {
    customerId: number
    customerName?: string
  }
  interface status {
    value: number
    label?: string
  }
  interface siteName {
    siteId: number
    siteName?: string
  }
  interface Parameter {
    parameterId: number
    parameterName?: string
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'siteName',
      label: 'Site Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'reportName',
      label: 'Report Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'range',
      label: 'Frequency',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'parameterName',
      label: 'Parameter Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'emailId',
      label: 'Email Id',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'exportType',
      label:'Export File Format',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'status',
      label: 'Status',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'actiondownload',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]
  const [tabvalue, setTabvalue] = useState<String>('siteReport')

  const defaultValues = {
    status: 'Active',
    reportType: tabvalue,
    emailId_CC: '',
    emailId: '',
    reportName: '',
    range: '',
    emailIdCC: '',
    parameterId: '',
    exportType:'',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  
  const [exporttype,setExporttype]= useState<String>('')
  const [status, setStatus] = useState<Array<status>>([])
  const [reportId, setReportId] = useState<Number>(0)
  const [siteName, setSiteName] = useState<Array<siteName>>([])
  const [apicall, setisApicall] = useState<boolean>(false)
  const [reportdata, setReportdata] = useState<Array<any>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Parameter, setParameter] = useState<Array<Parameter>>([])
  const [customerdata, setCustomer] = useState<Array<customerdata>>([])

  const [availableParameters, setAvailableParameters] = useState<
    DraggableItem[]
  >([])
  const [selectedParameters, setSelectedParameters] = useState<DraggableItem[]>(
    [],
  )
  console.log(exporttype);
  
 useEffect(() => {
      if (!Array.isArray(Parameter) || Parameter.length === 0) return
if (isOpen) return; 
  const exportType = formFields?.exportType
  console.log('Filtering for:', exportType)

  const filteredParameters = Parameter.filter((p: any) => {
    if (!exportType) return true
    if (exportType === 'CSV') return p.reportType?.toLowerCase() === 'csv'
    if (exportType === 'PDF') return p.reportType?.toLowerCase() === 'pdf'
    return false
  })

    const paramMap = new Map<number, string>()
    filteredParameters.forEach((p) => {
      const id = Number(p.parameterId)
      if (!Number.isNaN(id)) paramMap.set(id, String(p.parameterName).trim())
    })

    // mapped dropdown items (unchanged)
    const mapped = filteredParameters.map((param) => ({
      id: String(param.parameterId),
      content: <div>{param.parameterName}</div>,
    }))
    setAvailableParameters(mapped)
    setSelectedParameters([])

    if (tableValue.length > 0) {
      const updatedTableValue = tableValue.map((item) => {
        let parameterName = item.parameterName || ''

        // helper: normalize parameterIds into number array
        const normalizeIds = (raw: any): number[] => {
          if (raw == null) return []
          if (Array.isArray(raw)) {
            return raw
              .map((v) => (typeof v === 'string' ? v.trim() : v))
              .map(Number)
              .filter((n) => !Number.isNaN(n))
          }
          if (typeof raw === 'number') return [raw]
          if (typeof raw === 'string') {
            // split by anything that's not a digit (commas, pipes, spaces)
            const parts = raw.split(/[^0-9]+/).filter(Boolean)
            return parts.map(Number).filter((n) => !Number.isNaN(n))
          }
          return []
        }

        const ids = normalizeIds(item.parameterIds)

        if (ids.length > 0) {
          // map ids -> names using paramMap (preserve given order)
          const names = ids
            .map((id) => paramMap.get(id) ?? '')
            .filter((n) => n !== '')
            .join(', ')

          parameterName = names
        } else {
          // Fallback: item.parameterIds not present or empty.
          // Try to detect known parameter names inside the existing parameterName string
          // and produce a comma-separated list in the original order.
          const rawNameStr = String(item.parameterName || '').trim()

          if (rawNameStr) {
            // find occurrences of each known parameter name and keep those that appear
            // preserve order by indexOf in the raw string
            const found: { name: string; idx: number }[] = []
            for (const [_, name] of paramMap) {
              const idx = rawNameStr.indexOf(name)
              if (idx !== -1) found.push({ name, idx })
            }
            if (found.length > 0) {
              // sort by where they appear in the raw string
              found.sort((a, b) => a.idx - b.idx)
              const names = Array.from(new Set(found.map((f) => f.name))).join(
                ', ',
              )
              parameterName = names
            } else {
              // Last-resort: try to split concatenated words by detecting boundaries between a
              // lowercase char followed by an uppercase char or common separators and join with comma+space.
              const heuristic = rawNameStr
                .replace(/[_|\/\\]/g, ', ')
                // insert a comma between a lowercase letter or digit followed by an uppercase letter (e.g. "SiteDetailsDaily" -> "SiteDetails, Daily")
                .replace(/([a-z0-9])([A-Z])/g, '$1, $2')
                .replace(/,\s*,+/g, ',')
                .replace(/\s{2,}/g, ' ')
                .trim()
              parameterName = heuristic !== rawNameStr ? heuristic : rawNameStr
            }
          } else {
            parameterName = ''
          }
        }

        return {
          ...item,
          parameterName,
        }
      })

      setTableValue(updatedTableValue)
    }
  }, [Parameter, exporttype, isOpen,formFields?.exportType,])
  const [currentReportId, setCurrentReportId] = useState<string>('')
  const Id = sessionStorage.getItem('userId')
useQueriesFn([
   
    {
      queryKey: ReportsQuery.GET_ALL_PARAMETER,
      api: Reportsservices.FetchAllParameter,
     setState: (data: Array<any>) => {
  const updated = data.map((item) => {
    if (item.parameterName === "Sitedetails") {
      return { ...item, parameterName: "Site Details" };
    }
    if (item.parameterName === "SpecificYield HeatMap") {
      return { ...item, parameterName: "Specific Yield HeatMap" };
    }
     if (item.parameterName === "Inverter SpecificYield Details") {
      return { ...item, parameterName: "Inverter Specific Yield Details" };
    }
    //   if (item.parameterName === "Actual and Irradiation Chart") {
    //   return { ...item, parameterName: "Energy Generation and Insolation Chart" };
    // }
        if (item.parameterName?.includes("Irradiation")) {
      return {
        ...item,
        parameterName: item.parameterName.replace(
          "Irradiation",
          "Insolation"
        )
      }
    }
    return item;
  });

  setParameter(updated);
}

    },

    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ])
  const putMutation = useMutationFn(
    UpdateReportsById,
    ReportsQuery.GET_ALL_REPORTS,
  )
  const downloadReportMutation = useMutationFn(
      FetchReportDownload,
    ReportsQuery.GET_ALL_REPORTS,
)
  const downloadcsvReportMutation = useMutationFn(
      FetchcsvReportDownload,
    ReportsQuery.GET_ALL_REPORTS,
)

  const postMutation = useMutationFn(
    AddNewReports,
    ReportsQuery.GET_ALL_REPORTS,
  )
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: setSiteName,
      id: Id,
    },
    // {
    //   queryKey:ReportsQuery.GET_ALL_REPORTS,
    //   api: Reportsservices.FetchReportDownload,
    //   setState: setReportdata,
    //   id: reportId,
    // },
     {
      queryKey: ReportsQuery.GET_ALL_REPORTS,
      api: Reportsservices.FetchAllReportss,
setState: (data: Array<Row>) => {
  const parameterLabelMap: Record<string, string> = {
    Sitedetails: 'Site Details',
    'SpecificYield HeatMap': 'Specific Yield HeatMap',
    'Inverter SpecificYield Details': 'Inverter Specific Yield Details',
    'Actual and Irradiation Chart':
      'Energy Generation and Insolation Chart',
  }

  const modified = data.map((item) => {
    let parameterName = item.parameterName
    if (Array.isArray(parameterName)) {
      parameterName = parameterName
        .map((p) => parameterLabelMap[p] ?? p)
        .join(', ')
    } else {
      parameterName = parameterLabelMap[parameterName] ?? parameterName
    }

    return {
      ...item,
      status: item.status === 1 ? 'Active' : 'Inactive',
      range:
        item.range === 'DGR'
          ? 'Predefined daily report'
          : item.range,
      parameterName,
    }
  })
  setTableValue(modified)
}
,

      id:Id
    },
  ]
    const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)
  function onSubmit(data: ReportDTO): void {
            setisApicall(true)
    try {
      const site = siteName.find((v) => v.siteName === String(data.siteName))
      const statusData = status.find((v) => v.label === String(data.status))
      const processEmailArray = (emailString?: string): string[] => {
        if (!emailString) return []
        return emailString
          .split(',')
          .map((email) => email.trim())
          .filter(Boolean)
      }
      const parameterIds = selectedParameters.map((param) => Number(param.id))

      if (data.range !== 'Predefined daily report' && parameterIds.length === 0) {
        toast.error('Please select at least one parameter for this report type')
        return
      }

      const payload: ReportDTO = {
        userId: Number(userId),
        range: data.range==='Predefined daily report'?'DGR':data.range,
        reportName: data.reportName,
        status: Number(statusData.value),
        emailId: processEmailArray(data.emailId as string),
        emailId_CC: processEmailArray(data.emailId_CC as string),
        siteId: Number(site.siteId),
        categoryName: 'singleSites',
        isAbtMeter: false,
        exportType: data.exportType,
        parameterIds: data.range !== 'Predefined daily report' ? parameterIds : [1, 2, 8],
      }
      postMutation.mutate(
        { report: payload },
        {
          onSuccess: () => {
            toast.success('Report added successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setSelectedParameters([])
                                          setisApicall(false)
          },
          onError: (error: Error) => {
                                          setisApicall(false)
            const errorMessage =
              error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to add report: ${errorMessage}`)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Submission error'
      toast.error(`Error preparing report: ${errorMessage}`)
    }
  }

  function onUpdate(data: ReportUpdateDTO & { reportId?: string }): void {
            setisApicall(true)
    try {
      const site = siteName.find((v) => v.siteName === String(data.siteName))
      const statusData = status.find((v) => v.label === String(data.status))

      const processEmailArray = (emailString?: string): string[] => {
        if (!emailString) return []
        return emailString
          .split(',')
          .map((email) => email.trim())
          .filter(Boolean)
      }
      const parameterIds = selectedParameters.map((param) => Number(param.id))

      if (data.range !== 'Predefined daily report' && parameterIds.length === 0) {
        toast.error('Please select at least one parameter for this report')
        return
      }

      const payload: ReportUpdateDTO = {
        userId: Number(userId),
        range: data.range==='Predefined daily report'?'DGR':data.range,
        reportName: data.reportName,
        status: Number(statusData.value),
        emailId: processEmailArray(data.emailId as string),
        emailId_CC: processEmailArray(data.emailId_CC as string),
        siteId: Number(site.siteId),
        isAbtMeter: false,
        exportType: data.exportType,
        categoryName: 'singleSites',
        parameterIds: data.range !== 'Predefined daily report' ? parameterIds : [1, 2, 8],
      }
      putMutation.mutate(
        { ReportsId: currentReportId, Reports: payload },
        {
          onSuccess: () => {
            toast.success('Report updated successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setSelectedParameters([])
                                          setisApicall(false)
          },
          onError: (error: any) => {
                                          setisApicall(false)
            toast.error(`Failed to update report: ${error.message || error}`)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Update error'
      toast.error(`Error preparing report update: ${errorMessage}`)
    }
  }

  const fields: Array<Field> = [
    {
      name: 'reportName',
      label: 'Report Name',
      type: 'text',
      required: true,
      placeholder: 'Site Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'select',
      required: true,
      placeholder: 'Site Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'emailId',
      label: 'Email Id',
      type: 'text',
      required: true,
      placeholder: 'EmailId',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    // {
    //   name: 'emailId_CC',
    //   label: 'CC EmailId',
    //   type: 'text',
    //   // required:true,
    //   placeholder: 'EmailId',
    //   styles: {
    //     wrapper: 'flex flex-col gap-1',
    //     label: 'text-sm font-medium text-gray-500',
    //     input:
    //       'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    //   },
    // },
    {
      name: 'exportType',
      label: 'Export File Format',
      required: true,
      type: 'select',
      placeholder: '',
      disabled: edit,
      onChange: (name: string, value: any) => {
          const filtered = Parameter.filter((p: any) => {
    if (value === 'CSV') return p.reportType?.toLowerCase() === 'csv'
    if (value === 'PDF') return p.reportType?.toLowerCase() === 'pdf'
    return false
  }).map((p: any) => ({
    id: String(p.parameterId),
    content: <div>{p.parameterName}</div>,
  }))

  setAvailableParameters(filtered)
  setSelectedParameters([])
        setExporttype(value)
        setFormFields((prev: any) => ({ ...prev, exportType: value, }))
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'range',
      label: 'Schedule Frequency',
      required: true,
      isPlaceholder: true,
      type: 'select',
      placeholder: 'Enter Frequency',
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
      name: 'status',
      label: 'Status',
      type: 'select',
      disabled:!edit,
      placeholder: 'Unit Price',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const options = {
    status: status.map((state) => state.label),
    siteName: siteName.map((v) => v.siteName),
    exportType: ['PDF','CSV'],
    range: ['Predefined daily report', 'Daily', 'Weekly', 'Monthly', 'Yearly'],
  }

  const formStyles = {
    label: 'text-sm font-bold  dark:text-white  mb-1',
    container:
      'flex items-center  justify-center min-h-screen p-4 overflow-auto ',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] max-h-[90vh] overflow-auto',
  submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  }

  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
    setCurrentReportId('')
     setAvailableParameters([])
    // setSelectedParameters([])
  }

function handleOptionClick(option: string, row: any) {
  if (option !== 'Edit') return

  // 1️⃣ Set form fields
  const filteredValues: any = {}
  Object.keys(defaultValues).forEach((key) => {
    filteredValues[key] = row[key] ?? defaultValues[key]
  })

  const siteId = siteName.find(
    (site) => site.siteId === row.siteId,
  )?.siteName

  setFormFields({
    ...filteredValues,
    siteName: siteId,
    status: row.status,
    emailId_CC: filteredValues.emailIdCC,
    exportType: row.exportType, // IMPORTANT
  })

  setCurrentReportId(row.reportId || row.id || '')
  setEdit(true)
  setIsOpen(true)

  // 2️⃣ Filter parameters by exportType
  const filteredParameters = Parameter.filter((p: any) => {
    if (row.exportType === 'CSV') {
      return p.reportType?.toLowerCase() === 'csv'
    }
    if (row.exportType === 'PDF') {
      return p.reportType?.toLowerCase() === 'pdf'
    }
    return false
  })

  // 3️⃣ Normalize row.parameterId → string[]
  const selectedIds = (row.parameterId || []).map(String)

  // 4️⃣ Build selectedParameters
  const selectedFormatted = filteredParameters
    .filter((p: any) => selectedIds.includes(String(p.parameterId)))
    .map((p: any) => ({
      id: String(p.parameterId),
      content: <div>{p.parameterName}</div>,
    }))

  // 5️⃣ Build availableParameters (REMOVE selected)
  const availableFormatted = filteredParameters
    .filter((p: any) => !selectedIds.includes(String(p.parameterId)))
    .map((p: any) => ({
      id: String(p.parameterId),
      content: <div>{p.parameterName}</div>,
    }))

  // 6️⃣ Set states
  setSelectedParameters(selectedFormatted)
  setAvailableParameters(availableFormatted)
}

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Site Report', value: 'siteReport' },
    { label: 'Block Report', value: 'blockReport' },
  ]

  const handletabchange = (value: any) => {
    setTabvalue(String(value))
  }

const handleDownload = (row: any) => {
console.log(row);
if(row.exportType==='PDF'){
  downloadReportMutation.mutate(row.reportId)}else{

 
  downloadcsvReportMutation.mutate(row.reportId)}
}
  const Availabledata =
    formFields?.range !== 'Predefined daily report'
      ? availableParameters
      : formFields?.range.length === 0
        ? []
        : []

  return (
    <div className="m-2.5">
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          isdropdown={false}
          pageName="Report Configuration"
          functions={allFunctions}
          tablabel="Status"
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          tabsData={[]}
          hide={{
            add: !hasCreateAccess,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
            downloadTemplate: true,
          }}
          onDownloaddata={handleDownload}
          onTabChange={handletabchange}
        />
      )}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal
            open={isOpen}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
                             isapicall={apicall}
              availableItems={Availabledata}
              selectedItems={selectedParameters}
              onSelectedChange={(newSelectedItems) => {
                setSelectedParameters(newSelectedItems)
              }}
              folderPath={formFields?.range==='Predefined daily report'?"":formFields?.range===''?"":formFields?.range.length>0&&formFields?.exportType.length>0?"Report":""}
              ondropChange={(newAvailableItems) => {
                setAvailableParameters(newAvailableItems)
              }}
              label={edit ? 'Update Report Details' : 'Create New Report'}
              buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}  
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
