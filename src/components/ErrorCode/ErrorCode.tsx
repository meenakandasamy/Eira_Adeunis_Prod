import { useState,useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import Modal from '@mui/material/Modal';
import { CustomForm } from '@/components/form/customForm';
import { CustomTable } from '@/components/table/customTable'
import Loader from '@/utils/common/components/loader'
import type { HeadCell, Row } from '@/types/table'
import type { BaseProps } from '@/types/common'
import { createFileRoute } from '@tanstack/react-router'
import {
  useQueriesFnWithId,
  useQueriesFn,
    useMutationFn,
} from '@/utils/common/queryUtils'
import type { ErrorcodeDTO,ErrorcodeUpdateDTO } from '@/modal/errorcodeDTO';

import {
  FetchAllEquipmentTypeList,
  FetchErrorCodesByEquipmentType,
  ErrorCodeQuery,
   AddErrorCode,
  errorCodeServices,

} from '@/integrations/Services/errorcodeService'

interface Props extends BaseProps {}


export default function ErrorCode(): JSX.Element {

  const router = useRouter()
    interface Equipment {
    equipmentTypeId: number
    equipmentType: string
  }
      interface status {
    value: number
    label: string
  }
     interface category {
    categoryId: number
    equipmentCategory: string
  }
   interface Customer {
    customerId: number
    customerName: string
  }
 const defaultValues = {
  id: undefined,
  errorCode: '',
  customerName: '',
  equipmentCategory: '',
  equipmentType: '',
  Description: '',
  ErrorMessage: '',
  ErrorType: '',
  Priority: '',
  ApprovedBy: '',
  status: '',
};
  const [formFields, setFormFields] = useState<any>(defaultValues);
    const [isOpen, setIsOpen] = useState(false)
 const [tableValue, setTableValue] = useState<Array<Row>>([])
   const [equipmentType, setEquipmentType] = useState<Array<Equipment>>([])
   const [edit, setEdit] = useState<boolean>(false)
  const [equipmenttypeId, setEqiuipmenttypeId] = useState<number | null>(null)
    const [errorCodes, setErrorCodes] = useState<Customer[]>([]);
    const [categoryList, setCategoryList] = useState<category[]>([]);
    const [statusList, setStatusList] = useState<status[]>([]);
    const [equipmentTypeList, setEquipmentTypeList] = useState<Equipment[]>([]);
   useEffect(() => {
      if (equipmentType.length > 0) {
        setEqiuipmenttypeId(equipmentType[0].equipmentTypeId)
      }
    }, [equipmentType])

  //     const putMutation = useMutationFn(
  //   UpdateEquipmentdetailsById,
  //   ErrorCodeQuery.GET_ERROR_CODES_BY_EQUIP_TYPE,
  // )
  const postMutation = useMutationFn(
    AddErrorCode,
    ErrorCodeQuery.GET_ERROR_CODES_BY_EQUIP_TYPE,
  )
   const { isLoading, isError } = useQueriesFn([
    {
      queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES,
      api: FetchAllEquipmentTypeList,
      setState: setEquipmentType,
    },
    { queryKey: ErrorCodeQuery.GET_ALL_ERROR_CODES, api: errorCodeServices.FetchAllErrorCodes, setState: setErrorCodes },
    { queryKey: ErrorCodeQuery.GET_ALL_CATEGORIES, api: errorCodeServices.FetchCategoryListByCustomerId, setState: setCategoryList },
    { queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES, api: errorCodeServices.FetchAllEquipmentTypeList, setState: setEquipmentTypeList },
    { queryKey: ErrorCodeQuery.GET_ALL_ERROR_STATUS_LIST, api: errorCodeServices.FetchAllErrorStatusList, setState: setStatusList },
  ])

    const StateCallQuery = [
    
        {
        queryKey: ErrorCodeQuery.GET_ERROR_CODES_BY_EQUIP_TYPE,
        api: FetchErrorCodesByEquipmentType,
        setState: (data: Array<Row>) => {
      const modified = data.map((item) => ({
        ...item,
        status: item.status === 1 ? "Active" : "Inactive",
      }));
      setTableValue(modified);
    },
        id: equipmenttypeId ?? '',
      },
        
  
    ]
    useQueriesFnWithId(StateCallQuery)


  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      // Add logic if needed
    }
  }


  const handleEquipmentTypeChange = (value:any) => {
    const equipment=equipmentType?.filter((data)=>data.equipmentType===value)
 console.log(equipment);
    setEqiuipmenttypeId(Number(equipment[0]?.equipmentTypeId))
  }
    function onSubmit(data: ErrorcodeDTO): void {
      const equipmentTypeId=equipmentTypeList?.filter((v)=>v.equipmentType===data.equipmentType)
         const equipmentCategoryId=categoryList?.filter((v)=>v.equipmentCategory===data.equipmentCategory)
              const customerId=errorCodes?.filter((v)=>v.customerName ===data.customerName)
 const status=statusList?.filter((v)=>v.label === String(data.status))
   console.log(equipmentCategoryId);
       const { equipmentType, equipmentCategory, customerName, ...filteredData } = data
      const payload: ErrorcodeDTO = {
        ...filteredData,
      categoryId:Number(equipmentCategoryId[0]?.categoryId),
           customerId:Number(customerId[0]?.customerId),
           status:Number(status),
           equipmentTypeId:Number(equipmentTypeId[0]?.equipmentTypeId)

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
        function onUpdate(data: EquipmentdetailsDTO): void {
      
   
      const payload: EquipmentdetailsDTO = {
      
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

  const headCells: Array<HeadCell> = [
    {
      id: 'errorCode',
      label: 'Error Code',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'customerName',
      label: 'Customer Name',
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
      id: 'equipmentType',
      label: 'Equipment Type',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'Description',
      label: 'Description',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ErrorMessage',
      label: 'Error Message',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ErrorType',
      label: 'Error Type',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'Priority',
      label: 'Priority',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'ApprovedBy',
      label: 'Approved By',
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

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: handleOptionClick,
  }
    const fields = [
   
       {
      name: 'errorCode',
      label: 'Error Code',
      type: 'number',
      placeholder: 'Error Code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
      {
      name: 'customerName',
      label: 'Customer Name',
      type: 'select',
      placeholder: 'Customer Name',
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
      placeholder: 'Equipment Category',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'equipmentType',
      label: 'Equipment Type',
      type: 'select',
      placeholder: 'Equipment Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'Description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'ErrorMessage',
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
      name: 'ErrorType',
      label: 'Error Type',
      type: 'text',
      placeholder: 'Error Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'Priority',
      label: 'Priority',
      type: 'select',
      placeholder: 'Error Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
     {
      name: 'ApprovedBy',
      label: 'Approved By',
      type: 'text',
      placeholder: 'Error Type',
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
      placeholder: 'Error Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
   
  ];
    const options = {
    Priority: ['High', 'Medium', 'Low'],
    customerName: errorCodes.map((c) => c.customerName),
    equipmentCategory: categoryList.map((c) => c.equipmentCategory),
    equipmentType: equipmentTypeList.map((e) => e.equipmentType),
    status: statusList.map((s) => s.label),
  };
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
  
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
  return (
    <div className="m-4">
     {isLoading ? (
        <Loader />
      ) : isError ? (
         toast.error('Failed to load Erroe!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Error Code"
          functions={allFunctions}
          access={{
            hasCreateAccess:true,
            hasUpdateAccess:true,
          }}
          labeldata="Equipment Type:"
          customSelectOptions={{
            options: equipmentType.map(
              (equipmentType) => equipmentType.equipmentType,
            ), 
            onChange: (value:any) => handleEquipmentTypeChange(value),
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
          <Modal open={isOpen} onClose={() => setIsOpen(false)}>
            <div className="max-h-[90vh] overflow-auto">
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
                  ? 'Update Error Code'
                  : 'Create New Error Code'
              }
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
            </div>
          </Modal>
        </div>
      )}
    </div>
  )
}
