import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  DefmasterDTO,
  DefmasterUpdateDTO,
  ParameterMappingDTO,
  ParameterMappingUpdateDTO,
} from '@/modal/defmasterDTO'
import { Dataloggerform } from '@/components/form/Dataloggerform'
import type { JSX } from 'react/jsx-runtime'
import { exportToExcel } from '@/lib/downloadExcel';
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
  useQueriesFnWithIdd
} from '@/utils/common/queryUtils'
import * as XLSX from 'xlsx'
import { LoggerTable } from '@/components/table/LoggercustomTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  DefmasterQuery,
  DefmasterService,
} from '@/integrations/Services/defmasterService'

import {
  UpdateDefmasterById,
  AddNewDefmaster,
  AddNewDataloggerMapping,
  UpdateParameterMapping,
} from '@/integrations/Services/defmasterService'
import type { any } from 'zod'

export default function defmaster(): JSX.Element {
  const userId = Number(sessionStorage.getItem('userId'))

  interface status {
    value: number
    label?: string
  }

  interface equipment {
    equipmentMakeId: number
    equipmentMakeName?: string
  }

  interface masterlogger {
    defMasterId: number
    defMasterName?: string
  }

  interface filepath {
    loggerFlag: number
    filePath?: string
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'equipmentMakeName',
      label: 'Manufacturer',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'defMasterName',
      label: 'Master Name',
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
  const mappedheadCells: Array<HeadCell> = [
    {
      id: 'equipmentMakeName',
      label: 'Manufacturer',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'defMappingCount',
      label: 'Parameter Count',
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
      id: 'actiondownload',
      label: 'Action',
      defaultView: true,
      view: true,
      filterable: true,
    },
  ]

  const [tabvalue, setTabvalue] = useState<String>('masterlogger')
    const [apicall, setisApicall] = useState<boolean>(false)

  console.log(tabvalue, 'tabvalue')

  const defaultValues = {
    status: 'Active',
    defMasterId: '',
    defMasterName: '',
    equipmentMakeName: '',
  }
  interface stdParameter {
    stdId: number
    stdParameterName?: string
    stdUom?: string
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  console.log(formFields,"formFields");
  
  const [isOpen, setIsOpen] = useState(false)
  const [isform, setIsform] = useState(true)
  const [status, setStatus] = useState<Array<status>>([])
  const [excelFileName, setExcelFileName] = useState<any>('')
  const [masterlogger, setMasterlogger] = useState<Array<masterlogger>>([])
  const [stdParameter, setstdParameter] = useState<Array<stdParameter>>([])
  const [isDatalogger, setIsdatalogger] = useState(false)
  const [equipmentMake, setequipmentMake] = useState<Array<equipment>>([])
  const [Make, setMake] = useState<Array<number>>([])
  const [Isexcel, setIsexcel] = useState(false)
  const [datavalue, setDatavalue] = useState<Array<any>>([])
  const [filepath, setfilepath] = useState<Array<any>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [filepathdata, setFilepathdata] = useState<string>('')
  const [defmasterId, setDefmasterId] = useState<number | null>(null)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [mappinglist, setMappinglist] = useState<Array<Row>>([])
  const [mappeddata, setMappeddata] = useState<Array<Row>>([])
  const header = tabvalue === 'mappedlogger' ? mappedheadCells : headCells
  const rowdata = tabvalue === 'mappedlogger' ? mappeddata : tableValue 
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: DefmasterQuery.GET_ALL_DEFMASTER_LIST,
      api: DefmasterService.FetchAllmasterloggerlist,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
    },

    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
    {
      queryKey: DefmasterQuery.GET_ALL_MASTER_LOGGER_DROPDOWN,
      api: DefmasterService.Fetchmasterloggerdropdown,
      setState: setMasterlogger,
    },
    {
      queryKey: DefmasterQuery.GET_ALL_DROPDOWN_STDPARAMETER,
      api: DefmasterService.FetchAllStandard,
      setState: setstdParameter,
    },
    {
      queryKey: DefmasterQuery.GET_ALL_EQUIPMENT_MAKE,
      api: DefmasterService.FetchAllEquipmentMake,
      setState: setequipmentMake,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: DefmasterQuery.GET_MAPPING_PARAMETER,
      api: DefmasterService.FetchAllMappingoggerlist,
      setState: setMappinglist,
      id: defmasterId,
    },
   
      {
      queryKey: DefmasterQuery.GET_FILE_PATH,
      api: DefmasterService.FetchAllgetfilapath,
      setState: ((data:any)=>{
        setfilepath(data.files);
      }),
      id:Make,
    },
    

  ]

  useQueriesFnWithId(StateCallQuery)
const statueinverter = [
  {
    queryKey: DefmasterQuery.GET_FILE_DIRECTORY,
    api: DefmasterService.FetchAllgetfiledirectory,
    setState: (response:any) => {
      // Ensure consistent array structure
      const formattedResponse = Array.isArray(response) ? response : [response];

      // Transform each response item’s data object into an array
      const transformed = formattedResponse.map((item) => ({
        fileName: item.fileName,
        data: Object.entries(item.data || {}).map(([key, value]) => ({
          parameterName:`${key},(${value || ''})`,
        })),
      }));

      setDatavalue(transformed);
    },
    args: [Make, filepathdata],
  },
];


  
    useQueriesFnWithIdd(statueinverter)
  const putMutation = useMutationFn(
    UpdateDefmasterById,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
     DefmasterQuery.GET_ALL_MASTER_LOGGER_DROPDOWN,
  )
  const postMutation = useMutationFn(
    AddNewDefmaster,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
       DefmasterQuery.GET_ALL_MASTER_LOGGER_DROPDOWN,
  )

  const putParameterMutation = useMutationFn(
    UpdateParameterMapping,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
  )

  const postParameterMutation = useMutationFn(
    AddNewDataloggerMapping,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
  )
  const handleDownload = (row:any) => {
    console.log(row?.filePath,"row");
    const data = Array.isArray(mappinglist) ? mappinglist : [];
  
    // Extract only the required fields
    const filteredData = data.map((item: any) => ({
      parameterName: item.parameterName,
      stdParameterName: item.stdParameterName,
      coEfficient: item.coEfficient,
    }));
    exportToExcel(filteredData,row?.defFilePath);
    
   }
  function onSubmit(data: DefmasterDTO): void {
        setisApicall(true)

    try {
      const equipmet = equipmentMake.find(
        (v) => v.equipmentMakeName === String(data.equipmentMakeName),
      )
      const statusData = status.find((v) => v.label === String(data.status))
      const payload: DefmasterDTO = {
        defMasterName: String(data.defMasterName),
        equipmentMakeId: Number(equipmet?.equipmentMakeId),
        status: Number(statusData?.value),
        createdBy: String(userId),
      }

      postMutation.mutate(
        { defmaster: payload },
        {
          onSuccess: () => {
            toast.success('DefMaster added successfully')
            setIsOpen(false)
            setFormFields(defaultValues)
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
      console.error('Submission error:', error)
    }
  }
function onSubmitdatas(): void {
  if (Object.keys(formFields).length === 0) {
    toast.error("No parameters available.");
    return;
  }
  setIsdatalogger(true);
  setIsOpen(true);
}


  function onUpdate(data: DefmasterUpdateDTO): void {
        setisApicall(true)

    const equipmet = equipmentMake.find(
      (v) => v.equipmentMakeName === String(data.equipmentMakeName),
    )
    const statusData = status.find((v) => v.label === String(data.status))
    const payload: DefmasterDTO = {
      defMasterName: String(data.defMasterName),
      equipmentMakeId: Number(equipmet?.equipmentMakeId),
      status: Number(statusData?.value),
      lastUpdatedBy: String(userId),
    }
    putMutation.mutate(
      { defMasterId: data.defMasterId || '', defMaster: payload },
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
      name: 'equipmentMakeName',
      label: 'Manufacturer',
      type: 'select',
      required: true,
      placeholder: 'Manufacturer',

      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'defMasterName',
      label: 'Master Name',
      type: 'text',
      placeholder: 'datalogger Name',
      required: true,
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
      required: true,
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
  
  const field: Array<Field> = [
    {
      name: 'defMasterName',
      label: 'Master Logger',
      type: 'select',
      placeholder: 'Equipment Master',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
      onChange: (name: string, value: any,form:any) => {
        handletabchange('mappedlogger')
        const DefId = masterlogger.find(
          (site) => site.defMasterName === value,
        )?.defMasterId
        const dataloggermap = tableValue?.filter(
          (data) => data.defMasterName === value,
        )
        console.log(dataloggermap);
        
        setMake(dataloggermap[0]?.equipmentMakeName)
setfilepath([])
        setMappeddata(dataloggermap)
        if (!DefId) return
        setDefmasterId(DefId)
        if (dataloggermap.length > 0) {
          const { defMappingCount } = dataloggermap[0]

          if (defMappingCount === 0) {
            setMappeddata((prev: any[]) =>
              prev.filter((row) => row.defMasterName !== value),
            )
            
          } else {
            setMappeddata(dataloggermap)
           
          }
        }
        console.log(dataloggermap);
        setFormFields((prev: any) => ({ ...prev, 
          filePath:"",[name]: value }))
      },
    },

    {
      name: 'filePath',
      label: 'File Path',
      type: 'select',
      onChange: (name: string, value: any) => {
        setFilepathdata(value)
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      placeholder: 'datalogger Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'getFile',
      label: 'GET FILE',
      type: 'button',
      placeholder: 'datalogger Name',
      disabled:!filepathdata,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  const options = {
    status: status.map((state) => state.label),
equipmentMakeName: equipmentMake
  .map((v) => v.equipmentMakeName || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),
filePath:filepath,
    defMasterName: masterlogger.map((v) => v.defMasterName),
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
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setMappinglist([])
    setIsdatalogger(false)
    setFormFields(defaultValues)
  }

  function handleOptionClick(option: string, row: any) {
  
    if (option === 'Edit'&&tabvalue === 'masterlogger') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })

      setFormFields(filteredValues)
      setIsOpen(true)
      setEdit(true)
    }
         if (option === 'Edit' && tabvalue === 'mappedlogger') {
      setDefmasterId(row?.defMasterId)
      setEdit(true)
    }
 
  }
  const handleExcelUpload = () => {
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
        console.log(jsonData,"jsonDatajsonData");
        
         if (jsonData.length === 1) {
        toast.error('Uploaded Excel file is empty.')
        return
      }
        setIsOpen(true)

        const newFormFields: Record<string, any> = {}
        const existingStdParameter = stdParameter // your state array

        jsonData.forEach((item: any) => {
          const parameterName = item['Parameter Name']
          let stdParameterValue = item['Standard Parameter']
          let coefficient = item['Coefficient']

          // Compare and append stdUom if found
          const matchedParam = existingStdParameter.find(
            (param: any) => param.stdParameterName === stdParameterValue,
          )
          if (matchedParam) {
            stdParameterValue = `${matchedParam.stdParameterName},(${matchedParam.stdUom})`
          }

          // Handle empty values
          if (!stdParameterValue) stdParameterValue = 'Dummy,(N/A)'
          if (!coefficient) coefficient = 1

          if (parameterName) {
            newFormFields[`parameterSelect_${parameterName}`] = parameterName
            newFormFields[`stdParameter_${parameterName}`] = stdParameterValue
            newFormFields[`Coefficient_${parameterName}`] = coefficient
          }
        })

        setFormFields(newFormFields)
      }

      reader.readAsArrayBuffer(file)
    }

    fileInput.click()
    setIsexcel(true)
    setIsdatalogger(true)
  }
  const allFunctions = {
    addFn: handleOpen,
    ExcelUpload: handleExcelUpload,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Master Logger', value: 'masterlogger' },
    { label: 'Mapped Logger', value: 'mappedlogger' },
  ]

  const handletabchange = (value: any) => {
    setTabvalue(String(value))
  }
  const parameterNames = Object.keys(formFields)
    .filter((key) => key.startsWith('parameterSelect_'))
    .map((key) => key.replace('parameterSelect_', ''))

  const paramsdata = parameterNames.map((name) => ({
    parameterName: name,
  }))
  console.log(datavalue,"datavalue.data");
const formattedData = datavalue?.[0]?.data || [];


useEffect(() => {
  if (!datavalue || datavalue.length === 0) return;

  const formattedData = datavalue?.[0]?.data || [];
  const formValues: Record<string, any> = {};

  formattedData.forEach((param: any) => {
    const parameterName = param.parameterName?.trim() || "";

    formValues[`parameterSelect_${parameterName}`] = parameterName;
    formValues[`stdParameter_${parameterName}`] = param.stdParameterName
      ? `${param.stdParameterName}, (${param.uom || ""})`
      : "";
    formValues[`Coefficient_${parameterName}`] = param.coEfficient ?? "";
    formValues[`defMappingId_${parameterName}`] = param.defMappingId ?? "";
  });
  setFormFields(formValues);
}, [datavalue]);

useEffect(() => {
  if (!mappinglist || mappinglist.length === 0) return;

  const formValues: any = {};
if(edit){
  mappinglist.forEach((param: any) => {
    formValues[`parameterSelect_${param.parameterName}`] = param.parameterName; // label only
    formValues[`stdParameter_${param.parameterName}`] = `${param.stdParameterName},(${param.uom})`;
    formValues[`Coefficient_${param.parameterName}`] = param.coEfficient;
    formValues[`defMappingId_${param.parameterName}`] = param.defMappingId;
  });}
 setFormFields(formValues);
   if (edit&&mappinglist.length===0) {
    toast.error("No parameters available.");
    return;
  }if(edit&&mappinglist.length>0){
     setIsOpen(true)
setIsdatalogger(true)}
}, [mappinglist,edit]);
  const paramslabel = Isexcel ? paramsdata : edit ? paramsdata : formattedData
  const parameterFields: Array<Field> = paramslabel.flatMap((param) => [
    {
      name: `parameterSelect_${param.parameterName}`,
      label: param.parameterName,
      type: 'onlylabel',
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
      name: `stdParameter_${param.parameterName}`,
      // label: param.parameterName,
      type: 'select',
      placeholder: 'Select Standard Parameter',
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
    {
      name: `Coefficient_${param.parameterName}`,
      // label: 'Coefficient',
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
const dynamicOptions = paramslabel.reduce(
  (acc, param) => {
    // Step 1 : create display string
    const list = stdParameter.map(v => {
      const uom = v.stdUom && v.stdUom !== "NULL" ? ` (${v.stdUom})` : "";
      return `${v.stdParameterName}${uom}`;
    });

    // Step 2 : Custom sort
    list.sort((a, b) => {
      // case-insensitive comparison
      const x = a.toLowerCase();
      const y = b.toLowerCase();

      return x.localeCompare(y);
    });

    acc[`stdParameter_${param.parameterName}`] = list;
    return acc;
  },
  {} as Record<string, Array<string>>
);

  console.log(dynamicOptions);
  
  const transformed = combinedFields
    .filter((field) => field.type === 'onlylabel')
    .map((field) => ({
      ParameterName: '',
      'Standard Parameter': '',
      Coefficient: '',
    }))
    console.log(transformed,"transformed");
   const exeltemplate= [
      {
        "Parameter Name": '',
      "Standard Parameter":'',
    Coefficient:''},
        
      ]
function onSubmitExceldata(data: any): void {
setisApicall(true)
  const payload = Object.keys(data)
    .filter((key) => key.startsWith('stdParameter_'))
    .map((key, index) => {
      const parameter = key.replace('stdParameter_', '').trim();
      const [stdParameterRaw, uomRaw] = data[key]
        ?.split(',')
        ?.map((v: string) => v.trim()) || [];

      const coeffKey = key.replace('stdParameter', 'Coefficient');
      const coEfficient = Number(data[coeffKey]) || 1;

      // Check if stdParameterRaw is empty or invalid
      let stdparameter = stdParameter.find(
        (v) => v.stdParameterName === String(stdParameterRaw)
      );

      // If no match or empty, use Dummy and (N/A)
      const stdParamsId = stdparameter?.stdId ?? 181;
      const stdParameterName = stdParameterRaw && stdparameter
        ? stdParameterRaw
        : 'Dummy';
      const uom = uomRaw ? String(uomRaw.replace(/[()]/g, 'N/A')) : 'N/A';

      return {
        parameterName: parameter,
        stdParamsId,
        uom,
        coEfficient,
        filePath: String(excelFileName),
        createdBy: Number(userId),
        sequence: index + 1,
        defMasterId: defmasterId,
        status: 1,
      };
    });
  postParameterMutation.mutate(
    { datalogger: payload },
    {
      onSuccess: () => {
        toast.success('Mapped Logger added successfully!');
        setIsOpen(false);
        setFormFields(defaultValues);
        setMappinglist([]);
     setIsform(true)
     setisApicall(false)
      },
      onError: (error: Error) => {
        setisApicall(false)
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        toast.error(`Failed to add report: ${errorMessage}`);
      },
    }
  );
}

  function onUpdateExceldata(data: any): void {
    setisApicall(true)
    try {
      const payload = Object.keys(data)
        .filter((key) => key.startsWith('stdParameter_'))
        .map((key, index) => {
          const parameter = key.replace('stdParameter_', '').trim()
          const [stdParameterRaw, uomRaw] = data[key]
            .split(',')
            .map((v: string) => v.trim())

          // coefficient
          const coeffKey = key.replace('stdParameter', 'Coefficient')
          const coEfficient = Number(data[coeffKey]) || 1

          // mapingId
          const mappingKey = key.replace('stdParameter', 'defMappingId')
          const defMapingId = Number(data[mappingKey]) || null

          const stdparameter = stdParameter.find(
            (v) => v.stdParameterName === String(stdParameterRaw),
          )

          return {
            parameterName: parameter,
            stdParamsId: stdparameter?.stdId,
            uom: String(uomRaw.replace(/[()]/g, '')),
            coEfficient,
            defMasterId: defmasterId,
            filePath: mappeddata[0]?.defFilePath,
            lastUpdatedBy: Number(userId),
            sequence: index + 1,
            defMapingId,
            status: 1,
          }
        })
      putParameterMutation.mutate(
        { dataLogger: payload },
        {
          onSuccess: () => {
            toast.success('Mapped Logger updated successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setisApicall(false)
          },
          onError: (error: Error) => {
            const errorMessage =
              error instanceof Error ? error.message : 'Unknown error'
            toast.error(`Failed to update : ${errorMessage}`)
            setisApicall(false)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Submission error'
      toast.error(`Error preparing report: ${errorMessage}`)
      console.error('Submission error:', error)
    }
  }
  const disabledata =
    formFields?.equipmentMakeName &&
    formFields?.defMasterName &&
    formFields?.siteName
  return (
  <div className="m-2.5">
    {isLoading  ? (
      // Show loader when loading or no data
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load Status!')
    ) : (
      <LoggerTable
        headcells={header}
        rows={rowdata}
        isdropdown={false}
        options={options}
        pageName="Parameters Mapping Template"
        exceldata={exeltemplate}
        functions={allFunctions}
        onDownloaddata={handleDownload}
        tablabel="Status"
        buttonLabel="Get File"
        downloadlabel="Download"
        fields={field}
        submitFunctionsdata={(data) => onSubmitdatas(data)}
        access={{
          hasCreateAccess: true,
          hasUpdateAccess: true,
          hasUploadAccess:
            formFields?.defMasterName && mappeddata.length === 0 ? true : false,
          hasDownloadAccess:
            formFields?.defMasterName && mappeddata.length === 0 ? true : false,
        }}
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

    {isOpen && (
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <Modal
          open={isOpen}
          onClose={handleClose}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          {isDatalogger ? (
            <Dataloggerform
              initialValues={formFields}
              submitFunctionvalue={(data) =>
                edit ? onUpdateExceldata(data) : onSubmitExceldata(data)
              }
              isform={isform}
              onClose={handleClose}
              fields={combinedFields}
              options={{ ...options, ...dynamicOptions }}
              styles={formStyles}
              label={
                edit ? 'Update New Parameters Mapping' : 'Create New Parameters Mapping'
              }
    buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}  
            />
          ) : (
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
              label={edit ? 'Update New Master' : 'Create New Master'}
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}            />
          )}
        </Modal>
      </div>
    )}
  </div>
);

}
