import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row,Tab } from '@/types/table'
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
  dropdownServices,
  dropdownQuery,
} from '@/integrations/Services/dropdownService'
import {
  FetchAllEquipmentdetailss,
  AddNewEquipmentdetails,
  UpdateEquipmentdetailsById,
  FetchAllEquipmentType,
} from '@/integrations/Services/equipmentdetailsService'
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import { EquipmentdetailsQuery } from '@/integrations/Services/equipmentdetailsService'
import { commonQuery,commonServices } from '@/integrations/Services/commonService'
import { FetchSiteList } from '@/integrations/Services/commonService'

interface Equipment extends BaseProps {}
export default function EquipmentConfiguration(props: Equipment): JSX.Element {
  interface Site {
    siteId: number
    siteName: string
  }
  interface category {
    categoryId: number
    equipmentCategory?: string
  }
  interface EquipmentType {
    equipmentTypeId: number
    equipmentType?: string
  }
    interface status {
    value: number;
label?: string;
  }
  const headCells: Array<HeadCell> = [
    {
      id: 'displayName',
      label: 'Equipment Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'siteName',
      label: 'Site Name',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'equipmentCategory',
      label: 'Equipment Category',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'acCapacity',
      label: 'AC Capacity',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'dcCapacity',
      label: 'DC Capacity',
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
    displayName: '',
    equipmentCategory: '',
    equipmentType: '',
    acCapacity: '',
    installationDate: '',
    warrantyDate: '',
    serialNo: '',
    latitude: '',
    longitude: '',
    noOfComponents: '',
    isPrimaryEquipment: '',
    primaryMapEquip: '',
    dcCapacity: '',
    dcUnits: 'kwp',
    acUnits: 'kW',
    remarks: '',
    equipmentId: '',
    status: 'Active',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [equipmentcatrgory, setequipmentcatrgory] = useState<category[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [equipmentdata, setEquipmentType] = useState<Array<EquipmentType>>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [siteId, setSiteId] = useState<number>(0)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
     const [status, setStatus] = useState<Array<status>>([]);
    const [selectedRole, setSelectedRole] = useState(
    Array.isArray(Sitedata) && Sitedata.length > 0 ? Sitedata[0].siteName : '',
  )
  console.log(siteIddata)
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: setSitedata,
    },
  
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_TYPE_LIST,
      api: FetchAllEquipmentType,
      setState: setEquipmentType,
    },
     {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices. FetchStatusList,
      setState: setStatus
      
    },
  ])
  const StateCallQuery = [
    {
      queryKey: dropdownQuery.GET_CATEGORY_BASE_CATEGORY,
      api: dropdownServices.FetchEquipmentcategory,
      setState: setequipmentcatrgory,
      id: siteId,
    },
      {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
      api: FetchAllEquipmentdetailss,
      setState: (data: Array<Row>) => {
    const modified = data.map((item) => ({
      ...item,
      status: item.status === 1 ? "Active" : "Inactive",
    }));
    setTableValue(modified);
  },
      id: siteIddata ?? '',
    },
      

  ]
  useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdateEquipmentdetailsById,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )
  const postMutation = useMutationFn(
    AddNewEquipmentdetails,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )
const handlechangeSite = (value:any) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)

    setSiteIddata(Number(SiteId?.siteId))
  }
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
      name: 'displayName',
      label: 'Equipment Name',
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
      name: 'equipmentCategory',
      label: 'Equipment Category',
      type: 'select',
      placeholder: 'EquipmentCategory',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'equipmentType',
      label: 'Equipment Type',
      type: 'select',
      placeholder: 'EquipmentType',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'acCapacity',
      label: 'Ac Capacity',
      type: 'number',
      placeholder: 'AcCapacity',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'acUnits',
      label: 'Ac Units',
      type: 'select',
      placeholder: 'AcUnits',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'dcCapacity',
      label: 'Dc Capacity',
      type: 'number',
      placeholder: 'Dc Capacity',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'dcUnits',
      label: 'Dc Units',
      type: 'select',
      placeholder: 'DcUnits',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'installationDate',
      label: 'InstallationDate',
      type: 'date',
      placeholder: 'InstallationDate',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'warrantyDate',
      label: 'Warranty Date',
      type: 'date',
      placeholder: 'WarrantyDate',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },

    {
      name: 'serialNo',
      label: 'Serial Number',
      type: 'text',
      placeholder: 'SerialNo',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'latitude',
      label: 'Latitude',
      type: 'text',
      placeholder: 'Latitude',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'longitude',
      label: 'Longitude',
      type: 'text',
      placeholder: 'Longitude',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'isPrimaryEquipment',
      label: 'Primary Equipment',
      type: 'select',
      placeholder: 'Primary Equipment',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
 
    {
      name: 'noOfComponents',
      label: 'No Of Components',
      type: 'number',
      placeholder: 'NoOfComponents',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'remarks',
      label: 'Remark',
      type: 'text',
      placeholder: 'Remarks',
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
  ]
  console.log(status);
  
  const options = {
        status: status.map((state) => state.label ),
    isPrimaryEquipment: ['Yes', 'No'],
    acUnits: ['kw'],
    dcUnits: ['kwp'],
    equipmentType: equipmentdata.map((type) => type.equipmentType || ''),
    siteName: Sitedata.map((site) => site.siteName),
    equipmentCategory: equipmentcatrgory.map(
      (state) => state.equipmentCategory || '',
    ),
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

  const tabs:Array<Tab>=[
     
    { label: 'Total Equipment', value: 'total' },
    { label: 'Active Equipment', value: 'active' },
    { label: 'Inactive Equipment', value: 'inactive' },
 
  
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
            pageName="Equipment Details"
            functions={allFunctions}
            tablabel="Equipment"
            access={{
              hasCreateAccess: true,
              hasUpdateAccess: true,
            }}
               tabsData={tabs}
               customSelectOptions={{
            options: Sitedata.map((site) => site.siteName), 
            selectedValue: selectedRole,
            onChange: (value) => handlechangeSite(value),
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
              fields={fields}
              options={options}
              styles={formStyles}
              label={
                edit
                  ? 'Update Equipment Details'
                  : 'Create New Equipment Details'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}