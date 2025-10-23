import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  CustomizeAlertUpdateDTO,
  CustomizeAlertDTO,
} from '@/modal/alertDto'
import type { BaseProps } from '@/types/common'
// import type { Field } from '@/types/form';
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
  AddNewCustomizeAlert,
  getParams,
  UpdateCustomizeAlertById,
  CustomizeAlertQuery,
  customerServices,
} from '@/integrations/Services/customizeAlert'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'

interface Equipment extends BaseProps {}

export const Customizealert = (props: Equipment): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  interface Site {
    siteId: number
    siteName: string
  }
  interface category {
    categoryId: number
    equipmentCategory?: string
  }
  interface Equipment {
    equipmentId: number
    displayName?: string
    dataLoggerId?: number
  }
  interface Parameter {
    stdUom?: string
    stdParameterName?: string
    stdId?: number
  }

  interface status {
    value: number
    label?: string
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'siteName',
      label: 'Site Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'displayName',
      label: 'Equipment Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'parameter',
      label: 'Parameter',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'logic',
      label: 'Logic',
      defaultView: true,
      view: true,
      filterable: true,
    },
       {
      id: 'priority',
      label: 'Priority',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'errorMessage',
      label: 'Error Message',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'fromTime',
      label: 'From Time',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'toTime',
      label: 'To Time',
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

  const defaultValues = {
    siteName: '',
    smsEnabled: '',
    parameter: '',
    logic: '',
    emailId: '',
    errorMessage: '',
    status: 'Active',
    fromTime: '00:00',
    toTime: '00:00',
    priority: '',
    value: '',
    condition: 'NONE',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [rawAlerts, setRawAlerts] = useState<Array<any>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [equipmentdata, setEquipment] = useState<Array<Equipment>>([])
  const [parameter, setParameter] = useState<any>([])
  const [siteId, setSiteId] = useState<number>(0)
  const [datalogger, setdatalogger] = useState<number>(0)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [equipmentIds,setEquipmentIds] = useState<string>("")
  const[allequipmentlist,setAllequipmentlist]= useState<Array<any>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [status, setStatus] = useState<Array<status>>([])
  console.log(formFields,"formFields");
  
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
useEffect(() => {
  if (allequipmentlist.length > 0 && edit) {
    const equipment = allequipmentlist.find(
      (v) => v.equipmentId === formFields?.equipmentId
    )

    if (equipment) {
      setFormFields((prev:any) => ({
        ...prev,
        displayName: [equipment.displayName],
      }))
      setdatalogger(Number(equipment.dataLoggerId))
       const data = { dataloggerId: [Number(equipment.dataLoggerId)] }

      postdataloggerMutation.mutate(
        { datalogger: data },
        {
          onSuccess: (response) => {
            setParameter(response)
          },
        },
      )
    }
  }
}, [allequipmentlist, edit, formFields?.equipmentId])

  useEffect(() => {
    if (rawAlerts.length > 0 && Sitedata.length > 0 && status.length > 0) {
      const modified = rawAlerts.map((item) => {
        const conditionMatch = item.conditions.match(
          /(AND\s*\(&&\)|OR\s*\(\|\|\))/i,
        )
        const condition = conditionMatch ? conditionMatch[0] : '' // e.g. "OR (||)"

        const siteObj = Sitedata.find((v) => v.siteId === item.siteId)
        const statusObj = status.find((v) => v.value === item.status)
        const equipmentObj = allequipmentlist.find(
          (v) => v.equipmentId === item.equipmentId,
        )

        const firstParam = item.parameters?.[0] || {}
        const secondParam = item.parameters?.[1] || {} 
        setdatalogger(Number(equipmentObj?.dataLoggerId))
console.log();

        return {
          ...item,
          siteName: siteObj?.siteName,
          displayName: equipmentObj?.displayName,
          statusLabel: statusObj?.label,
          status: item.status === 1 ? 'Active' : 'Inactive',
          parameter: firstParam.parameter,
          logic: firstParam.logic,
          // priority: item.priority:
          //   item.priority === 1
          //     ? 'Low'
          //     : item.priority === 2
          //       ? 'Medium'
          //       : 'High',
          value: firstParam.value,
          toTime: item.toTime?.substring(0, 5),
          fromTime: item.fromTime?.substring(0, 5),
          condition,

          parameter1: secondParam.parameter,
          logic1: secondParam.logic,
          value1: secondParam.value,
        }
      })
      setTableValue(modified)
    }
  }, [rawAlerts, Sitedata, allequipmentlist, status])

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
      api: customerServices.FetchAllCustomizeAlerts,
      setState: (res: any) => {
        const data = Array.isArray(res) ? res : [res]
         const equipmentId = data
    .map(item => item.equipmentId)
    .filter(id => id !== null) 
    .join(","); 
setEquipmentIds(equipmentId)
  console.log("Equipment IDs:", equipmentIds); 
        setRawAlerts(data)
      },
    },

    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_EQUIPMENT_BY_SITE_ID,
      api: commonServices.FetchAllEquipmentsBySiteId,
      setState: setEquipment,
      id: siteId,
    },
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices.FetchSiteList,
      setState: setSitedata,
      id: Number(sessionStorage.getItem('userId')),
    },
       {
      queryKey: commonQuery.GET_ALL_EQUIPMENT,
      api: commonServices.FetchAllequipmentList,
      setState: setAllequipmentlist,
      id:equipmentIds,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdateCustomizeAlertById,
    CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
  )
  const postMutation = useMutationFn(
    AddNewCustomizeAlert,
    CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
  )
  const postdataloggerMutation = useMutationFn(
    getParams,
    CustomizeAlertQuery.GET_ALL_PARAMETER,
  )

  function onSubmit(data: CustomizeAlertDTO): void {
    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const statusdata = status.find((v) => v.label === String(data.status))
        const matchedSites = equipmentdata
      .filter((site) => formFields.displayName.includes(site.displayName))
      .map((site) => site.equipmentId)
console.log(matchedSites);

    const param1 = {
      parameter: data.parameter,
      logic: data.logic,
      value: Number(data.value),
    }

    // Prepare parameter objects (2nd line, optional)
    const param2 =
      data.parameter1 && data.logic1 && data.value1
        ? {
            parameter: data.parameter1,
            logic: data.logic1,
            value: Number(data.value1),
          }
        : null

    // Build parameters array
    const parameters = param2 ? [param1, param2] : [param1]

    // Build condition string
    const conditions = param2
      ? `${data.parameter} ${data.condition} ${data.parameter1}`
      : data.parameter

    const enable = String(data.smsEnabled) === 'Yes' ? true : false
    const payload: CustomizeAlertDTO = {
      parameters,
      conditions,
      siteId: Number(siteId?.siteId),
      createdBy: Number(sessionStorage.getItem('userId')),
      equipmentIds: matchedSites,
      status: Number(statusdata?.value),
       priority: 
            data.priority ,
      smsEnabled: enable,
      fromTime: `${data.fromTime}:00`,
      toTime: `${data.toTime}:00`,
      errorMessage: data.errorMessage,
      creationDate: new Date().toISOString(),
      userId: Number(sessionStorage.getItem('userId')),
    }

    console.log(payload)

    postMutation.mutate(
      { alert: payload },
      {
        onSuccess: () => {
          toast.success('Customize Alert added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(
            `Failed to add Customize Alert: ${error.message || error}`,
          )
          // setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: CustomizeAlertUpdateDTO): void {
    console.log(data)

    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const statusdata = status.find((v) => v.label === String(data.status))
      const equipmentId = equipmentdata.find((v) => v.displayName === String(data.displayName))

    const param1 = {
      parameter: data.parameter,
      logic: data.logic,
      value: Number(data.value),
    }

    // Prepare parameter objects (2nd line, optional)
    const param2 =
      data.parameter1 && data.logic1 && data.value1
        ? {
            parameter: data.parameter1,
            logic: data.logic1,
            value: Number(data.value1),
          }
        : null

    // Build parameters array
    const parameters = param2 ? [param1, param2] : [param1]

    // Build condition string
    const conditions = param2
      ? `${data.parameter} ${data.condition} ${data.parameter1}`
      : data.parameter

    const enable = String(data.smsEnabled) === 'Yes' ? true : false
    const payload: CustomizeAlertUpdateDTO = {
      // ...data,
      parameters,
      conditions,
      siteId: Number(siteId?.siteId),
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
      equipmentId:Number(equipmentId?.equipmentId),
      status: Number(statusdata?.value),
      smsEnabled: enable,
        priority: 
            data.priority ,
      fromTime: `${data.fromTime}:00`,
      toTime: `${data.toTime}:00`,
      errorMessage: data.errorMessage,
      creationDate: new Date().toISOString(),
      userId: Number(sessionStorage.getItem('userId')),
    }

    console.log(payload)
    putMutation.mutate(
      {
        alertId: data.id?.toString() || '',
        alert: payload,
      },
      {
        onSuccess: () => {
          toast.success('Customize Alert updated successfully!')
          setIsOpen(false)
          // setSiteIddata(Number(siteId?.siteId ))
          setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Customize Alert: ${error.message || error}`)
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
      placeholder: 'Site Name',
      required: true,
      onChange: (name: string, value: any) => {
        const siteId = Sitedata.find((site) => site.siteName === value)?.siteId
        console.log(siteId)

        if (!siteId) return
        setSiteId(siteId)

        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },

        styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'priority',
      label: 'priority',
      type: 'select',
      placeholder: 'Priority',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'smsEnabled',
      label: 'Enable SMS',
      type: 'select',
      placeholder: 'Yes',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Active',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'displayName',
      label: 'Equipment Name',
      type: 'multiSelect',
      placeholder: 'Equipment Name',
      required: true,
      disabled: !formFields?.siteName,
      onChange: (_: any, value: string[]) => {
        setFormFields({ ...formFields, displayName: value })

        // Find matching dataLoggerIds for all selected displayNames
        const dataLoggerIds = equipmentdata
          .filter((site) => value.includes(String(site.displayName)))
          .map((site) => site.dataLoggerId)

        console.log('All DataLoggerIds:', dataLoggerIds)

        // ✅ Only use the first selected index for API call
        if (value.length === 1) {
          const firstLoggerId = dataLoggerIds[0]
          setdatalogger(Number(firstLoggerId))

          const data = { dataloggerId: [Number(firstLoggerId)] }

          postdataloggerMutation.mutate(
            { datalogger: data },
            {
              onSuccess: (response) => {
                setParameter(response)
              },
            },
          )
        }
      },

      value: formFields.displayName,

      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'errorMessage',
      label: 'Error Message',
      type: 'text',
      placeholder: 'Error Message',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'fromTime',
      label: 'From Time',
      type: 'time',
      required: true,
      placeholder: 'Equipment Name',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'toTime',
      label: 'To Time',
      type: 'time',
      required: true,
      placeholder: 'toTime',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'parameter',
      label: 'Parameter',
      type: 'select',
      placeholder: 'Parameter',
      disabled: !formFields?.displayName,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'logic',
      label: 'Logic',
      type: 'select',
      placeholder: 'Greater',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'value',
      label: 'Value',
      type: 'number',
      placeholder: '150',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'condition',
      label: 'Condition',
      type: 'select',
      required: true,
      disable: { edit },
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      placeholder: 'AND',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]
  console.log(formFields,"formFields");
  
  const extraFields = ['AND (&&)', 'OR (||)'].includes(formFields.condition)
    ? [1].flatMap((i) => [
        {
          name: `parameter${i}`,
          label: `Parameter`,
          type: 'select',
          required: true,
          placeholder: `Parameter`,
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
        {
          name: `logic${i}`,
          label: `Logic`,
          type: 'select',
          placeholder: `Greater`,
          required: true,
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
        {
          name: `value${i}`,
          label: `Value`,
          type: 'text',
          placeholder: `150`,
          required: true,
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
         {
      name: `condition${i}`,
      label: 'Condition',
      type: 'select',
      required: true,
      disable: { edit },
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      placeholder: 'AND',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },}
      ])
    : []
  const allFields = [...fields, ...extraFields]

const options = {
  status: status.map((state) => state.label),
  displayName: equipmentdata.map((data) => data.displayName),
  smsEnabled: ['Yes', 'No'],
  parameter: parameter.map((state: any) => state.stdParameterName),
  parameter1: parameter.map((state: any) => state.stdParameterName),
  parameter2: parameter.map((state: any) => state.stdParameterName),
  logic: ['Equal', 'Greater', 'Less'],
  logic1: ['Equal', 'Greater', 'Less'],
  logic2: ['Equal', 'Greater', 'Less'],
  priority: ['High', 'Medium', 'Low'],
  condition: ['AND (&&)', 'OR (||)', 'NONE'],
  condition1: ['AND (&&)', 'OR (||)', 'NONE'],
  siteName: Sitedata.map((site) => site.siteName),
};


  const formStyles = {
    label: 'text-sm font-bold dark:text-white text-black mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto',
    form: 'w-[90%] md:w-[70%] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 max-h-[90vh] overflow-auto',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white',
    grid: 'grid grid-cols-1 sm:grid-cols-4 gap-4  md:gap-6 w-full',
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
    setSiteId(row.siteId)
    const equipmentId = equipmentdata.find(
      (v) => v.equipmentId === row.equipmentId,
    )
    if (option === 'Edit') {
      const siteId = Sitedata.find((v) => v.siteId === row.siteId)
      const statusdata = status.find((v) => v.value === row.status)
      setdatalogger(Number(equipmentId?.dataLoggerId))
      console.log(row);
      const dtats = {
        ...row,
        siteName: siteId?.siteName,
        condition:row.condition===""?"NONE":row.condition,
        staus: statusdata?.label,
        smsEnabled: row?.smsEnabled === "true" ? 'Yes' : 'No',
      }
     
      setFormFields(dtats)
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const tabs: Array<Tab> = [
    { label: 'Total Alert', value: 'total' },
    { label: 'Active Alert', value: 'active' },
    { label: 'Inactive Alert', value: 'inactive' },
  ]
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load Equipment!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Customized Alarms Configuration"
          functions={allFunctions}
          tabsData={tabs}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
          hide={{
            add: !hasCreateAccess,
            filter: false,
            hidden: false,
            download: false,
            uploadDownload: true,
              downloadTemplate: true,
            Delete: true,
          }}
        />
      )}
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={handleClose}>
            <CustomForm
              initialValues={formFields}
              submitFunction={(data) =>
                edit ? onUpdate(data) : onSubmit(data)
              }
              onClose={handleClose}
              fields={allFields}
              options={options}
              styles={formStyles}
              label={
                edit ? 'Update Customize Alert' : 'Create New Customized Alert'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
