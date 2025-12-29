import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import { buttonField } from '@/components/form/ButtonField'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  DataloggerDTO,
  DataloggerUpdateDTO,
  ParameterMappingDTO,
  ParameterMappingUpdateDTO,
} from '@/modal/DataloggerDTO'
import { exportToExcel } from '@/lib/downloadExcel'
import type { JSX } from 'react/jsx-runtime'
import { Card, CardContent } from '@/components/ui/card'
import Loader from '@/utils/common/components/loader'
import * as XLSX from 'xlsx'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
  useQueriesFnWithIdd,
} from '@/utils/common/queryUtils'
import { LoggerTable } from '@/components/table/LoggercustomTable'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import { Dataloggerform } from '@/components/form/Dataloggerform'
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  DataloggerQuery,
  dataloggerService,
} from '@/integrations/Services/Dataloggerlist'

import {
  UpdateDataloggerById,
  AddNewDatalogger,
  AddNewDataloggerMapping,
  UpdateDataloggerMapppingById,
} from '@/integrations/Services/Dataloggerlist'

import type { Field } from '@/types/form'
export default function Datalogger(): JSX.Element {
  const userId = Number(sessionStorage.getItem('userId'))

  interface status {
    value: number
    label?: string
  }
  interface siteName {
    customerId: number
    customerName: string
    domain: string
    ftpFolder: string
    installationCapacity: number
    isDirectoryCreated: number
    sectorTypeId: number
    siteCode: string
    siteId: number
    siteName: string
  }
  interface dataLogger {
    createdBy: number
    createdDate: number
    dataLoggerId: number
    dataLoggerName: string
    filePath: any
    lastUpdatedBy: any
    lastUpdatedDate: number
    loggerFlag: number
    siteId: number
    siteName: string
    status: number
    userName: string
  }
  interface equipment {
    equipmentMakeId: number
    equipmentMakeName?: string
  }
  interface filepath {
    loggerFlag: number
    filePath?: string
  }
  interface stdParameter {
    stdId: number
    stdParameterName?: string
    stdUom?: string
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
      id: 'dataLoggerName',
      label: 'Parameters Mapping Name',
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
      id: 'action',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]
  const makeheadCells: Array<HeadCell> = [
    {
      id: 'defMasterName',
      label: 'Master Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'defFilePath',
      label: 'File Path',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'defMappingCount',
      label: 'Parameters Counts',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'checked',
      label: 'check',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]
  const headparameter: Array<HeadCell> = [
    {
      id: 'siteName',
      label: 'Site Name ',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'dataLoggerName',
      label: 'Parameters Mapping',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'filePath',
      label: 'File Path',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'dataloggerdownload',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const [tabvalue, setTabvalue] = useState<String>('dataloggermaster')
  const [params, setParams] = useState<any>([])
  const [excelFileName, setExcelFileName] = useState<any>('')
  const [isOpen, setIsOpen] = useState(false)
  const [ismakepop, setIsmakepop] = useState(false)
  const [isDatalogger, setIsdatalogger] = useState(false)
  const [isLoadingdata, setisLoadingdata] = useState(false)
  const [checkbox, setCheckbox] = useState(false)
  const [eyeChanged, setEyeChanged] = useState(false)
  const [Isexcel, setIsexcel] = useState(false)
  const [status, setStatus] = useState<Array<status>>([])
  const [siteName, setSiteName] = useState<Array<siteName>>([])
  const [dataloggerList, setDataloggerList] = useState<Array<dataLogger>>([])
  const [datalogger, setDatalogger] = useState<Array<Row>>([])
  const [defmapping, setDefmapping] = useState<Array<Row>>([])
  const [stdParameter, setstdParameter] = useState<Array<stdParameter>>([])
  const [ParameterMapping, setParameterMapping] = useState<Array<Row>>([])
  const [equipmentmakedata, setEquipmentmakedata] = useState<Array<Row>>([])
  const [equipmentMake, setequipmentMake] = useState<Array<equipment>>([])
  const [filepath, setfilepath] = useState<Array<filepath>>([])
  const [apicall, setisApicall] = useState<boolean>(false)
  const [filepathbydirectory, setfilepathdirectory] = useState<Array<filepath>>(
    [],
  )
  const [directoryPath, setDirectoryPath] = useState<string | null>('')
  const [fileContent, setFileContent] = useState<any>()
  const [IsFilepath,setisFilepath]= useState<boolean>(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [dataLoggerId, setDataLoggerId] = useState<number | null>(null)
  const [dataLogger, setDataLogger] = useState<dataLogger | null>(null)
  const [directoryName, setDirectoryName] = useState<string | null>(null)
  const [defMasterId, setDefMasterId] = useState<number | null>(null)
  const [equipmentId, setEquipmentmakeId] = useState<number | null>(null)
  const [Checkboxdata, setCheckboxdata] = useState<Array<Row>>([])
  const [selectedRole, setSelectedRole] = useState(getSelectedSiteName() || '')
  const [isupload, setIsupload] = useState<boolean>(false)
  const [isTableLoading, setisTableLoading] = useState(false)
    const [isreset, setisreset] = useState(false)
  const [selectedRows, setSelectedRows] = useState<Row[]>([])
  const defaultValues = {
    status: 'Active',
    siteName: selectedRole,
    dataLoggerName: '',
    dataLoggerId: '',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)

  useEffect(() => {
    setFormFields({
      status: 'Active',
      siteName: selectedRole,
      dataLoggerName: '',
      dataLoggerId: '',
    })
  }, [selectedRole])
  useEffect(() => {
    if (siteName.length > 0) {
      // If there's a saved site in localStorage that exists in Sitedata, use it
      const savedSiteName = getSelectedSiteName()
      const savedSite = savedSiteName
        ? siteName.find((site) => site.siteName === savedSiteName)
        : null

      if (savedSite) {
        setSiteIddata(savedSite.siteId)
        setSelectedRole(savedSite.siteName || '')
        setDirectoryName(savedSite.ftpFolder)
      } else {
        // Otherwise use the first site as default
        setSiteIddata(siteName[0].siteId)
        setSelectedRole(siteName[0].siteName || '')
        setDirectoryName(siteName[0].ftpFolder)
        // Save the default site to localStorage
        if (siteName[0].siteName) {
          saveSelectedSite(siteName[0].siteName, siteName[0].siteId)
        }
      }
    }
  }, [siteName])
  const grouped = Object.values(
    ParameterMapping.reduce((acc, item) => {
      // create a unique key based on siteId, dataLoggerId, and filePath
      const key = `${item.siteId}_${item.dataLoggerId}_${item.filePath}`

      if (!acc[key]) {
        acc[key] = {
          siteName: item.siteName,
          dataLoggerName: item.dataLoggerName,
          filePath: item.filePath,
          parameters: [],
        }
      }

      acc[key].parameters.push(item)

      return acc
    }, {}),
  )
  // setisTableLoading(false);

  const headcelldata = tabvalue === 'datalogger' ? headparameter : headCells
  const rowdata = tabvalue === 'datalogger' ? grouped : datalogger

  const Id = sessionStorage.getItem('userId')
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
    {
      queryKey: DataloggerQuery.GET_ALL_DATALOGGER,
      api: dataloggerService.FetchAllEquipmentMake,
      setState: setequipmentMake,
    },
    {
      queryKey: DataloggerQuery.GET_ALL_STANDARD_PARAMETER,
      api: dataloggerService.FetchAllStandard,
      setState: setstdParameter,
    },
  ])
  const putMutation = useMutationFn(
    UpdateDataloggerById,
    DataloggerQuery.GET_ALL_PARAMETER,
  )
  const postMutation = useMutationFn(
    AddNewDatalogger,
    DataloggerQuery.GET_ALL_PARAMETER,
  )
  const putParameterMutation = useMutationFn(
    UpdateDataloggerMapppingById,
    DataloggerQuery.GET_ALL_PARAMETER,
  )

  const postParameterMutation = useMutationFn(
    AddNewDataloggerMapping,
    DataloggerQuery.GET_ALL_PARAMETER,
  )
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: setSiteName,
      id: Id,
    },

    {
      queryKey: DataloggerQuery.GET_ALL_DATALOGGER_LIST,
      api: dataloggerService.FetchAlldataloggerlist,
      setState: setDataloggerList,
      id: siteIddata,
    },
    {
      queryKey: DataloggerQuery.GET_ALL_DATALOGGER_LIST,
      api: dataloggerService.FetchAllgetfilapath,
      setState: setfilepath,
      id: dataLoggerId,
    },
    {
      queryKey: DataloggerQuery.GET_FILES_BY_DIRECTORY,
      api: dataloggerService.FetchFilePathByDirectory,
      setState: setfilepathdirectory,
      id: directoryName,
    },
    {
      queryKey: DataloggerQuery.GET_ALL_EQUIPMENT_MAKE_PARAMETERLIS,
      api: dataloggerService.FetchAllmakeparameter,
      setState: setEquipmentmakedata,
      id: equipmentId,
    },
    {
      queryKey: DataloggerQuery.GET_ALL_DATALOGGER,
      api: dataloggerService.FetchAllgetAll,
      setState: (data: Array<Row>) => {
        setisTableLoading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setDatalogger(modified)
        setisTableLoading(false)
      },
      id: siteIddata,
    },
    {
      queryKey: DataloggerQuery.GET_MAPPING_PARAMETER,
      api: dataloggerService.FetchAllMappingoggerlist,
      id: defMasterId,
      setState: (data: any[]) => {
        setDefmapping(data)
        if (eyeChanged || checkbox) {
          const formValues: any = {}
          const parameterList: any[] = []

          data.forEach((param: any, index: number) => {
            formValues[`parameterSelect_${param.parameterName}`] =
              param.parameterName
            formValues[`stdParameter_${param.parameterName}`] =
              `${param.stdParameterName}, (${param.uom})`
            formValues[`Coefficient_${param.parameterName}`] = param.coEfficient
            formValues[`defMappingId_${param.parameterName}`] =
              param.defMappingId

            parameterList.push({
              parameterName: param.parameterName,
              sequence: index + 1,
            })
          })
          setParams(parameterList)

          if (Object.keys(formValues).length > 0) {
            setFormFields(formValues)
          }

          setisLoadingdata(false)
        }
      },
    },
  ]
  useQueriesFnWithId(StateCallQuery)
  const statueinverter = [
    {
      queryKey: DataloggerQuery.GET_ALL_PARAMETER,
      api: dataloggerService.FetchAllparameter,
      setState: (data: any[]) => {
        setisTableLoading(false)
        setParameterMapping(data)
      },

      args: [siteIddata, dataLoggerId],
    },
  ]
  useQueriesFnWithIdd(statueinverter)
  function onSubmit(data: DataloggerDTO): void {
    setisApicall(true)
    try {
      const site = siteName.find((v) => v.siteName === String(data.siteName))
      const statusData = status.find((v) => v.label === String(data.status))
      const payload: DataloggerDTO = {
        dataLoggerName: String(data.dataLoggerName),
        siteId: Number(site?.siteId),
        status: Number(statusData?.value),
        siteName:String(site?.siteName),
        createdBy: Number(userId),
      }
      postMutation.mutate(
        { datalogger: payload },
        {
          onSuccess: () => {
            toast.success('Parameters Mapping added successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setisApicall(false)
        setSiteIddata(payload?.siteId)
        setSelectedRole(String(payload.siteName))

          },
          onError: (error: Error) => {
            setisApicall(false)
            const errorMessage =
              error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to add Parameters Mapping: ${errorMessage}`)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Submission error'
      toast.error(`Error preparing Parameters Mapping: ${errorMessage}`)
    }
  }

  const handleClosemake = () => {
    setIsmakepop(false)
    // setFormFields(defaultValues)
    setEquipmentmakedata([])
    setDefmapping([])
  }
  const handleSave = () => {
    try {
      const updatedDefMapping = defmapping.map((mapItem) => {
        const matchedEquipment = equipmentmakedata.find(
          (equip) => equip.defMasterId === mapItem.defMasterId,
        )

        const { defMappingId, defMasterName, lastUpdatedBy, ...rest } = mapItem

        return {
          ...rest,
          siteId: Number(siteIddata),
          dataLoggerId: Number(dataLoggerId),
          filePath: matchedEquipment ? matchedEquipment.defFilePath : null,
        }
      })
      postParameterMutation.mutate(
        { datalogger: updatedDefMapping },
        {
          onSuccess: () => {
            toast.success('Parameters Mapping added successfully!')
            setIsmakepop(false)
            setFormFields(defaultValues)
          },
          onError: (error: Error) => {
            const errorMessage =
              error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to add Parameters Mapping: ${errorMessage}`)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Submission error'
      toast.error(`Error preparing Parameters Mapping: ${errorMessage}`)
    }
  }

  function handleSubmit(data: ParameterMappingDTO): void {
    setisApicall(true)
    try {
        const payload = params.map((param: any) => {
      const key = `stdParameter_${param.parameterName}`
      const coeffKey = `Coefficient_${param.parameterName}`

      const rawValue = String(data[key] ?? '').trim()

      let stdParameterRaw = ''
      let uomRaw = ''

      if (rawValue.includes(',')) {
        ;[stdParameterRaw, uomRaw] = rawValue
          .split(',')
          .map(v => v.trim())
      }

      const stdparameter = stdParameter.find(
        v =>
          v.stdParameterName?.trim().toLowerCase() ===
          stdParameterRaw.toLowerCase(),
      )

      if (!stdparameter && stdParameterRaw) {
        console.warn(`Std parameter not found for: ${stdParameterRaw}`)
      }

      const coEfficient = Number(data[coeffKey]) || 1

      const safeUom =
        uomRaw?.replace(/[()]/g, '').trim() || 'N/A'

console.log(excelFileName);
console.log(directoryPath);
console.log(IsFilepath);


        return {
          parameterName: param.parameterName,
          stdParamsId: stdparameter?.stdId?? 181,
          uom: safeUom??'N/A' ,
          coEfficient,
          filePath: IsFilepath?directoryPath:excelFileName,
          createdBy: Number(userId),
          sequence: param.sequence,
          siteId: Number(siteIddata),
          dataLoggerId: Number(dataLoggerId),
          status: 1,
        }
      })
      console.log(payload);
        setisApicall(false)
      postParameterMutation.mutate(
        { datalogger: payload },
        {
          onSuccess: () => {
            
            toast.success('Parameters Mapping added successfully!')
            handleClose()
            setisApicall(false)
            setIsupload(false)
         setisreset(true)
         setisFilepath(false)
          },
          onError: (error: Error) => {
            toast.error(`Failed to add Parameters Mapping: ${error.message}`)
            setFormFields(defaultValues)
            setisApicall(false)
          },
        },
      )
    } catch (error) {
      toast.error(
        `Error preparing Parameters Mapping: ${
          error instanceof Error ? error.message : 'Submission error'
        }`,
      )
    }
  }

  function onUpdateExceldata(data: ParameterMappingUpdateDTO): void {
    setisApicall(true)
    try {
      const payload = Object.keys(data)
        .filter((key) => key.startsWith('stdParameter_'))
        .map((key, index) => {
          const parameter = key.replace('stdParameter_', '').trim()

          const rawValue = String(data[key] ?? '')
          const [stdParameterRaw, uomRaw] = rawValue
            .split(',')
            .map((v) => v.trim())
          const coeffKey = key.replace('stdParameter', 'Coefficient')
          const coEfficient = Number(data[coeffKey]) || 1

          const mappingKey = key.replace('stdParameter', 'mapingId')
          const mapingId = Number(data[mappingKey]) || null
          const normalizedStdParam = stdParameterRaw
            ?.toLowerCase()
            .replace(/\s+/g, ' ')
            .trim()
          const stdparameter = stdParameter.find(
            (v) =>
              v.stdParameterName?.toLowerCase().replace(/\s+/g, ' ').trim() ===
              normalizedStdParam,
          )

          if (!stdparameter) {
            console.warn('Std parameter not found:', stdParameterRaw)
          }
          const safeUom =
            uomRaw && typeof uomRaw === 'string'
              ? uomRaw.replace(/[()]/g, '')
              : 'N/A'

          return {
            parameterName: parameter,
            stdParamsId: stdparameter?.stdId ?? 181,
            uom: safeUom,
            coEfficient,
            filePath: String(excelFileName ?? ''),
            lastUpdatedBy: Number(userId),
            sequence: index + 1,
            mapingId,
            siteId: Number(siteIddata),
            dataLoggerId: Number(dataLoggerId),
            status: 1,
          }
        })
      putParameterMutation.mutate(
        { dataLogger: payload },
        {
          onSuccess: () => {
            toast.success('Parameters Mapping updated successfully!')
            setIsOpen(false)
            setisApicall(false)
            setFormFields(defaultValues)
            setEyeChanged(false)
          },
          onError: (error: Error) => {
            toast.error(`Failed to update: ${error.message}`)
            setEyeChanged(true)
            setisApicall(false)
          },
        },
      )
    } catch (error) {
      toast.error(
        `Error preparing Parameters Mapping: ${
          error instanceof Error ? error.message : 'Submission error'
        }`,
      )
    }
  }

  async function readFileContent(directory: string) {
    const content =
      await dataloggerService.FetchFileContentByDirectory(directory)
    function formatParameters(inputArray: Array<string>) {
      return inputArray.map((item, index) => ({
        parameterName: item,
        sequence: index + 1,
      }))
    }
    setParams(formatParameters(content))
    setIsdatalogger(true)
    const formattedFormFields = content.reduce((acc: any, param: string) => {
      const key = `parameterSelect_${param}`
      acc[key] = param
      return acc
    }, {})
    setFormFields(formattedFormFields)
    setIsOpen(true)
  }

  function onUpdate(data: DataloggerUpdateDTO): void {
    setisApicall(true)

    const site = siteName.find((v) => v.siteName === String(data.siteName))
    const statusData = status.find((v) => v.label === String(data.status))
    const payload: DataloggerUpdateDTO = {
      dataLoggerName: String(data.dataLoggerName),
      siteId: Number(site?.siteId),
      status: String(statusData?.value),
      lastUpdatedBy: String(userId),
    }
    putMutation.mutate(
      { dataLoggerId: data.dataLoggerId || '', dataLogger: payload },
      {
        onSuccess: () => {
          toast.success('Status updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues) // Reset form fields
          setisApicall(false)
        },
        onError: (error: any) => {
          setisApicall(false)
          toast.error(`Failed to update status: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const fields: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'select',
      required: true,
      placeholder: 'Site Name',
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
      name: 'dataLoggerName',
      label: 'Parameters Mapping Name',
      type: 'text',
      placeholder: 'datalogger Name',
      required: true,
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
      placeholder: 'Unit Price',
      disabled: !edit,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const field: Array<Field> = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'select',
      placeholder: 'Site Name',
      onChange: (name: string, value: any) => {
        setisTableLoading(true)
        const sitedata = siteName.find((site) => site.siteName === value)
        if (!sitedata) return
        setTabvalue('dataloggermaster')
        setSelectedRole(value)
        setSiteIddata(sitedata.siteId)
        saveSelectedSite(value, sitedata.siteId)
        setDirectoryName(sitedata.ftpFolder)
        setDataLoggerId(null)
        setDirectoryPath('')
        setFormFields(defaultValues)
        setDataLogger(null)
        setFormFields((prev: any) => ({
          ...prev,
          dataLoggerName: '',
          equipmentMake: '',
          siteName: value,
        }))
        setisTableLoading(false)
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      value: formFields.siteName,
    },
    {
      name: 'dataLoggerName',
      label: 'Parameters Mapping Name',
      type: 'select',
      placeholder: 'Select Data Logger',
      value: formFields.dataLoggerName,
      onChange: (name: string, value: any) => {
        setisTableLoading(true)
        if (!value) {
          setFormFields((prev: any) => ({ ...prev, dataLoggerName: '' }))
          return
        }
        const selectedLogger = dataloggerList.find(
          (data) => data.dataLoggerName === value,
        )
        if (!selectedLogger) return

        setTabvalue('datalogger')
        setDataLoggerId(selectedLogger.dataLoggerId)
        setDataLogger(selectedLogger)
        setDirectoryPath('')
        setFormFields((prev: any) => ({
          ...prev,
          dataLoggerName: value,
          equipmentMake: '',
          filePath: '',
        }))
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'equipmentMake',
      label: 'Manufacturer',
      type: 'select',
      placeholder: 'datalogger Name',
      onChange: (name: string, value: any) => {
        const makeId = equipmentMake.find(
          (data) => data.equipmentMakeName === value,
        )?.equipmentMakeId
        if (ParameterMapping.length === 0) {
          setIsmakepop(true)
        }
        if (!makeId) return
        setEquipmentmakeId(makeId)

        setFormFields((prev: any) => ({ ...prev, filePath: '', [name]: value }))
      },
      disabled:
        ParameterMapping.length == 0 && formFields?.dataLoggerName
          ? false
          : true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      value: formFields.equipmentMake,
    },
    {
      name: 'filePath',
      label: 'File Path',
      type: 'select',
      placeholder: 'datalogger Name',
      disabled: !formFields?.dataLoggerName && !ismakepop,
      onChange: (name: string, value: any) => {
        setDirectoryPath(value)
         setisFilepath(true)
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      value: formFields.filePath,
    },

    {
      name: 'getFile',
      label: 'GET FILE',
      type: 'button',
      placeholder: 'datalogger Name',
      
      disabled: !directoryPath || dataLogger?.loggerFlag === 1||isreset,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full  px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const options = {
    status: status.map((state) => state.label),
    siteName: siteName.map((v) => v.siteName),
    equipmentMake: equipmentMake.map((v) => v.equipmentMakeName),
    dataLoggerName: datalogger.map((v) => v.dataLoggerName),
    stdParameterName: stdParameter.map((v) => v.stdUom),
    filePath: formFields?.equipmentMake
      ? filepath.map((v) => v.filePath)
      : filepathbydirectory.map((v) => v),
  }
  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
  }

  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
    setIsdatalogger(false)
  }

  const handleExcelUpload = () => {
    if (siteIddata === null || dataLoggerId === null) {
      toast.error('Please select Site Name and Parameters Mapping Name')
      return
    }

    const fileInput = document.createElement('input')
    fileInput.type = 'file'
    fileInput.accept = '.xlsx, .xls'

    fileInput.onchange = (event: any) => {
      const file = event.target.files[0]
      if (!file) return
      setExcelFileName(file.name)
      const reader = new FileReader()
      reader.onload = (e: any) => {
        const data = new Uint8Array(e.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' })

        if (jsonData.length === 1) {
          toast.error("Excel couldn't be empty")
          return
        }
        setIsOpen(true)
        const newFormFields: Record<string, any> = {}
        const existingStdParameter = stdParameter
        const parameterList: { parameterName: string; sequence: number }[] = []

        jsonData.forEach((item: any, index: number) => {
          const parameterName = item['Parameter Name']
          let stdParameterValue = item['Standard Parameter']
          let coefficient = item['CoEfficient']

          const matchedParam = existingStdParameter.find(
            (param: any) => param.stdParameterName === stdParameterValue,
          )
          if (jsonData.length === 1) {
            toast.error('Uploaded Excel file is empty.')
            return
          }
          if (matchedParam) {
            stdParameterValue = `${matchedParam.stdParameterName},(${matchedParam.stdUom})`
          }
          if (!stdParameterValue) stdParameterValue = 'Dummy,(N/A)'
          if (!coefficient) coefficient = 1

          if (parameterName) {
            newFormFields[`parameterSelect_${parameterName}`] = parameterName
            newFormFields[`stdParameter_${parameterName}`] = stdParameterValue
            newFormFields[`Coefficient_${parameterName}`] = coefficient

            // ✅ Push formatted object
            parameterList.push({
              parameterName: parameterName,
              sequence: index + 1, // sequence starts at 1
            })
          }
        })
        setParams(parameterList)
        setFormFields(newFormFields)
        setIsupload(true)
      }

      reader.readAsArrayBuffer(file)
    }

    fileInput.click()
    setIsexcel(true)
    setIsdatalogger(true)
  }

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
    setEyeChanged(false)
    setDefMasterId(null)
  }

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit' && tabvalue === 'dataloggermaster') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })

      setFormFields(filteredValues)
      setIsOpen(true)
      setEdit(true)
    }
    if (option === 'Edit' && tabvalue === 'datalogger') {
      setIsdatalogger(true)

      const formValues: any = {}

      row.parameters.forEach((param: any) => {
        formValues[`parameterSelect_${param.parameterName}`] =
          param.parameterName
        formValues[`stdParameter_${param.parameterName}`] =
          `${param.stdParameterName},(${param.uom})`
        formValues[`Coefficient_${param.parameterName}`] = param.coEfficient
        formValues[`mapingId_${param.parameterName}`] = param.mapingId
        formValues[`mapingId_${param.parameterName}`] = param.mapingId
      })

      setFormFields(formValues)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    ExcelUpload: handleExcelUpload,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Parameters Mapping Master ', value: 'dataloggermaster' },
    { label: 'Parameters Mapping', value: 'datalogger' },
  ]

  const handletabchange = (value: any) => {
    setTabvalue(String(value))
  }
  const handleDownload = (row: any) => {
    const data = Array.isArray(row?.parameters) ? row.parameters : []

    // Extract only the required fields
    const filteredData = data.map((item: any) => ({
      parameterName: item.parameterName,
      stdParameterName: item.stdParameterName,
      coEfficient: item.coEfficient,
    }))
    exportToExcel(filteredData, row?.filePath)
  }

  const parameterNames = Object.keys(formFields)
    .filter((key) => key.startsWith('parameterSelect_'))
    .map((key) => key.replace('parameterSelect_', ''))

  const paramsdata = parameterNames.map((name) => ({
    parameterName: name,
  }))

  const paramslabel = Isexcel
    ? paramsdata
    : edit
      ? paramsdata
      : eyeChanged
        ? defmapping
        : params

  const parameterFields: Array<Field> = paramslabel.flatMap((param) => [
    {
      name: `parameterSelect_${param.parameterName}`,
      label: param.parameterName,
      type: 'onlylabel',
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    },
    {
      name: `stdParameter_${param.parameterName}`,

      type: 'select',
      placeholder: 'Select Standard Parameter',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-[500px] h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    },
    {
      name: `Coefficient_${param.parameterName}`,

      type: 'number',
      placeholder: 'Enter Coefficient',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    },
  ])

  const combinedFields = [...parameterFields]

  const transformed = combinedFields
    .filter((field) => field.type === 'onlylabel')
    .map((field) => ({
      ParameterName: '',
      'Standard Parameter': '',
      Coefficient: '',
    }))

  const dynamicOptions = paramslabel.reduce(
    (acc, param) => {
      // Step 1 : create display string
      const list = stdParameter.map((v) => {
        const uom = v.stdUom && v.stdUom !== 'NULL' ? ` (${v.stdUom})` : ''
        return `${v.stdParameterName},${uom}`
      })

      // Step 2 : Custom sort
      list.sort((a, b) => {
        // case-insensitive comparison
        const x = a.toLowerCase()
        const y = b.toLowerCase()

        return x.localeCompare(y)
      })

      acc[`stdParameter_${param.parameterName}`] = list
      return acc
    },
    {} as Record<string, Array<string>>,
  )

  function handleCheckboxChange(updatedRow: Row) {
    const updatedData = equipmentmakedata.map((row) => ({
      ...row,
      check: row.defMasterId === updatedRow.defMasterId,
    }))
    setCheckbox(true)

    setEquipmentmakedata(updatedData)
    setIsdatalogger(true)
    setDefMasterId(updatedRow.defMasterId)

    // 👇 Set the parameter list
  }

  function handleEyechanged(row: Row) {
    setDefMasterId(row.defMasterId)
    setisLoadingdata(true)
    setEyeChanged(true)
    setFormFields(row)
    setIsdatalogger(true)
    setIsOpen(true)
    setEdit(false)
  }
  const exeltemplate = [
    {
      'Parameter Name': '',
      'Standard Parameter': '',
      CoEfficient: '',
    },
  ]
  return (
    <div className="m-2.5">
      {/* MAIN LOADER */}
      {isLoading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (
        <LoggerTable
          headcells={headcelldata}
          rows={rowdata}
          initialValues={formFields}
          isdropdown={false}
          options={options}
          // isreset={isreset}
          exceldata={exeltemplate}
          pageName="Parameters Mapping"
          functions={allFunctions}
          downloadlabel="Template"
          tablabel="Status"
          fields={field}
          isTableLoading={isTableLoading}
          submitFunctionsdata={async () => {
            await readFileContent(directoryPath!)
          }}
          onDownloaddata={handleDownload}
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
            hasUploadAccess:
              formFields?.dataLoggerName && grouped.length === 0
                ? true
                : isupload,
            hasDownloadAccess:
              formFields?.dataLoggerName && grouped.length === 0 ? true : false,
          }}
          selectedTab={String(tabvalue)}
          tabsData={tabs}
          hide={{
            add: false,
            filter: true,
            hidden: true,
            download: true,
            Delete: true,
            uploadDownload: false,
            downloadTemplate: false,
          }}
          onTabChange={handletabchange}
        />
      )}

      {/* MAIN FORM MODAL */}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal
            open={isOpen}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            {isDatalogger ? (
              <div>
                {isLoadingdata ? (
                  <div className="flex justify-center items-center w-full h-full">
                    <Card className="p-4 dark:bg-gray-800 dark:border-gray-500 flex justify-center items-center w-[1000px] h-[1000px]">
                      <Loader />
                    </Card>
                  </div>
                ) : (
                  <Dataloggerform
                    initialValues={formFields}
                    submitFunctionvalue={(data) =>
                      edit ? onUpdateExceldata(data) : handleSubmit(data)
                    }
                    onClose={handleClose}
                    fields={combinedFields}
                    options={{ ...options, ...dynamicOptions }}
                    styles={formStyles}
                    label={
                      edit
                        ? 'Update Parameters Mapping Details'
                        : 'Create New Parameters Mapping'
                    }
                    buttonLabel={
                      edit
                        ? apicall
                          ? 'Updating...'
                          : 'Update'
                        : apicall
                          ? 'Submitting...'
                          : 'Submit'
                    }
                  />
                )}
              </div>
            ) : (
              <div>
                <CustomForm
                  initialValues={formFields}
                  submitFunction={(data) =>
                    edit ? onUpdate(data) : onSubmit(data)
                  }
                  onClose={handleClose}
                  fields={fields}
                  options={options}
                  isapicall={apicall}
                  styles={formStyles}
                  label={
                    edit
                      ? 'Update Parameters Mapping Master Details'
                      : 'Create New Parameters Mapping Master'
                  }
                  buttonLabel={
                    edit
                      ? apicall
                        ? 'Updating...'
                        : 'Update'
                      : apicall
                        ? 'Submitting...'
                        : 'Submit'
                  }
                />
              </div>
            )}
          </Modal>
        </div>
      )}

      {/* EQUIPMENT MAKE POPUP */}
      {ismakepop && (
        <Modal
          open={ismakepop}
          onClose={handleClosemake}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <div className="absolute top-1/2 left-1/2 w-[1000px] -translate-x-1/2 -translate-y-1/2 bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-center mb-4">
              <label className="text-1xl font-bold text-gray-800">
                Add New Equipment Make
              </label>
            </div>

            <CustomTable
              headcells={makeheadCells}
              rows={equipmentmakedata}
              pageName="Quick Insights"
              functions={allFunctions}
              tabsData={tabs}
              access={{
                hasCreateAccess: true,
                hasUpdateAccess: true,
                hasUploadAccess: false,
              }}
              hide={{
                filter: false,
                hidden: false,
                download: false,
                Delete: true,
                uploadDownload: true,
                downloadTemplate: false,
              }}
              onEyechange={handleEyechanged}
              onCheckeddataChange={handleCheckboxChange}
            />

            <div className="flex justify-end gap-4 mt-6">
              <button
                className="px-6 py-2 bg-blue-700 text-white rounded-md hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors disabled:opacity-50"
                onClick={handleSave}
              >
                Save
              </button>
              <button
                className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:opacity-50"
                style={{ cursor: 'pointer' }}
                onClick={handleClosemake}
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
