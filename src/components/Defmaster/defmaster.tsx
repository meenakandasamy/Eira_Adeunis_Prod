import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { DefmasterDTO, DefmasterUpdateDTO } from '@/modal/defmasterDTO'
import type { DraggableItem } from './../ui/draggableList'
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
  useQueriesFnWithIdd
} from '@/utils/common/queryUtils'
import { LoggerTable } from '@/components/table/LoggercustomTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import {
  DefmasterQuery,
  DefmasterService
} from '@/integrations/Services/defmasterService'

import {
  UpdateDefmasterById,
  AddNewDefmaster,
} from '@/integrations/Services/defmasterService'
import {
  ReportsQuery,
  Reportsservices,
} from '@/integrations/Services/ReportService'

export default function defmaster(): JSX.Element {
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
  interface dataLogger {
    dataLoggerId: number
    dataLoggerName?: string
  }
  interface equipment {
    equipmentMakeId: number
    equipmentMakeName?: string
  }
  interface filepath {
    loggerFlag: number
    filePath?: string
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'equipmentMakeName',
      label: 'Equipment Make',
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
  const [tabvalue, setTabvalue] = useState<String>('siteReport')

  const defaultValues = {
    status: 'Active',
  defMasterId:"",
  defMasterName:'',
    equipmentMakeName: '',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<Array<status>>([])
  const [siteName, setSiteName] = useState<Array<siteName>>([])
  const [dataloggerList, setDataloggerList] = useState<Array<dataLogger>>([])
  const [datalogger, setDatalogger] = useState<Array<Row>>([])
  const [stdParameter, setstdParameter] = useState<Array<Row>>([])
  const [equipmentMake, setequipmentMake] = useState<Array<equipment>>([])
  const [filepath, setfilepath] = useState<Array<filepath>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [availableParameters, setAvailableParameters] = useState<
    DraggableItem[]
  >([])
  const [selectedParameters, setSelectedParameters] = useState<DraggableItem[]>(
    [],
  )
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [dataLoggerId, setDataLoggerId] = useState<number | null>(null)
  useEffect(() => {
    if (siteName.length > 0) {
      setSiteIddata(siteName[0].siteId)
    }
  }, [siteName])
  console.log(dataloggerList, 'dataloggerList')

  const Id = sessionStorage.getItem('userId')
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
      queryKey: DefmasterQuery.GET_ALL_DEFMASTER_LIST,
      api: DefmasterService.FetchAllEquipmentMake,
      setState: setequipmentMake,
    },
  ])
  const putMutation = useMutationFn(
    UpdateDefmasterById,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
  )
  const postMutation = useMutationFn(
    AddNewDefmaster,
    DefmasterQuery.GET_ALL_DEFMASTER_LIST,
  )
 
  // const statueinverter = [
  //   {
  //         queryKey: DataloggerQuery.GET_STANDARD_PARAMETER,
  //     api: dataloggerService.FetchAllgetStandardparameter,
  //     setState: setstdParameter,
  //     args: [siteIddata, dataLoggerId],
  //   },
  // ];
  
  //   // Only run inverter queries when a site is selected
  //   useQueriesFnWithIdd( statueinverter )
  function onSubmit(data: DefmasterDTO): void {
    console.log(data);
    
    try {
      const equipmet = equipmentMake.find((v) => v.equipmentMakeName === String(data.equipmentMakeName))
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
          },
          onError: (error: Error) => {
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
    function onSubmitdatas(data: DefmasterDTO): void {
  
  }

  function onUpdate(data: DefmasterUpdateDTO): void {
    const equipmet = equipmentMake.find((v) => v.equipmentMakeName === String(data.equipmentMakeName))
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
        },
        onError: (error: any) => {
          toast.error(`Failed to update status: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const fields: Array<Field> = [
    {
      name: 'equipmentMakeName',
      label: 'Equipment Make',
      type: 'select',
      placeholder: 'Site Name',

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
      name: 'filePath',
      label: 'File Path',
      type: 'select',
      placeholder: 'datalogger Name',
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
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'filePath',
      label: 'GET FILE',
      type: 'button',
      placeholder: 'datalogger Name',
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
    equipmentMakeName: equipmentMake.map((v) => v.equipmentMakeName),
    filePath: filepath.map((v) => v.filePath),
  }

  const formStyles = {
    label: 'text-sm font-bold text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white max-h-[90vh] overflow-auto',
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
  }

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })

      setFormFields(filteredValues)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Master Logger', value: 'masterlogger' },
    { label: 'Mapped Logger', value: 'mappedlogger' },
  ]

  const handletabchange = (value: any) => {
    console.log(value)
    setTabvalue(String(value))
  }
  const Availabledata = formFields?.range === 'DGR' ? availableParameters : []
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (
        <LoggerTable
          headcells={headCells}
          rows={tableValue}
          isdropdown={false}
          options={options}
          pageName="Parameter"
          functions={allFunctions}
          tablabel="Status"
             buttonLabel="Get File"
             downloadlabel="Download"
          fields={field}
             submitFunctionsdata={(data) =>
                onSubmitdatas(data)
              }
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          tabsData={tabs}
          hide={{
            add: false,
            filter: true,
            hidden: true,
            download: true,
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
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={fields}
              options={options}
              styles={formStyles}
              availableItems={Availabledata}
              selectedItems={selectedParameters}
              onSelectedChange={(newSelectedItems) => {
                setSelectedParameters(newSelectedItems)
              }}
              ondropChange={(newAvailableItems) => {
                setAvailableParameters(newAvailableItems)
              }}
              label={
                edit
                  ? 'Update New Master '
                  : 'Create New  Master'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
