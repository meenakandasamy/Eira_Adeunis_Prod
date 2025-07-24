import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row } from '@/types/table'
import type {
  EquipmentdetailsUpdateDTO,
  EquipmentdetailsDTO,
} from '@/modal/equipmentdetailsDTO'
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
customerServices
} from '@/integrations/Services/customizeAlert'
import { commonQuery,commonServices } from '@/integrations/Services/commonService'


interface Equipment extends BaseProps {}
export default function Customizealert(): JSX.Element {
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
    dataLoggerId?:number
  }
   interface Parameter {
     stdUom?: string
    stdParameterName?: string
    stdId?:number
  }
  
    interface status {
    value: number;
label?: string;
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
      id: 'display',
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
   
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [equipmentdata, setEquipment] = useState<Array<Equipment>>([])
  const [parameter, setParameter] = useState<Array<Parameter>>([])
  const [siteId, setSiteId] = useState<number>(0)
 
  
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
     const [status, setStatus] = useState<Array<status>>([]);
  
  console.log(siteIddata)
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey:CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
      api: customerServices.FetchAllCustomizeAlerts,
      setState: setTableValue,
    },
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: commonServices. FetchSiteList,
      setState: setSitedata
      
    },
   
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
  
  ])
  const StateCallQuery = [
   
       {
      queryKey:commonQuery. GET_EQUIPMENT_BY_SITE_ID,
      api: commonServices.FetchAllEquipmentsBySiteId,
      setState: setEquipment,
        id: siteId,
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
 const postdataloggerMutation = useMutationFn<any, Error, { datalogger: number[] }>(
  getParams,
  CustomizeAlertQuery.GET_ALL_CUSTOMIZE_ALERT,
  {
    onSuccess: (data:any) => {
      console.log('API Response:', data)
      setParameter(data)
    },
    onError: (error:any) => {
      console.error('API Error:', error.message || error)
    },
  }
)

  

  function onSubmit(data: EquipmentdetailsDTO): void {
    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryId = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
      const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
    const equipmentTypee = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const PrimaryEquipment = String(data?.isPrimaryEquipment )=== 'yes' ? '1' : '2'
    const { equipmentType, equipmentCategory, siteName,equipmentId, ...filteredData } = data
    const payload: EquipmentdetailsDTO = {
      ...filteredData,
      equipmentTypeId: Number(equipmentTypee?.equipmentTypeId),
      equipmentCategoryId: Number(categoryId?.categoryId) ,
      siteId: Number(siteId?.siteId ),
      createdBy:  Number(sessionStorage.getItem('userId')),
      equipmentadditionalfield: [],
      warrantyDate: new Date(data.warrantyDate).toISOString().split('T')[0],
      installationDate: new Date(data.installationDate)
        .toISOString()
        .split('T')[0],
      acCapacity: Number(data?.acCapacity),
      dcCapacity: Number(data?.dcCapacity),
      status: Number(statusdata?.value),
      isPrimaryEquipment: Number(PrimaryEquipment),
      noOfComponents: Number(data.noOfComponents),
      primaryMapEquip: Number(data.primaryMapEquip),
    }

    console.log('Data before validation:', payload)

    postMutation.mutate(
      { equipmentDetails: payload },
      {
        onSuccess: () => {
          toast.success('Equipment Detail added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add euipment Details: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: EquipmentdetailsUpdateDTO): void {
    const siteId = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryId = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypee = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const PrimaryEquipment = String(data?.isPrimaryEquipment) === 'yes' ? '1' : '2'
  const statusdata = status.find(
      (v) => v.label === String(data.status),
    )
 
    const { equipmentType, equipmentCategory, siteName, ...filteredData } = data
    const payload: EquipmentdetailsUpdateDTO = {
      ...filteredData,
      equipmentTypeId: equipmentTypee?.equipmentTypeId ,
      equipmentCategoryId: categoryId?.categoryId,
      siteId: siteId?.siteId,
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
      equipmentadditionalfield: [],
      deviceSn: '',
      warrantyDate: new Date(data.warrantyDate).toISOString().split('T')[0],
      installationDate: new Date(data.installationDate)
        .toISOString()
        .split('T')[0],
      acCapacity: Number(data?.acCapacity),
      dcCapacity: Number(data?.dcCapacity),
   status: Number(statusdata?.value),
      isPrimaryEquipment: Number(PrimaryEquipment),
      noOfComponents: Number(data.noOfComponents),
      primaryMapEquip: Number(data.primaryMapEquip),
    }
    putMutation.mutate(
      {
        EquipmentdetailsId: data.equipmentId?.toString() || '',
        Equipmentdetails: payload,
        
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
      placeholder: 'siteName',
      onChange: (name: string, value: any) => {
        const siteId = Sitedata.find((site) => site.siteName === value)?.siteId
        console.log(siteId)

        if (!siteId) return
        setSiteId(siteId)
   
        setFormFields((prev:any) => ({ ...prev, [name]: value }))
      },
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
      placeholder: 'Equipment Name',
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
      placeholder: 'address',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
      (site) => site.displayName === value
    )?.dataLoggerId;

    const data = {
      dataloggerId: [dataLoggerId],
    };

    postdataloggerMutation.mutate({ datalogger: data });

    setFormFields((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  },
  styles: {
    wrapper: 'flex flex-col gap-1',
    label: 'text-sm font-medium text-gray-500',
    input:
      'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
  },
}
,
     {
      name: 'errorMessage',
      label: 'Error Message',
      type: 'text',
      placeholder: 'Equipment Name',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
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
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'priority',
      label: 'Priority',
      type: 'select',
      placeholder: 'toTime',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    
     {
      name: 'parameter',
      label: 'Parameter',
      type: 'select',
      placeholder: 'Equipment Name',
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
      placeholder: 'logic',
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
      type: 'text',
      placeholder: 'Value',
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
       disable :{edit},
        onChange: (name: string, value: any) => {
       
   
        setFormFields((prev:any) => ({ ...prev, [name]: value }))
      },
      placeholder: 'condition',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]
   const extraFields = ['AND (&&)', 'OR (||)'].includes(formFields.condition)
    ? [1,].flatMap((i) => [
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
          placeholder: `Logic`,
          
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
          placeholder: `Value `,
           styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
        },
    
      ])
    : [];
  const allFields = [...fields, ...extraFields];
  
  const options = {
        status: status.map((state) => state.label ),
       displayName: equipmentdata.map((data)=>data.displayName),
    smsEnabled: ['Yes', 'No'],
     parameter:parameter.map((state) => state.stdParameterName ),
    parameter1:parameter.map((state) => state.stdParameterName ),
     priority: ['High', 'Medium','Low'],
     logic:["Equal","Greater","Less"],
    logic1:["Equal","Greater","Less"],
     condition:["AND (&&)","OR (||)","NONE"],

    siteName: Sitedata.map((site) => site.siteName),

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
    setShowDeleteConfirm(false)
  }

 function handleOptionClick(option: string, row: any) {
  if (option === 'Edit') {
    setSiteId(row.siteId);

    const filteredValues: any = {};
    Object.keys(defaultValues).forEach((key) => {
      filteredValues[key] = row[key] ?? defaultValues[key]; 
    });
console.log(row.status);

    const transformedRow = {
      ...filteredValues,
  
    };

    setFormFields(transformedRow);
    setIsOpen(true);
    setEdit(true);
  }
}


  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }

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
            pageName="Customize Alert"
            functions={allFunctions}
            tablabel="Alert"
            access={{
              hasCreateAccess: true,
              hasUpdateAccess: true,
            }}
           
            hide={{
              filter: false,
              hidden: false,
              download: false,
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
                edit
                  ? 'Update Customize Alert'
                  : 'Create New Customize Alert'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}