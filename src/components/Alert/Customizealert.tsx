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
  const { hasCreateAccess, hasUpdateAccess, session } = props;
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
      id: 'emailId',
      label: 'Email',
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
    errorMessage: '',
    status: '',
    fromTime: '',
    toTime: '',
    priority: '',
    value: '',
    condition: '',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [rawAlerts, setRawAlerts] = useState<Array<any>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [equipmentdata, setEquipment] = useState<Array<Equipment>>([])
  const [parameter, setParameter] = useState<any>([])
  const [siteId, setSiteId] = useState<number>(0)
  const [datalogger, setdatalogger] = useState<number>(0)
  console.log(datalogger)

  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [status, setStatus] = useState<Array<status>>([])
  console.log(tableValue)

  console.log(siteIddata)
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
  useEffect(() => {
    if (rawAlerts.length > 0 && Sitedata.length > 0 && status.length > 0) {
      const modified = rawAlerts.map((item) => {
        console.log(item)

        // Extract only the logical operator part from the 'conditions' string
        const conditionMatch = item.conditions.match(
          /(AND\s*\(&&\)|OR\s*\(\|\|\))/i,
        )
        const condition = conditionMatch ? conditionMatch[0] : '' // e.g. "OR (||)"

        const siteObj = Sitedata.find((v) => v.siteId === item.siteId)
        const statusObj = status.find((v) => v.value === item.status)
        const equipmentObj = equipmentdata.find(
          (v) => v.equipmentId === item.equipmentId,
        )

        const firstParam = item.parameters?.[0] || {}
        const secondParam = item.parameters?.[1] || {} // <-- corrected index and variable name

        // setSiteId(item.siteId)
        setdatalogger(Number(equipmentObj?.dataLoggerId))

        return {
          ...item,
          siteName: siteObj?.siteName,
          displayName: equipmentObj?.displayName,
          statusLabel: statusObj?.label,
          status: item.status === 1 ? 'Active' : 'Inactive',
          parameter: firstParam.parameter,
          logic: firstParam.logic,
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
  }, [rawAlerts, Sitedata, equipmentdata, status])

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
      api: customerServices.FetchAllCustomizeAlerts,
      setState: (res: any) => {
        const data = Array.isArray(res) ? res : [res]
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
    const equipmentId = equipmentdata.find(
      (v) => v.displayName === String(data.displayName),
    )

    // Prepare parameter objects (1st line)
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
      // ...data,
      parameters,
      conditions,
      siteId: Number(siteId?.siteId),
      createdBy: Number(sessionStorage.getItem('userId')),
      equipmentId: Number(equipmentId?.equipmentId),
      status: Number(statusdata?.value),
      smsEnabled: enable,
      fromTime: `${data.fromTime}:00`, // ensure HH:mm:ss format
      toTime: `${data.toTime}:00`,
      errorMessage: data.errorMessage,
      priority: data.priority,
      creationDate: new Date().toISOString(),
      userId: Number(sessionStorage.getItem('userId')),
    }

    console.log(payload)

    postMutation.mutate(
      { alert: payload },
      {
        onSuccess: () => {
          toast.success('Equipment Detail added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(
            `Failed to add equipment Details: ${error.message || error}`,
          )
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: CustomizeAlertUpdateDTO): void {
    console.log(data)

    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const statusdata = status.find((v) => v.label === String(data.status))
    const equipmentId = equipmentdata.find(
      (v) => v.displayName === String(data.displayName),
    )

    // Prepare parameter objects (1st line)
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
      equipmentId: Number(equipmentId?.equipmentId),
      status: Number(statusdata?.value),
      smsEnabled: enable,
      fromTime: `${data.fromTime}:00`, // ensure HH:mm:ss format
      toTime: `${data.toTime}:00`,
      errorMessage: data.errorMessage,
      priority: data.priority,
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
          toast.success('Equipment Detail updated successfully!')
          setIsOpen(false)
          // setSiteIddata(Number(siteId?.siteId ))
          setFormFields(defaultValues) // Reset form fields
        },
        onError: (error: any) => {
          toast.error(`Failed to update Equipment: ${error.message || error}`)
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
          'w-full h-9 px-3 dark:text-white dark:bg-gray-700 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'smsEnabled',
      label: 'Enable SMS',
      type: 'select',
      placeholder: 'Yes',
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
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'displayName',
      label: 'Equipment',
      type: 'select',
      placeholder: 'Equipment Name',
      disable: !formFields?.siteName,
      onChange: (name: string, value: any) => {
        const dataLoggerId = equipmentdata.find(
          (site) => site.displayName === value,
        )?.dataLoggerId
        console.log(dataLoggerId)

        setdatalogger(Number(dataLoggerId))
        const data = {
          dataloggerId: [Number(dataLoggerId)],
        }

        postdataloggerMutation.mutate(
          { datalogger: data },
          {
            onSuccess: (response) => {
              setParameter(response)
            },
          },
        )

        setFormFields((prev: any) => ({
          ...prev,
          [name]: value,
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
      name: 'errorMessage',
      label: 'Error Message',
      type: 'text',
      placeholder: 'Error Message',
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
      placeholder: 'toTime',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 dark:text-white dark:bg-gray-700 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'priority',
      label: 'Priority',
      type: 'select',
      placeholder: 'High',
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
      type: 'text',
      placeholder: '150',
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
  const extraFields = ['AND (&&)', 'OR (||)'].includes(formFields.condition)
    ? [1].flatMap((i) => [
        {
          name: `parameter${i}`,
          label: `Parameter`,
          type: 'select',
          placeholder: `Parameter`,
        },
        {
          name: `logic${i}`,
          label: `Logic`,
          type: 'select',
          placeholder: `Greater`,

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
          styles: {
            wrapper: 'flex flex-col gap-1',
            label: 'text-sm font-medium text-gray-500',
            input:
              'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
          },
        },
      ])
    : []
  const allFields = [...fields, ...extraFields]

  const options = {
    status: status.map((state) => state.label),
    displayName: equipmentdata.map((data) => data.displayName),
    smsEnabled: ['Yes', 'No'],
    parameter: parameter.map((state: any) => state.stdParameterName),
    parameter1: parameter.map((state: any) => state.stdParameterName),
    priority: ['High', 'Medium', 'Low'],
    logic: ['Equal', 'Greater', 'Less'],
    logic1: ['Equal', 'Greater', 'Less'],
    condition: ['AND (&&)', 'OR (||)', 'NONE'],

    siteName: Sitedata.map((site) => site.siteName),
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
    setFormFields(defaultValues)
  }

  function handleOptionClick(option: string, row: any) {
    if (option === 'Edit') {
      setSiteId(row.siteId)
      const siteId = Sitedata.find((v) => v.siteId === row.siteId)
      const statusdata = status.find((v) => v.value === row.status)
      const equipmentId = equipmentdata.find(
        (v) => v.equipmentId === row.equipmentId,
      )

      setdatalogger(Number(equipmentId?.dataLoggerId))
      const dtats = {
        ...row,
        siteName: siteId?.siteName,
        displayName: equipmentId?.displayName,
        staus: statusdata?.label,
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
                edit ? 'Update Customize Alert' : 'Create New Customize Alert'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
