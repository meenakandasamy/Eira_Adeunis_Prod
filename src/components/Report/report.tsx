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
UpdateReportsById,
AddNewReports
} from '@/integrations/Services/reportService';
import {
 ReportsQuery,
  Reportsservices
} from '@/integrations/Services/reportService';

export default function Statusconfig(): JSX.Element {
  const router = useRouter()
  const isOEM = Number(sessionStorage.getItem('userTypeId')) == 1
  const customerId = Number(sessionStorage.getItem('customerId'))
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
      label: 'Time period ',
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
      label: 'Mail Id ',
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
    range:''
    
    
    

    
  };
  const [formFields, setFormFields] = useState<any>(defaultValues);
  const [isOpen, setIsOpen] = useState(false);
   const [status, setStatus] = useState<Array<status>>([]);
   const [reportId,setReportId]=useState<Number>(0);
    const [siteName, setSiteName] = useState<Array<siteName>>([]);
    const [reportdata,setReportdata]=useState<Array<any>>([]);
  const [edit, setEdit] = useState<boolean>(false);
  const [tableValue, setTableValue] = useState<Array<Row>>([]);
  const [Parameter,setParameter]=useState<Array<Parameter>>([]);
  const [customerdata,setCustomer]= useState<Array<customerdata>>([]);
const [availableParameters, setAvailableParameters] = useState<DraggableItem[]>([]);
const [selectedParameters, setSelectedParameters] = useState<DraggableItem[]>([]);
const [currentReportId, setCurrentReportId] = useState<string>('');
console.log(reportdata,"reportdata");

useEffect(() => {
  if (Parameter.length > 0) {
    const mapped = Parameter.map(param => ({
      id: param.parameterId.toString(),
      content: <div>{param.parameterName}</div>,
    }));
    console.log(mapped, "mapped");
    
    setAvailableParameters(mapped);
    setSelectedParameters([]);
    
    // Update table data with parameter names when Parameter data is available
    if (tableValue.length > 0) {
      const updatedTableValue = tableValue.map((item) => {
        let parameterName = item.parameterName || '';
        
        if (item.parameterIds && Array.isArray(item.parameterIds)) {
          const parameterNames = item.parameterIds
            .map(paramId => {
              const param = Parameter.find(p => p.parameterId === paramId);
              return param ? param.parameterName : '';
            })
            .filter(name => name !== '')
            .join(', ');
          
          if (parameterNames) {
            parameterName = parameterNames;
          }
        }
        
        return {
          ...item,
          parameterName: parameterName,
        };
      });
      setTableValue(updatedTableValue);
    }
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  console.log(formFields?.range, 'formFields')

  const [isOpen, setIsOpen] = useState(false)
  const [status, setStatus] = useState<Array<status>>([])
  const [siteName, setSiteName] = useState<Array<siteName>>([])

  const [edit, setEdit] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Parameter, setParameter] = useState<Array<Parameter>>([])
  const [customerdata, setCustomer] = useState<Array<customerdata>>([])
  const [availableParameters, setAvailableParameters] = useState<
    DraggableItem[]
  >([])
  console.log(availableParameters, 'availableParameters')

  const [selectedParameters, setSelectedParameters] = useState<DraggableItem[]>(
    [],
  )
  const [currentReportId, setCurrentReportId] = useState<string>('')
  console.log(availableParameters, 'availableParameters')
  console.log(selectedParameters, 'selectedParameters')
  useEffect(() => {
    if (Parameter.length > 0) {
      const mapped = Parameter.map((param) => ({
        id: param.parameterId.toString(),
        content: <div>{param.parameterName}</div>,
      }))
      console.log(mapped, 'mapped')

      setAvailableParameters(mapped)
      setSelectedParameters([])

      // Update table data with parameter names when Parameter data is available
      if (tableValue.length > 0) {
        const updatedTableValue = tableValue.map((item) => {
          let parameterName = item.parameterName || ''

          if (item.parameterIds && Array.isArray(item.parameterIds)) {
            const parameterNames = item.parameterIds
              .map((paramId) => {
                const param = Parameter.find((p) => p.parameterId === paramId)
                return param ? param.parameterName : ''
              })
              .filter((name) => name !== '')
              .join(', ')

            if (parameterNames) {
              parameterName = parameterNames
            }
          }

          return {
            ...item,
            parameterName: parameterName,
          }
        })
        setTableValue(updatedTableValue)
      }
    }
  }, [Parameter, tableValue.length > 0])

  const Id = sessionStorage.getItem('userId')
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: ReportsQuery.GET_ALL_REPORTS,
      api: Reportsservices.FetchAllReportss,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => {
      let parameterName = item.parameterName || '';
      if (item.parameterIds && Array.isArray(item.parameterIds) && Parameter.length > 0) {
        const parameterNames = item.parameterIds
          .map(paramId => {
            const param = Parameter.find(p => p.parameterId === paramId);
            return param ? param.parameterName : '';
          })
          .filter(name => name !== '')
          .join(', ');
        
        if (parameterNames) {
          parameterName = parameterNames;
        }
      }
      
      return {
        ...item,
        status: item.status === 1 ? "Active" : "Inactive",
        parameterName: parameterName,
      };
    });
    setTableValue(modified);
  },},
     {
      queryKey: ReportsQuery. GET_ALL_PARAMETER,
      api: Reportsservices.FetchAllParameter,
      setState:setParameter
  },
   
    
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
    {
      queryKey: ReportsQuery.GET_ALL_PARAMETER,
      api: Reportsservices.FetchAllParameter,
      setState: setParameter,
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
  const postMutation = useMutationFn(
    AddNewReports,
    ReportsQuery.GET_ALL_REPORTS,
  )
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: setSiteName,
        id:Id
    },
   {
      queryKey: ReportsQuery. GET_ALL_PARAMETER,
      api: Reportsservices. FetchReportDownload,
      setState: setReportdata,
        id:reportId
    },]
 useQueriesFnWithId(StateCallQuery)
function onSubmit(data: ReportDTO): void {
  try {
    // Find site and status with proper null checks
    const site = siteName.find((v) => v.siteName === String(data.siteName));
    const statusData = status.find((v) => v.label === String(data.status));

      if (!site) {
        throw new Error('Site not found')
      }
      if (!statusData) {
        throw new Error('Status not found')
      }

      // Process email arrays with error handling
      const processEmailArray = (emailString?: string): string[] => {
        if (!emailString) return []
        return emailString
          .split(',')
          .map((email) => email.trim())
          .filter(Boolean)
      }

      // Get selected parameter IDs - require parameters for all ranges except DGR
      const parameterIds = selectedParameters.map((param) => Number(param.id))

      if (data.range !== 'DGR' && parameterIds.length === 0) {
        toast.error('Please select at least one parameter for this report type')
        return
      }

      // Create payload with proper typing
      const payload: ReportDTO = {
        userId: Number(userId),
        range: data.range,
        reportName: data.reportName,
        status: Number(statusData.value),
        emailId: processEmailArray(data.emailId as string),
        emailId_CC: processEmailArray(data.emailId_CC as string),
        siteId: Number(site.siteId),
        categoryName: 'singleSites',
        parameterIds: parameterIds,
      }

      console.log('Submitting payload:', payload)

      postMutation.mutate(
        { report: payload },
        {
          onSuccess: () => {
            toast.success('Report added successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setSelectedParameters([])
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

  function onUpdate(data: ReportUpdateDTO & { reportId?: string }): void {
    try {
      // Find site and status with proper null checks
      const site = siteName.find((v) => v.siteName === String(data.siteName))
      const statusData = status.find((v) => v.label === String(data.status))

      if (!site) {
        throw new Error('Site not found')
      }
      if (!statusData) {
        throw new Error('Status not found')
      }

      // Process email arrays with error handling
      const processEmailArray = (emailString?: string): string[] => {
        if (!emailString) return []
        return emailString
          .split(',')
          .map((email) => email.trim())
          .filter(Boolean)
      }

      // Get selected parameter IDs - require parameters for all ranges except DGR
      const parameterIds = selectedParameters.map((param) => Number(param.id))

      if (data.range !== 'DGR' && parameterIds.length === 0) {
        toast.error('Please select at least one parameter for this report type')
        return
      }

      // Create payload with proper typing
      const payload: ReportUpdateDTO = {
        userId: Number(userId),
        range: data.range,
        reportName: data.reportName,
        status: Number(statusData.value),
        emailId: processEmailArray(data.emailId as string),
        emailId_CC: processEmailArray(data.emailId_CC as string),
        siteId: Number(site.siteId),
        categoryName: 'singleSites',
        parameterIds: parameterIds,
      }

      console.log('Updating payload:', payload)

      putMutation.mutate(
        { ReportsId: currentReportId, Reports: payload },
        {
          onSuccess: () => {
            toast.success('Report updated successfully!')
            setIsOpen(false)
            setFormFields(defaultValues)
            setSelectedParameters([])
          },
          onError: (error: any) => {
            toast.error(`Failed to update report: ${error.message || error}`)
            setFormFields(defaultValues)
          },
        },
      )
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Update error'
      toast.error(`Error preparing report update: ${errorMessage}`)
      console.error('Update error:', error)
    }
  }

  const fields: Array<Field> = [
    {
      name: 'reportName',
      label: 'Report Name',
      type: 'text',
      placeholder: 'Report Name',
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
      placeholder: 'Site Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md dark:text-white dark:bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'emailId',
      label: 'EmailId',
      type: 'text',
      placeholder: 'Email Id',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'emailId_CC',
      label: 'CC EmailId',
      type: 'text',
      placeholder: 'CC Email',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'reportType',
      label: 'Report Type',
      type: 'text',
      placeholder: 'Report Type',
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
      type: 'select',
      placeholder: 'Schedule Frequency',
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
      placeholder: 'Active',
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
    siteName: siteName.map((v) => v.siteName),
    range: ['DGR', 'Daily', 'Weekly', 'Monthly', 'Yearly'],
  }

  const formStyles = {
    label: 'text-sm font-bold  dark:text-white  mb-1',
    container:
      'flex items-center  justify-center min-h-screen p-4 overflow-auto ',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 dark:hover:bg-blue-400 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 dark:hover:bg-red-400 hover:text-white',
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
    setSelectedParameters([])
  }

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit') {
      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })

      setFormFields(filteredValues)

      // Store the report ID for update
      setCurrentReportId(row.reportId || row.id || '')

      // Populate selected parameters for editing
      if (row.parameterIds && Array.isArray(row.parameterIds)) {
        const selectedParams = Parameter.filter((param) =>
          row.parameterIds.includes(param.parameterId),
        ).map((param) => ({
          id: param.parameterId.toString(),
          content: <div>{param.parameterName}</div>,
        }))
        setSelectedParameters(selectedParams)

        // Update available parameters (remove selected ones)
        const availableParams = Parameter.filter(
          (param) => !row.parameterIds.includes(param.parameterId),
        ).map((param) => ({
          id: param.parameterId.toString(),
          content: <div>{param.parameterName}</div>,
        }))
        setAvailableParameters(availableParams)
      }

      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  console.log( console.log(reportdata,"reportdata"));
  
 const handleDownload = (value: any) => {
  setReportId(Number(value.reportId));
  console.log(reportdata,"reportdata");
  
  const pdfData = value.reportId;
  const byteCharacters = atob(pdfData); 
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);

  const blob = new Blob([byteArray], { type: "application/pdf" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "report.pdf";
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};

  
   const Availabledata = formFields?.range !== "DGR" ? availableParameters : []
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Status!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          isdropdown={false}
          pageName="Report Configuartion"
          functions={allFunctions}
          tablabel="Status"
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          tabsData={[]}
          hide={{
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
            Delete: true,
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
              availableItems={Availabledata}
              selectedItems={selectedParameters}
              onSelectedChange={(newSelectedItems) => {
                setSelectedParameters(newSelectedItems)
              }}
              ondropChange={(newAvailableItems) => {
                setAvailableParameters(newAvailableItems)
              }}
              label={edit ? 'Update Report' : 'Create New Report'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
