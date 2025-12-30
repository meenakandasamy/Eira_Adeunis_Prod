import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  CustomizeAlertUpdateDTO,
  CustomizeAlertDTO,
} from '@/modal/alertDto'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form';
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { useQueryClient } from '@tanstack/react-query'
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'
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
    const queryClient = useQueryClient()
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
    displayName:'',
    emailId: '',
    errorMessage: '',
    status: 'Active',
    fromTime: '00:01',
    toTime: '23:59',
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
    const [apicall, setisApicall] = useState<boolean>(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [equipmentIds,setEquipmentIds] = useState<string>("")
  const[allequipmentlist,setAllequipmentlist]= useState<Array<any>>([])
  const [status, setStatus] = useState<Array<status>>([])
   const [siteIddata, setSiteIddata] = useState<number | null>(
    getSelectedSiteId(),
  )


  const [selectedRole, setSelectedRole] = useState(
    getSelectedSiteName() ||
      (Array.isArray(Sitedata) && Sitedata.length > 0
        ? Sitedata[0].siteName
        : ''),
  )
  // useEffect(() => {
  //   if (Sitedata.length > 0) {
  //     setSiteIddata(Sitedata[0].siteId)
  //   }
  // }, [Sitedata])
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
    if ( Sitedata.length > 0 && status.length > 0) {
      const modified = rawAlerts.map((item) => {
        const conditionMatch = item.conditions.match(
          /(AND\s*\(&&\)|OR\s*\(\|\|\))/i,
        )
        const condition = conditionMatch ? conditionMatch[0] : '' 

        const siteObj = Sitedata.find((v) => v.siteId === item.siteId)
        const statusObj = status.find((v) => v.value === item.status)
        const equipmentObj = allequipmentlist.find(
          (v) => v.equipmentId === item.equipmentId,
        )

        const firstParam = item.parameters?.[0] || {}
        const secondParam = item.parameters?.[1] || {} 
        setdatalogger(Number(equipmentObj?.dataLoggerId))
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
      
      // Sort by: Level 1 - Site Name (alphabetical), Level 2 - Equipment Name (alphabetical), Level 3 - From Time
      const sorted = modified.sort((a, b) => {
        // Level 1: Sort by Site Name (alphabetical)
        const siteNameA = (a.siteName || '').toLowerCase()
        const siteNameB = (b.siteName || '').toLowerCase()
        if (siteNameA !== siteNameB) {
          return siteNameA.localeCompare(siteNameB)
        }
        
        // Level 2: Sort by Equipment Name (alphabetical)
        const displayNameA = (a.displayName || '').toLowerCase()
        const displayNameB = (b.displayName || '').toLowerCase()
        if (displayNameA !== displayNameB) {
          return displayNameA.localeCompare(displayNameB)
        }
        
        // Level 3: Sort by From Time
        const fromTimeA = a.fromTime || '00:00'
        const fromTimeB = b.fromTime || '00:00'
        return fromTimeA.localeCompare(fromTimeB)
      })
      
      setTableValue(sorted)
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

        setRawAlerts(data)
      },
          id: siteIddata,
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
    null
  // CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
  )
  const postMutation = useMutationFn(
    AddNewCustomizeAlert,
 null
  )
  const postdataloggerMutation = useMutationFn(
    getParams,
    CustomizeAlertQuery.GET_ALL_PARAMETER,
  )

 function onSubmit(data: CustomizeAlertDTO): void {
      setisApicall(true)
  const [fromH, fromM] = data.fromTime.split(':').map(Number)
  const [toH, toM] = data.toTime.split(':').map(Number)

  const fromMinutes = fromH * 60 + fromM
  const toMinutes = toH * 60 + toM

  if (toMinutes <= fromMinutes) {
    toast.error('To Time must be greater than From Time.')
    setisApicall(false)
    return
  }
  const siteId = Sitedata.find((v) => v.siteName === data.siteName);
  const statusdata = status.find((v) => v.label === String(data.status));
  const matchedSites = equipmentdata
    .filter((site) => formFields.displayName.includes(site.displayName))
    .map((site) => site.equipmentId);
  const parameters: any[] = [];

  for (let i = 0; i < 4; i++) {
    const suffix = i === 0 ? '' : i;
  const param = {
  parameter: (data as any)[`parameter${suffix}`],
  logic: (data as any)[`logic${suffix}`],
  value: Number((data as any)[`value${suffix}`]),
}
    if (param.parameter && param.logic && !isNaN(param.value)) {
      parameters.push(param);
    }
  }

  const extractOperator = (condition: string) => {
    if (!condition) return '';
    if (condition.includes('&&')) return '&&';
    if (condition.includes('||')) return '||';
    return condition;
  };
  let conditions = parameters[0]?.parameter || '';
  for (let i = 0; i < parameters.length - 1; i++) {
    const conditionKey = i === 0 ? 'condition' : `condition${i}`;
const operator = extractOperator((data as any)[conditionKey]);
    if (operator) {
      conditions += ` ${operator} ${parameters[i + 1].parameter}`;
    }
  }

 

  const payload: CustomizeAlertDTO = {
    parameters,
    conditions,
    siteId: Number(siteId?.siteId),
    createdBy: Number(sessionStorage.getItem('userId')),
    equipmentIds: matchedSites,
    status: Number(statusdata?.value),
    priority: data.priority,
    smsEnabled: data.smsEnabled,
    fromTime: `${data.fromTime}:00`,
    toTime: `${data.toTime}:00`,
    errorMessage: data.errorMessage,
    creationDate: new Date().toISOString(),
    userId: Number(sessionStorage.getItem('userId')),
  };
  postMutation.mutate(
    { alert: payload },
    {
      onSuccess: () => {
        toast.success('Customize Alert added successfully!');
        setIsOpen(false);
         const siteIdd = Number(siteId?.siteId)
          const siteName = String(siteId?.siteName)
          saveSelectedSite(siteName, siteIdd)
          setSiteIddata(siteIdd)
          setSelectedRole(siteName)
        setFormFields(defaultValues);
                    setisApicall(false)
                       queryClient.invalidateQueries({
            queryKey: [  CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,],
          })
      },
      onError: (error: any) => {
                    setisApicall(false)
        toast.error(`Failed to add Customize Alert: ${error.message || error}`);
      },
    }
  );
}


  function onUpdate(data: CustomizeAlertUpdateDTO): void {
      setisApicall(true)
        const [fromH, fromM] = data.fromTime.split(':').map(Number)
  const [toH, toM] = data.toTime.split(':').map(Number)

  const fromMinutes = fromH * 60 + fromM
  const toMinutes = toH * 60 + toM

  if (toMinutes <= fromMinutes) {
    toast.error('To Time must be greater than From Time.')
    setisApicall(false)
    return
  }
  const siteId = Sitedata.find((v) => v.siteName === data.siteName);
  const statusdata = status.find((v) => v.label === String(data.status));
    const equipmentId = equipmentdata.find((v) => v.displayName === String(data.displayName));
  // const matchedSites = equipmentdata
  //   .filter((site) => formFields.displayName.includes(site.displayName))
  //   .map((site) => site.equipmentId);

  // console.log(matchedSites);

  // Dynamically collect up to 4 parameters
  const parameters: any[] = [];

  for (let i = 0; i < 4; i++) {
    const suffix = i === 0 ? '' : i; // first field has no suffix
   const param = {
  parameter: (data as any)[`parameter${suffix}`],
  logic: (data as any)[`logic${suffix}`],
  value: Number((data as any)[`value${suffix}`]),
}

    // Only push valid ones (skip empty)
    if (param.parameter && param.logic && !isNaN(param.value)) {
      parameters.push(param);
    }
  }

  const extractOperator = (condition: string) => {
    if (!condition) return '';
    if (condition.includes('&&')) return '&&';
    if (condition.includes('||')) return '||';
    return condition;
  };
  let conditions = parameters[0]?.parameter || '';
  for (let i = 0; i < parameters.length - 1; i++) {
    const conditionKey = i === 0 ? 'condition' : `condition${i}`;
  const operator = extractOperator((data as any)[conditionKey]);
    if (operator) {
      conditions += ` ${operator} ${parameters[i + 1].parameter}`;
    }
  }



  const payload: CustomizeAlertUpdateDTO = {
    parameters,
    conditions,
    siteId: Number(siteId?.siteId),
    createdBy: Number(sessionStorage.getItem('userId')),
     equipmentId:Number(equipmentId?.equipmentId),
    status: Number(statusdata?.value),
    priority: data.priority,
    smsEnabled:data.smsEnabled,
    fromTime: `${data.fromTime}:00`,
    toTime: `${data.toTime}:00`,
    errorMessage: data.errorMessage,
    creationDate: new Date().toISOString(),
    userId: Number(sessionStorage.getItem('userId')),
  };

  console.log('Payload:', payload);

  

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
          setSiteIddata(Number(siteId?.siteId ))
          setFormFields(defaultValues) // Reset form fields
                    setisApicall(false)
           queryClient.invalidateQueries({
                      queryKey: [  CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,],
                    })
        },
        onError: (error: any) => {
                    setisApicall(false)
          toast.error(`Failed to update Customize Alert: ${error.message || error}`)
          // setFormFields(defaultValues)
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
      disabled: edit,
      required: true,
      onChange: (name: string, value: any) => {
        const siteId = Sitedata.find((site) => site.siteName === value)?.siteId
        if (!siteId) return
        setSiteId(siteId)
   saveSelectedSite(value, siteId)
   setSiteIddata(siteId)
        setFormFields((prev: any) => ({ ...prev,displayName:"",[name]: value }))
      },

        styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Active',
    disabled:!edit,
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
      type: 'multifieldselect',
      placeholder: 'Equipment Name',
      required: true,
  disabled: edit ? true : !formFields?.siteName,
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
        // If toTime is set and is before the new fromTime, reset toTime
        const toTime = formFields.toTime
        if (value && toTime) {
          const [fromHour, fromMin] = value.split(':').map(Number)
          const [toHour, toMin] = toTime.split(':').map(Number)
          const fromMinutes = fromHour * 60 + fromMin
          const toMinutes = toHour * 60 + toMin
          
          if (toMinutes < fromMinutes) {
            toast.error(`To Time cannot be before From Time. Resetting To Time.`)
            setFormFields((prev: any) => ({ ...prev, toTime: value }))
          }
        }
      },
    styles: {
  wrapper: 'flex flex-col gap-1',
  label: 'text-sm font-medium text-gray-500 dark:text-gray-300',
  input:
    'w-full h-9 px-3 py-2 rounded-md border ' +
    'border-gray-300 dark:border-gray-600 ' +
    'bg-white dark:bg-[#18181b] ' +
    'text-gray-900 dark:text-white ' +
    'focus:outline-none focus:ring-2 focus:ring-blue-300',
},

    },

    {
      name: 'toTime',
      label: 'To Time',
      type: 'time',
      required: true,
      placeholder: 'toTime',
  value: formFields?.fromTime,

      onChange: (name: string, value: any) => {
        const fromTime = formFields.fromTime || '00:00'
        if (value && fromTime) {
          const [fromHour, fromMin] = fromTime.split(':').map(Number)
          const [toHour, toMin] = value.split(':').map(Number)
          const fromMinutes = fromHour * 60 + fromMin
          const toMinutes = toHour * 60 + toMin
          
          if (toMinutes < fromMinutes) {
            toast.error(`To Time cannot be before From Time (${fromTime})`)
            return
          }
        }
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
    styles: {
  wrapper: 'flex flex-col gap-1',
  label: 'text-sm font-medium text-gray-500 dark:text-gray-300',
  input:
    'w-full h-9 px-3 py-2 rounded-md border ' +
    'border-gray-300 dark:border-gray-600 ' +
    'bg-white dark:bg-[#18181b] ' +
    'text-gray-900 dark:text-white ' +
    'focus:outline-none focus:ring-2 focus:ring-blue-300',
},

    },
    {
      name: 'parameter',
      label: 'Parameter',
      type: 'select',
      placeholder: 'Parameter',
  //  disabled: formFields?.displayName?.length === 0 ? true : false,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
      disabled:edit ,
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      placeholder: 'AND',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]
const generateConditionFields = (index: number) => {
  const i = index; // make naming clearer

  return [
    {
      name: `parameter${i}`,
      label: `Parameter`,
      type: 'select',
      options: parameter.map((state: any) => state.stdParameterName),
      required: true,
      placeholder: 'Parameter',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: `logic${i}`,
      label: 'Logic',
      type: 'select',
      placeholder: 'Greater',
      required: true,
      options: ['Equal', 'Greater', 'Less'],
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: `value${i}`,
      label: 'Value',
      type: 'text',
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
      name: `condition${i}`,
      label: 'Condition',
      type: 'select',
      required: true,
      disable: { edit },
      options: ['AND (&&)', 'OR (||)', 'NONE'],
      placeholder: 'AND',
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }));
      },
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ];
};

const getExtraConditionFields = () => {
  const extraFields: Array<Field> = [];

  // For first condition
  if (['AND (&&)', 'OR (||)'].includes(formFields?.condition)) {
    extraFields.push(...generateConditionFields(1));
  }

  // For second condition
  if (['AND (&&)', 'OR (||)'].includes(formFields?.condition1)) {
    extraFields.push(...generateConditionFields(2));
  }



  return extraFields;
};

// Combine base + dynamic condition fields
const allFields = [
  ...fields,
  ...getExtraConditionFields(),
];




const options = {
  status: status.map((state) => state.label),
  displayName: equipmentdata.map((data) => data.displayName),
  smsEnabled: ['Yes', 'No'],
  parameter: parameter.map((state: any) => state.stdParameterName),
  parameter1: parameter.map((state: any) => state.stdParameterName),
  parameter2: parameter.map((state: any) => state.stdParameterName),
   parameter3: parameter.map((state: any) => state.stdParameterName),
  logic: ['Equal', 'Greater', 'Less'],
  logic1: ['Equal', 'Greater', 'Less'],
  logic2: ['Equal', 'Greater', 'Less'],
   logic3: ['Equal', 'Greater', 'Less'],
  priority: ['High', 'Medium', 'Low'],
  condition: ['AND (&&)', 'OR (||)', 'NONE'],
  condition1: ['AND (&&)', 'OR (||)', 'NONE'],
    condition2: ['AND (&&)', 'OR (||)', 'NONE'],
     condition3: [ 'NONE'],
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
    setisApicall(false)
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  }

function handleOptionClick(option: string, row: any) {
  console.log(row.conditions, "row.conditions");

  if (option === 'Edit') {
    // 🔹 Find matching site and equipment details
    const siteIdObj = Sitedata.find((v) => v.siteId === row.siteId);
    const equipmentIdObj = equipmentdata.find((v) => v.equipmentId === row.equipmentId);
 
    setdatalogger(Number(equipmentIdObj?.dataLoggerId));
    setSiteId(row.siteId);
    const parameterFields: Record<string, any> = {};
    row.parameters?.forEach((param: any, index: number) => {
      const suffix = index === 0 ? '' : index; // parameter1, parameter2, etc.
      parameterFields[`parameter${suffix}`] = param.parameter;
      parameterFields[`logic${suffix}`] = param.logic;
      parameterFields[`value${suffix}`] = param.value;
    });

 const operators = (row.conditions || '').match(/(&&|\|\|)/g) || [];
const mappedOperators = operators.map((op:any) =>
  op === '&&' ? 'AND (&&)' : 'OR (||)'
);

// Dynamically assign conditions based on length
let condition = 'NONE';
let condition1 = 'NONE';
let condition2 = 'NONE';

if (mappedOperators.length === 1) {
  condition = mappedOperators[0];
} else if (mappedOperators.length === 2) {
  condition = mappedOperators[0];
  condition1 = mappedOperators[1];
} else if (mappedOperators.length >= 3) {
  condition = mappedOperators[0];
  condition1 = mappedOperators[1];
  condition2 = mappedOperators[2];
}

  

    // 🔹 Build complete form data
    const dtats = {
      ...row,
      ...parameterFields,
      siteName: siteIdObj?.siteName,
      condition,
      condition1,
      condition2,
      smsEnabled: row?.smsEnabled 
    };

    console.log('Flattened form data:', dtats);

    // 🔹 Update UI states
    setFormFields(dtats);
    setIsOpen(true);
    setEdit(true);
  }
}

  const handlechangeSite = (value: any) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)

    if (SiteId) {
      const siteIdValue = Number(SiteId.siteId)
      setSiteIddata(siteIdValue)
      // Save selected site to localStorage for persistence across pages
      saveSelectedSite(value, siteIdValue)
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
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load Equipment!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          labeldata="Site:"
          pageName="Customized Alarms Configuration"
          functions={allFunctions}
          tabsData={tabs}
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
          }}
            customSelectOptions={{
            options: Sitedata.map((site) => site.siteName),
            selectedValue: selectedRole,
            onChange: (value) => handlechangeSite(value),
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
                             isapicall={apicall}
              styles={formStyles}
              label={
                edit ? 'Update Customized Alarm Details' : 'Create New Customized Alarm'
              }
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}            />
          </Modal>
        </div>
      )}
    </div>
  )
}