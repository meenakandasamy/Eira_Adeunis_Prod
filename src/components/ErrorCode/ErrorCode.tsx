import { useState, useEffect } from 'react'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import Modal from '@mui/material/Modal'
import { CustomForm } from '@/components/form/customForm'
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
import type { ErrorcodeDTO, ErrorcodeUpdateDTO } from '@/modal/errorcodeDTO'
const User = sessionStorage.getItem('userId')
import {
  FetchAllEquipmentTypeList,
  FetchErrorCodesByEquipmentType,
  ErrorCodeQuery,
  AddErrorCode,
  errorCodeServices,
  UpdateErrorById,
} from '@/integrations/Services/errorcodeService'
import type { JSX } from 'react/jsx-runtime'
import { se } from 'date-fns/locale'

interface Errorcode extends BaseProps {}

  export const Errorcode = (props: Errorcode): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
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
    companyId: number
  }
  const defaultValues = {
    errorCode: '',
    equipmentCategory: '',
    equipmentType: '',
    description: '',
    errorMessage: '',
    messageType: '',
    priority: '',
    approvedBy: '',
    status: 'Active',
    errorId: '',
  }
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [datalogger, setDataloggerFields] = useState<any>([])
  const [isOpen, setIsOpen] = useState(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [equipmentTypeIdd, setEquipmentType] = useState<Array<Equipment>>([])
  const [edit, setEdit] = useState<boolean>(false)
  const [equipmenttypeId, setEqiuipmenttypeId] = useState<number | null>(null)
    const [equipmenttypename, setEqiuipmenttypename] = useState<string | null>(null)
  const [errorCodes, setErrorCodes] = useState<Customer[]>([])
  const [categoryList, setCategoryList] = useState<category[]>([])
  const [statusList, setStatusList] = useState<status[]>([])
  const [Tableloading, setTableloading] = useState<boolean>(true)
  const [equipmentTypeList, setEquipmentTypeList] = useState<Equipment[]>([])
const EquipmentIdds = equipmentTypeIdd
  .map(item => ({
    ...item,
    equipmentType: item.equipmentType.trim(), // remove leading/trailing spaces
  }))
  .sort((a, b) => {
    const aType = a.equipmentType;
    const bType = b.equipmentType;

    const aIsNumber = /^\d/.test(aType);
    const bIsNumber = /^\d/.test(bType);

    // If one starts with a number and the other doesn't, numbers come first
    if (aIsNumber && !bIsNumber) return -1;
    if (!aIsNumber && bIsNumber) return 1;

    // If both are numbers, compare numerically
    if (aIsNumber && bIsNumber) {
      return parseFloat(aType) - parseFloat(bType);
    }

    // Otherwise, compare alphabetically (case-insensitive)
    return aType.localeCompare(bType, undefined, { sensitivity: 'base' });
  });
  useEffect(() => {
    if (equipmentTypeIdd.length > 0) {
      console.log(EquipmentIdds);
      
      setEqiuipmenttypeId(EquipmentIdds[0].equipmentTypeId)
    }
  }, [equipmentTypeIdd])
  
  const putMutation = useMutationFn(
    UpdateErrorById,
    ErrorCodeQuery.GET_ERROR_CODES_BY_EQUIP_TYPE,
  )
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
   
  
    {
      queryKey: ErrorCodeQuery.GET_ALL_EQUIPMENT_TYPES,
      api: errorCodeServices.FetchAllEquipmentTypeList,
      setState: setEquipmentTypeList,
    },
    {
      queryKey: ErrorCodeQuery.GET_ALL_ERROR_STATUS_LIST,
      api: errorCodeServices.FetchAllErrorStatusList,
      setState: setStatusList,
    },
  ])

  const StateCallQuery = [
    {
      queryKey: ErrorCodeQuery.GET_ERROR_CODES_BY_EQUIP_TYPE,
      api: FetchErrorCodesByEquipmentType,
      setState: (data: Array<Row>) => {
        setTableloading(true)
        const modified = data.map((item) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
          priority:
            item.priority === 1
              ? 'Low'
              : item.priority === 2
                ? 'Medium'
                : 'High',
        }))
        setTableValue(modified)
        setTableloading(false)
      },
      id: equipmenttypeId ?? '',
    },
     {
      queryKey: ErrorCodeQuery.GET_ALL_ERROR_CODES,
      api: errorCodeServices.FetchAllErrorCodes,
      setState: setErrorCodes,
       id:session.companyId,
    },
      {
      queryKey: ErrorCodeQuery.GET_ALL_CATEGORIES,
      api: errorCodeServices.FetchCategoryListByCustomerId,
      setState: setCategoryList,
       id:session.customerId,
    },
  ]
  useQueriesFnWithId(StateCallQuery)

  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setIsOpen(true)
  }

  const handleOptionClick = (option: string, row: any) => {
    console.log(row);
    
    if (option === 'Edit') {
      setEdit(true)
      setIsOpen(true)
      setFormFields((prev) => {
        const filteredValues: any = {}
        Object.keys(defaultValues).forEach((key) => {
          filteredValues[key] = row[key] ?? defaultValues[key] // fallback to default
        })
        const priorityLabel =
          filteredValues.priority === 1
            ? 'Low'
            : filteredValues.priority === 2
              ? 'Medium'
              : 'High' 
        const datas = {
          priority: priorityLabel,
          customerName: Array(row.customerName),
          ...filteredValues,
        }

        console.log('Formatted Data:', datas)

        return datas 
      })
    }
  }

  const handleEquipmentTypeChange = (value: any) => {
    const equipment = equipmentTypeIdd?.filter(
      (data) => data.equipmentType === value,
    )
    console.log(equipment)
  setEqiuipmenttypename(equipment[0]?.equipmentType)
    setEqiuipmenttypeId(Number(equipment[0]?.equipmentTypeId))
  }
  function onSubmit(data: ErrorcodeDTO): void {
    console.log(data)

    const equipmentTypeId = equipmentTypeIdd?.filter(
      (v) => v.equipmentType === data.equipmentType,
    )
    const equipmentCategoryId = categoryList?.filter(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    
    const customerIdList = errorCodes?.filter(
      (v) => v.customerName === data.customerName,
    )
      const matchedcustomerId = errorCodes
      .filter((site) => formFields.customerName.includes(site.customerName))
      .map((site) => site.customerId)
    const status = statusList?.filter((v) => v.label === String(data.status))
    const prioritys =
      String(data.priority) === 'High'
        ? 3
        : String(data.priority) === 'Medium'
          ? 2
          : 1

    const {
      equipmentType,
      equipmentCategory,
      customerName,
      errorId,
      priority,
      ...filteredData
    } = data

    const payload: ErrorcodeDTO = {
      ...filteredData,
      categoryId: Number(equipmentCategoryId[0]?.categoryId),
      customerIds:matchedcustomerId,
      companyId: Number(customerIdList[0]?.companyId),
      status: Number(status[0]?.value),
      priority: Number(prioritys),
      approvedBy: String(session.userName),
      createdBy: String(User),
      equipmentTypeId: Number(equipmentTypeId[0]?.equipmentTypeId),
    }

    console.log('Data before validation:', payload)

    postMutation.mutate(
      { error: payload },
      {
        onSuccess: () => {
          toast.success('Error added successfully!')
          setIsOpen(false)
            setEqiuipmenttypename(equipmentTypeId[0]?.equipmentType)
          setEqiuipmenttypeId(payload.equipmentTypeId)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add error: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }
  function onUpdate(data: ErrorcodeUpdateDTO): void {
    const equipmentTypeId = equipmentTypeIdd?.filter(
      (v) => v.equipmentType === data.equipmentType,
    )
    const equipmentCategoryId = categoryList?.filter(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const matchedcustomerId = errorCodes
      .filter((site) => formFields.customerName.includes(site.customerName))
      .map((site) => site.customerId)
    const status = statusList?.filter((v) => v.label === String(data.status))
    const prioritys =
      String(data.priority) === 'High'
        ? 3
        : String(data.priority) === 'Medium'
          ? 2
          : 1


    const {
      equipmentType,
      equipmentCategory,
      customerName,
      errorId,
      priority,
      ...filteredData
    } = data

    const payload: ErrorcodeUpdateDTO = {
      ...filteredData,
      categoryId: Number(equipmentCategoryId[0]?.categoryId),
      customerId: Number(matchedcustomerId),
      companyId:session.companyId,
      status: Number(status[0]?.value),
      priority: Number(prioritys),
      lastUpdatedBy: String(User),
      errorCode: String(data?.errorCode),
approvedBy: String(session.userName),
      equipmentTypeId: Number(equipmentTypeId[0]?.equipmentTypeId),
    }

    console.log('Data before validation:', payload)

    putMutation.mutate(
      {
        ErrorId: data.errorId,
        Errordata: payload,
      },
      {
        onSuccess: () => {
          toast.success('Error Updated  successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add error: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  const headCells: Array<HeadCell> = [
    {
      id: 'errorCode',
      label: 'Error Codes',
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
      label: 'Equipment Model',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'description',
      label: 'Description',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'messageType',
      label: 'Error Message',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'errorMessage',
      label: 'Error Type',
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
    // {
    //   id: 'approvedBy',
    //   label: 'Approved By',
    //   defaultView: true,
    //   view: true,
    //   filterable: true,
    // },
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
      label: 'Error Codes',
      type: 'number',
      placeholder: 'Error Code',
  required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
 
        {
          name: 'customerName',
          label: 'Customer Name',
          type: 'multiSelect',
          placeholder: 'Choose Customer',
        required: true,
          onChange: (_: any, value: string[]) => {
    console.log("Selected siteName values:", value);
    setFormFields({ ...formFields, customerName: value });
  },
  disabled:edit,
  value: formFields.customerName || [],
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
        },
   
    {
      name: 'equipmentCategory',
      label: 'Equipment Category',
      type: 'select',
      placeholder: 'Equipment Category',
    required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'equipmentType',
      label: 'Equipment Model',
      type: 'select',
      placeholder: 'Equipment Model',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'description',
      label: 'Description',
      type: 'text',
      placeholder: 'Description',
    required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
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
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'messageType',
      label: 'Error Type',
      type: 'text',
      placeholder: 'Error Type',
     required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'priority',
      label: 'Priority',
      type: 'select',
      placeholder: 'High',
     required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    // {
    //   name: 'approvedBy',
    //   label: 'Approved By',
    //   type: 'text',
    //   placeholder: 'Approved By',
    // required: true,
    //   styles: {
    //     wrapper: 'flex flex-col gap-1',
    //     label: 'text-sm font-medium text-gray-500',
    //     input:
    //       'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
    //   },
    // },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      placeholder: 'Error Type',
     required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 font-small py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
  ]

  
  const options = {
    
    priority: ['High', 'Medium', 'Low'],
  customerName: errorCodes
  .map((c) => c.customerName || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),

equipmentCategory: categoryList
  .map((c) => c.equipmentCategory || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),

equipmentType: EquipmentIdds
  .map((e) => e.equipmentType || '')
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b)),

    status: statusList.map((s) => s.label),
  }

  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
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

  const tabs: Array<Tab> = [
    { label: 'Total Errors', value: 'total' },
    { label: 'Active Errors', value: 'active' },
    { label: 'Inactive Errors', value: 'inactive' },
  ]
 return (
  <div className="m-4">
    {isLoading || Tableloading ? (
      // Show loader when loading or table is empty
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load Error Codes!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Error Codes"
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        tabsData={tabs}
        isdropdown={true}
        labeldata="Equipment:"
        customSelectOptions={{
          options: options.equipmentType,
          selectedValue: equipmenttypename || EquipmentIdds[0]?.equipmentType,
          onChange: (value: any) => handleEquipmentTypeChange(value),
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
              label={edit ? 'Update Error Code Details' : 'Create New Error Code'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </div>
        </Modal>
      </div>
    )}
  </div>
);

}
