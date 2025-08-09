import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row,Tab } from '@/types/table'
import type { CategoryDTO, CategoryUpdateDTOType } from '@/modal/categoryDTO'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import { dropdownServices, dropdownQuery } from '@/integrations/Services/dropdownService'
// import {
//   FetchAllEquipmentdetailss,
//   AddNewEquipmentdetails,
//   UpdateEquipmentdetailsById,
//   FetchAllEquipmentType,
// } from '@/integrations/Services/equipmentdetailsService'
// import { EquipmentdetailsQuery } from '@/integrations/Services/equipmentdetailsService'
import {
  FetchAllCategories,
  categoryQuery,
  AddNewCategory,
  UpdateCategoryById,
  FetchAllSiteDetailsByUserId,
} from '@/integrations/Services/CategoryService'

interface Equipment extends BaseProps {}
export default function EquipmentCategory(props: Equipment): JSX.Element {
  interface Site {
    siteId: number
    siteName: string
  }
  interface category {
    categoryId: number
    equipmentCategory?: string
  }
  const UserId = sessionStorage.getItem('userId')
 const headCells: Array<HeadCell> = [
  {
    id: 'sectorName',
    label: 'Sector Name',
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
    id: 'categoryCode',
    label: 'Category Code',
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: 'categoryDescription',
    label: 'Category Description',
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: 'categoryGroup',
    label: 'CategoryGroup',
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
    id: 'createdDate',
    label: 'Created Date',
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: 'updatedOn',
    label: 'Updated On',
    defaultView: true,
    view: true,
    filterable: true,
  },
  {
    id: 'action',
    label: 'Action',
    defaultView: true,
    view: true,
    filterable: false, // usually actions are not filterable
  },
];

  const defaultValues = {
    categoryId: '',
    sectorName: '',
    equipmentCategory: '',
    categoryCode: '',
    categoryDescription: '',
    categoryGroup: '',
    status: 'Active',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  console.log(siteIddata)
  const [selectedRole, setSelectedRole] = useState(
    Array.isArray(Sitedata) && Sitedata.length > 0 ? Sitedata[0].siteName : '',
  )
  console.log(selectedRole)

  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])
  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: categoryQuery.GET_ALL_CATEGORY,
      api: FetchAllCategories,
      setState: (data: Array<Row>) => {
        const modified = data.map((item: any) => ({
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
    },
  ])

  useQueriesFnWithId([
    {
      queryKey: 'getAllSiteDetailsByUserId',
      api: FetchAllSiteDetailsByUserId,
      setState: setSitedata,
      id: UserId ?? '',
    },
  ])

//   const StateCallQuery = [
//     {
//       queryKey: dropdownQuery.GET_CATEGORY_BASE_CATEGORY,
//       api: dropdownServices.FetchEquipmentcategory,
//       setState: setequipmentcatrgory,
//       id: siteId,
//     },
//   ]
//   useQueriesFnWithId(StateCallQuery)

//   const putMutation = useMutationFn(
//     UpdateEquipmentdetailsById,
//     EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
//   )
//   const postMutation = useMutationFn(
//     AddNewEquipmentdetails,
//     EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
//   )
  const putMutation = useMutationFn(
    UpdateCategoryById,
    categoryQuery.GET_ALL_CATEGORY,
  )
  const postMutation = useMutationFn(
    AddNewCategory,
    categoryQuery.GET_ALL_CATEGORY,
  )

  function onSubmit(data: CategoryDTO): void {
    const { status, ...rest } = data as any
    const payload: CategoryDTO = {
      ...(rest as any),
      status: status === 'Active' ? 1 : 0,
      createdBy: Number(UserId) || 0,
    }

    postMutation.mutate(
      { Category: payload },
      {
        onSuccess: () => {
          toast.success('Category added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to add category: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: CategoryUpdateDTOType & { categoryId?: number | string }): void {
    const { status, categoryId, ...rest } = data as any
    const payload: CategoryUpdateDTOType = {
      ...(rest as any),
      status: status === 'Active' ? 1 : 0,
      lastUpdatedBy: Number(UserId) || 0,
    }

    putMutation.mutate(
      {
        CategoryId: categoryId ?? '',
        Category: payload,
      },
      {
        onSuccess: () => {
          toast.success('Category updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(`Failed to update category: ${error.message || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }
  const fields: Array<Field> = [
    {
      name: 'sectorName',
      label: 'Sector Name',
      type: 'text',
      placeholder: 'Sector Name',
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
      type: 'text',
      placeholder: 'Equipment Category',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'categoryCode',
      label: 'Category Code',
      type: 'text',
      placeholder: 'Category Code',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'categoryDescription',
      label: 'Category Description',
      type: 'text',
      placeholder: 'Category Description',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'categoryGroup',
      label: 'Category Group',
      type: 'text',
      placeholder: 'Category Group',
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
      placeholder: 'Status',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]
  const options = {
    status: ['Active', 'Inactive'],
  }
  // console.log(options.siteName)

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
      setSiteId(row.siteId)
      setFormFields((prev) => {
        const filteredValues: any = {}
        Object.keys(defaultValues).forEach((key) => {
          filteredValues[key] = row[key] ?? defaultValues[key] // fallback to default
        })
        return filteredValues
      })
      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }
  const handlechangeSite = (value) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)

    setSiteIddata(SiteId?.siteId)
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
        toast.error('Failed to load products!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Equipment Category"
          functions={allFunctions}
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          labeldata="site:"
          isdropdown={true}
          tablabel="Equipment"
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
          label={edit ? 'Update Equipment Category' : 'Create New Equipment Category'}
              buttonLabel={edit ? 'Update' : 'Submit'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
