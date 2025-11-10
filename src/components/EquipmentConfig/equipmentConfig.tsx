import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { EquipmentconfigUpdateDTO } from '@/modal/equipmentconfigDTO'

import type { BaseProps } from '@/types/common'
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  EquipmentConfigQuery,
  UpdateEquipmentConfig,
  FetchAllEquipmentdetailss,
  FetchDataLoggerListBySiteId,
  FetchStatusListByCompanyId,
  FetchAllEquipmentsBySiteId,
} from '@/integrations/Services/equipmentconfigService'
import { commonQuery } from '@/integrations/Services/commonService'
import { FetchSiteList } from '@/integrations/Services/commonService'
import { EquipmentdetailsQuery } from '@/integrations/Services/equipmentdetailsService'
import { string } from 'zod'
import type { JSX } from 'react/jsx-runtime'

interface Equipment extends BaseProps {}

export const EquipmentConfig = (props: Equipment): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  interface Site {
    siteId: number
    siteName?: string
  }
  interface Datalogger {
    dataLoggerId: number
    dataLoggerName?: string
  }
  interface Equipment {
    equipmentId: number
    disaplayName?: string
  }
  interface Statusmaster {
    statusMasterId: number
    statusMasterName?: string
  }

  const defaultValues = {
    siteId: '',
    equipmentId: '',
    equipmentName: '',
    siteName: '',
    dataLoggerName: '',
    dailyGenBasedOn: '',
    dataLoggerId: '',
    energyCounter: '',
    ftpDefDevicesn: '',
    modBusAddress: '',
    device_Sn: '',
    controller: '',
    prodFlag: '1',
    status: '',
    statusMasterName: '',
    displayName: '',
    statusMasterId: '',
    lastUpdatedBy: '',
    serialNo: '',
    multipleController: '',
  }
  const headCells: Array<HeadCell> = [
    { id: 'siteName', label: 'Site Name', view: true, filterable: true },
    {
      id: 'displayName',
      label: 'Equipment Name',
      view: true,
      filterable: true,
    },
    { id: 'serialNo', label: 'Serial Number', view: true, filterable: true },
    {
      id: 'modBusAddress',
      label: 'Modbus Address',
      view: true,
      filterable: true,
    },
    {
      id: 'dataLoggerName',
      label: 'Data Logger',
      view: true,
      filterable: true,
    },
    {
      id: 'statusMasterName',
      label: 'Status Master',
      view: true,
      filterable: true,
    },
    { id: 'createdDate', label: 'Created Date', view: true, filterable: true },
    { id: 'status', label: 'Status', view: true, filterable: true },
    { id: 'action', label: 'Action', view: true, filterable: false },
  ]

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [siteId, setSiteId] = useState<number>(getSelectedSiteId() || 0)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [selectedRole, setSelectedRole] = useState(getSelectedSiteName() || '')
  const [equipmentsideid, setEquipmentsideid] = useState<Array<Equipment>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [dataLoggerList, setDataLoggerList] = useState<Array<Datalogger>>([])
  const [statusMasterList, setStatusMasterList] = useState<Array<Statusmaster>>(
    [],
  )
console.log(formFields?.multipleController,"formFields");


  
  useEffect(() => {
    if (Sitedata.length > 0) {
      // If there's a saved site in localStorage that exists in Sitedata, use it
      const savedSiteName = getSelectedSiteName()
      const savedSite = savedSiteName
        ? Sitedata.find((site) => site.siteName === savedSiteName)
        : null

      if (savedSite) {
        setSiteIddata(savedSite.siteId)
        setSelectedRole(savedSite.siteName || '')
      } else {
        // Otherwise use the first site as default
        setSiteIddata(Sitedata[0].siteId)
        setSelectedRole(Sitedata[0].siteName || '')
        // Save the default site to localStorage
        if (Sitedata[0].siteName) {
          saveSelectedSite(Sitedata[0].siteName, Sitedata[0].siteId)
        }
      }
    }
  }, [Sitedata])
  const putMutation = useMutationFn(
    UpdateEquipmentConfig,
    EquipmentConfigQuery.GET_EQUIPMENT_BY_SITE_ID,
  )

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: EquipmentConfigQuery.GET_STATUS_LIST_BY_COMPANY_ID,
      api: FetchStatusListByCompanyId,
      setState: setStatusMasterList,
    },
  ])

  const Id = sessionStorage.getItem('userId')
  const StateCallQuery = [
    {
      queryKey: EquipmentConfigQuery.GET_EQUIPMENT_BY_SITE_ID,
      api: FetchAllEquipmentsBySiteId,
      setState: setEquipmentsideid,
      id: siteIddata ?? '',
    },
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: setSitedata,
      id: Id,
    },
    {
      queryKey: EquipmentConfigQuery.GET_DATALOGGER_LIST_BY_SITE_ID,
      api: FetchDataLoggerListBySiteId,
      setState: setDataLoggerList,
      id: siteIddata ?? '',
    },
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
      api: FetchAllEquipmentdetailss,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
          dailyGenBasedOn:
            item.dailyGenBasedOn === 1 ? 'Today Energy' : 'Total Energy',
          energyCounter: item.energyCounter === '1' ? 'Yes' : 'No',
          prodFlag: String(item.prodFlag),
        }))
        setTableValue(modified)
      },
      id: siteIddata ?? '',
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  function onUpdate(data: EquipmentconfigUpdateDTO): void {
    const daily = String(data.dailyGenBasedOn) === 'Today Energy' ? 1 : 2
    const Energy = data.energyCounter === 'Yes' ? '1' : '0'
    const status = String(data.status) === 'Active' ? 1 : 0
    const statusmaster = statusMasterList.find(
      (v) => v.statusMasterName === data.statusMasterName,
    )
    const datalogger = dataLoggerList.find(
      (v) => v.dataLoggerName === data.dataLoggerName,
    )
    console.log(data.dataLoggerName, dataLoggerList)

    console.log(statusmaster)

    const payload: EquipmentconfigUpdateDTO = {
      siteId: data.siteId,
      equipmentId: data.equipmentId,
      dailyGenBasedOn: daily,
      dataLoggerId: datalogger?.dataLoggerId,
      energyCounter: Energy,
      ftpDefDevicesn: data.ftpDefDevicesn,
      modBusAddress: data.modBusAddress,
      deviceSn: String(data.device_Sn),
      controller: data.controller,
      prodFlag: 1,
      status: status,
      statusMasterId: statusmaster?.statusMasterId,
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
    }

    console.log(payload)

  putMutation.mutate(
  {
    EquipmentId: payload.equipmentId?.toString() || '',
    Equipmentconfig: payload,
  },
  {
    onSuccess: async () => {
      toast.success('EquipmentConfig updated successfully!')
      setIsOpen(false)

      // 🔁 Fetch updated table data
      try {
        const updatedData = await FetchAllEquipmentdetailss(siteIddata ?? '')
        const modified = updatedData.map((item: any) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
          dailyGenBasedOn:
            item.dailyGenBasedOn === 1 ? 'Today Energy' : 'Total Energy',
          energyCounter: item.energyCounter === '1' ? 'Yes' : 'No',
          prodFlag: String(item.prodFlag),
        }))
        setTableValue(modified)
      } catch (err) {
        console.error('Failed to refresh data:', err)
      }
    },
    onError: (error: any) => {
      toast.error(
        `Failed to update Equipment Details: ${error.message || error}`,
      )
    },
  },
)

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

  const options = {
    siteName: Sitedata.map((site) => site.siteName),
    displayName: equipmentsideid.map((equip) => equip.displayName || ''),
    dailyGenBasedOn: ['Today Energy', 'Total Energy'],
    prodFlag: ['1', '2'],
    energyCounter: ['Yes', 'No'],
    status: ['Active', 'Inactive'],
    statusMasterName: statusMasterList.map((status) => status.statusMasterName),
    dataLoggerName: dataLoggerList.map((data) => data.dataLoggerName),
  }

  const fields = [
    {
      name: 'siteName',
      label: 'Site Name',
      type: 'select',
      options: options.siteName,
      placeholder: 'Site Name',
      required: false,
       disabled: edit, 
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'displayName',
      label: 'Equipment Name',
      type: 'select',
      
      options: options.displayName,
      placeholder: 'Equipment Name',
      required: false,
       disabled: edit, 
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'dailyGenBasedOn',
      label: 'Daily Generation',
      type: 'select',
      options: options.dailyGenBasedOn,
      placeholder: 'Today Energy',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'serialNo',
      label: 'Serial No',
      type: 'text',
      placeholder: 'Serial No',
             disabled: edit, 
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'modBusAddress',
      label: 'Modbus Address',
      type: 'text',
      placeholder: '1',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    // {
    //   name: 'prodFlag',
    //   label: 'Production Flag',
    //   type: 'select',
    //   required: true,
    //   styles: {
    //     wrapper: 'flex flex-col gap-1',
    //     label: 'text-sm font-medium text-gray-500',
    //     input:
    //       'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
    //   },
    //   options: options.prodFlag,
    //   placeholder: '1',
    // },
    { name: 'device_Sn', label: 'Device Sn', required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      }, type: 'text', placeholder: '1' },
    {
      name: 'energyCounter',
      label: 'Energy Counter',
      type: 'select',
      options: options.energyCounter,
      placeholder: 'no',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'controller',
      label: 'Controller',
      type: 'text',
      placeholder: 'Controller',
       required:formFields?.multipleController===true? true:false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'dataLoggerName',
      label: 'Data Logger',
      type: 'select',
      placeholder: 'Data Logger',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'statusMasterName',
      label: 'Status Master',
      type: 'select',
      placeholder: 'Status Master',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: options.status,
      placeholder: 'Active',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ]

  const handlechangeSite = (value: string) => {
    setSelectedRole(value)
    const found = Sitedata.find((site) => site.siteName === value)
    if (found) {
      setSiteId(found.siteId)
      setSiteIddata(found.siteId)
      // Save selected site to localStorage
      saveSelectedSite(value, found.siteId)
    }
  }
  const allFunctions = {
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
 function handleOptionClick(option: string, row: any) {
  if (option === 'Edit') {
    setSiteIddata(row.siteId)

    // Ensure we have equipment list loaded before setting form
    if (!equipmentsideid || equipmentsideid.length === 0) {
      console.warn('equipmentsideid not loaded yet')
    }

    setFormFields(() => {
      const filteredValues: any = {}

      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })
     
        const matchedEquip = equipmentsideid.find(
          (e) => String(e.equipmentId) === String(row.equipmentId),
        )
       
        console.log('Matched Equipment:', matchedEquip) 

      // ✅ 2️⃣ Match Data Logger by ID
      if (row.dataLoggerId && dataLoggerList.length > 0) {
        const matchedLogger = dataLoggerList.find(
          (d) => String(d.dataLoggerId) === String(row.dataLoggerId),
        )
        if (matchedLogger) {
          filteredValues.dataLoggerName = matchedLogger.dataLoggerName || ''
        }
      }

      // ✅ 3️⃣ Match Status Master by ID
      if (row.statusMasterId && statusMasterList.length > 0) {
        const matchedStatus = statusMasterList.find(
          (s) => String(s.statusMasterId) === String(row.statusMasterId),
        )
        if (matchedStatus) {
          filteredValues.statusMasterName =
            matchedStatus.statusMasterName || ''
        }
      }

      return filteredValues
    })

    setEdit(true)
    setIsOpen(true)
  }
}

  const tabs: Array<Tab> = [
    { label: 'Total Equipment', value: 'total' },
    { label: 'Active Equipment', value: 'active' },
    { label: 'Inactive Equipment', value: 'inactive' },
  ]
  return (
    <div className="m-2.5">
      {isLoading ? (
        <Loader />
      ) : isError ? (
        toast.error('Failed to load data!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Equipment Configuration"
          functions={allFunctions}
          tabsData={tabs}
          labeldata="Site:"
          customSelectOptions={{
            options: Sitedata.map((x) => x.siteName),
            selectedValue:selectedRole,
            onChange: handlechangeSite,
          }}
          access={{ hasCreateAccess: false, hasUpdateAccess: hasUpdateAccess }}
          hide={{
            add: !false,
            filter: false,
            hidden: false,
            download: false,
            Delete: true,
              downloadTemplate: true,
            uploadDownload: true,
          }}
        />
      )}

      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto">
              <CustomForm
                initialValues={formFields}
                submitFunction={onUpdate}
                onClose={() => setIsOpen(false)}
                fields={fields}
                options={options}
                styles={formStyles}
                label="Update Equipment Configuration Details"
                buttonLabel="Update"
              />
            </div>
          </Modal>
        </div>
      )}
    </div>
  )
}
