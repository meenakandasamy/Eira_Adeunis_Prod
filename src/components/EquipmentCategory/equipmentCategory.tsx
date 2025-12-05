import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { categoryDTO, categoryUpdateDTO } from '@/modal/categoryDTO'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import { useMutationFn, useQueriesFn } from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'
import {
  FetchAllCategories,
  categoryQuery,
  AddNewCategory,
  UpdateCategoryById,
  FetchAllSectorTypes,
} from '@/integrations/Services/CategoryService'

interface Equipmentcategory extends BaseProps {}
export default function EquipmentCategory(
  props: Equipmentcategory,
): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  interface Site {
    siteId: number
    siteName: string
  }

  const UserId = sessionStorage.getItem('userId')

  const headCells: Array<HeadCell> = [
      {
      id: 'equipmentCategory',
      label: 'Equipment Category',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'sectorName',
      label: 'Sector Name',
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
      filterable: false,
    },
  ]

  const defaultValues = {
    categoryId: '',
    sectorTypeId: '',
    equipmentCategory: '',
    categoryDescription: '',
    status: 'Active',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
    const [apicall, setisApicall] = useState<boolean>(false)
  const [Tableloading, setTableloading] = useState<boolean>(true)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [sectorTypes, setSectorTypes] = useState<
    Array<{ sectorTypeId: number; sectorName: string }>
  >([])
  const [rawCategories, setRawCategories] = useState<Array<Row>>([])

  const { isLoading, isError } = useQueriesFn([
    {
      queryKey: categoryQuery.GET_ALL_CATEGORY,
      api: FetchAllCategories,
      setState: (data: Array<Row>) => {
        setRawCategories(data)
      },
    },
    {
      queryKey: categoryQuery.GET_ALL_SECTOR_TYPE,
      api: FetchAllSectorTypes,
      setState: (data: Array<any>) => {
        setSectorTypes(data || [])
      },
    },
  ])

  // Update table data when both categories and sector types are loaded
  useEffect(() => {
    if (rawCategories.length > 0 && sectorTypes.length > 0) {
      setTableloading(true)
      const modified = rawCategories.map((item: any) => {
        // Find the sector name for display
        const sector = sectorTypes.find(
          (s) => s.sectorTypeId === item.sectorTypeId,
        )
        return {
          ...item,
          status: item.status === 1 ? 'Active' : 'Inactive',
          sectorName: sector?.sectorName || 'Unknown Sector',
        }
      })
      setTableValue(modified)
      setTableloading(false)
    }
  }, [rawCategories, sectorTypes])

  const putMutation = useMutationFn(
    UpdateCategoryById,
    categoryQuery.GET_ALL_CATEGORY,
  )
  const postMutation = useMutationFn(
    AddNewCategory,
    categoryQuery.GET_ALL_CATEGORY,
  )

  function onSubmit(data: categoryDTO): void {
    const { status, sectorTypeId, ...rest } = data as any

    // Find the sectorTypeId from the sector name
    const selectedSector = sectorTypes.find(
      (s) => s.sectorName === sectorTypeId,
    )

    const payload: categoryDTO = {
      ...(rest as any),
      status: status === 'Active' ? 1 : 0,
      createdBy: String(UserId) || '',
      sectorTypeId: selectedSector?.sectorTypeId || 0,
      categoryCode: '', // Set default empty value
      categoryGroup: '', // Set default empty value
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
         const data=error.response.status
          if(data===406){
             toast.error("Category name and sector type already exists")
          }else{
          toast.error(`Failed to add category: ${error.message || error}`)}
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(
    
    data: categoryUpdateDTO & { categoryId?: number | string },
  ): void {
        setisApicall(true)

    const { status, categoryId, sectorTypeId, ...rest } = data as any

    // Find the sectorTypeId from the sector name
    const selectedSector = sectorTypes.find(
      (s) => s.sectorName === sectorTypeId,
    )

    // Find the original category data to preserve existing values
    const originalCategory = rawCategories.find(
      (cat) => cat.categoryId === categoryId,
    )

    const payload: categoryUpdateDTO = {
      ...(rest as any),
      status: status === 'Active' ? 1 : 0,
      lastUpdatedBy: String(UserId) || '',
      sectorTypeId: selectedSector?.sectorTypeId || 0,
      categoryCode: originalCategory?.categoryCode || '',
      categoryGroup: originalCategory?.categoryGroup || '', 
    }

    putMutation.mutate(
      { CategoryId: categoryId ?? '', Category: payload },
      {
        onSuccess: () => {
          toast.success('Category updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
                      setisApicall(false)
        },
        onError: (error: any) => {
                      setisApicall(false)
          const data=error.response.status
          if(data===406){
             toast.error("Category name and sector type already exists")
          }else{
          toast.error(`Failed to add category: ${error.message || error}`)}
          setFormFields(defaultValues)
        },
      
      },
    )
  }

  const fields: Array<Field> = [
    {
      name: 'equipmentCategory',
      label: 'Equipment Category',
      type: 'text',
      placeholder: 'Equipment Category',
         required:true,
       styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'sectorTypeId',
      label: 'Sector Name',
      type: 'select',
      required: true,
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
      placeholder: 'Status',
            disabled:!edit,
     required: true,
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
     sectorTypeId: sectorTypes
    .map((s) => s.sectorName)
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b)), 
  }

  const formStyles = {
    label: 'text-sm font-bold text-black dark:text-white mb-1',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto ',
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
      setFormFields((prev: any) => {
        const filteredValues: any = {}
        Object.keys(defaultValues).forEach((key) => {
          if (key === 'sectorTypeId') {
            // Map sectorTypeId to sectorName for the form
            const sector = sectorTypes.find(
              (s) => s.sectorTypeId === row.sectorTypeId,
            )
            filteredValues[key] =
              sector?.sectorName ||
              defaultValues[key as keyof typeof defaultValues]
          } else {
            filteredValues[key] =
              row[key] ?? defaultValues[key as keyof typeof defaultValues]
          }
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

  const tabs: Array<Tab> = [
    { label: 'Total Equipment', value: 'total' },
    { label: 'Active Equipment', value: 'active' },
    { label: 'Inactive Equipment', value: 'inactive' },
  ]

 return (
  <div className="m-2.5">
    {isLoading || Tableloading ? ( // 👈 Show loader until both API data are ready
      <div className="flex justify-center items-center h-[80vh]">
        <Loader />
      </div>
    ) : isError ? (
      toast.error('Failed to load data!')
    ) : (
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Equipment Category"
        functions={allFunctions}
        access={{
          hasCreateAccess: hasCreateAccess,
          hasUpdateAccess: hasUpdateAccess,
        }}
        isdropdown={true}
        tablabel="Equipment"
        tabsData={tabs}
        hide={{
          add: !hasCreateAccess,
          filter: false,
          hidden: false,
          Delete: true,
          download: false,
          uploadDownload: true,
          downloadTemplate: true,
        }}
        details={[]}
        labeldata=""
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
                           isapicall={apicall}
            styles={formStyles}
            label={
              edit
                ? 'Update Equipment Category'
                : 'Create New Equipment Category'
            }
  buttonLabel={
  edit
    ? (apicall ? 'Updating...' : 'Update')
    : (apicall ? 'Submitting...' : 'Submit')
}            ondropChange={() => {}}
          />
        </Modal>
      </div>
    )}
  </div>
)

}
