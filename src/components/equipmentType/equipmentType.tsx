import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type { BaseProps } from '@/types/common'
import type { Field } from '@/types/form'
import type { JSX } from 'react/jsx-runtime'
import { z } from 'zod'

import {
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
} from '@/utils/common/queryUtils'
import { CustomTable } from '@/components/table/customTable'
import { CustomForm } from '@/components/form/customForm'
import Loader from '@/utils/common/components/loader'

// ✅ Services
import {
  FetchAllEquipmentTypes,
  AddNewEquipmentType,
  UpdateEquipmentTypeById,
  FetchAllSectorTypes,
  FetchCategoryListBySectorTypeId,
  FetchManufacturersByCategoryId,
} from '@/integrations/Services/equipmentTypeService'

import { EquipmentTypeSaveSchema } from '@/Validation/Schema/equipmentTypeSchema'
import type {
  EquipmentTypeSaveDTO,
  EquipmentTypeUpdateDTO,
} from '@/modal/equipmentTypeDTO'
import { EquipmentTypeQuery } from '@/integrations/Services/equipmentTypeService'

interface EquipmentType extends BaseProps {}

  export const EquipmentType = (props: EquipmentType): JSX.Element => {
  const { hasCreateAccess, hasUpdateAccess, session } = props;
  interface Sector {
    sectorTypeId: number
    sectorName?: string
  }
  interface Category {
    categoryId: number
    equipmentCategory?: string
  }
  interface Manufacturer {
    manufacturerId: number
    equipmentMakeName?: string
  }

  // 📌 Form Styles (with dark mode)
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

  // 📌 Table headers
  const headCells: Array<HeadCell> = [
    {
      id: 'equipmentType',
      label: 'Equipment Type',
      view: true,
      filterable: true,
    },
    { id: 'sectorName', label: 'Sector Name', view: true, filterable: true },
    {
      id: 'equipmentCategory',
      label: 'Equipment Category',
      view: true,
      filterable: true,
    },
    { id: 'manufacture', label: 'Manufacturer', view: true, filterable: true },
    { id: 'remarks', label: 'Remarks', view: true, filterable: true },
    { id: 'status', label: 'Status', view: true, filterable: true },
    { id: 'action', label: 'Action', view: true, filterable: false },
  ]

  const defaultValues: any = {
    equipmentTypeId: undefined,
    equipmentType: '',
    sectorName: '',
    equipmentCategory: '',
    manufacture: '',
    remarks: '',
    status: 'Active',
  }

  // 📌 States
  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState(false)

  const [sectorList, setSectorList] = useState<Sector[]>([])
  const [equipmentList, setEquipmentList] = useState<Array<Row>>([])
  const [categoryList, setCategoryList] = useState<Category[]>([])
  const [manufacturerList, setManufacturerList] = useState<Manufacturer[]>([])

  const [sectorId, setSectorId] = useState<number | null>(null)
  const [categoryId, setCategoryId] = useState<number | null>(null)

  // 📌 Fetch Queries (SectorType + EquipmentType)
  useQueriesFn([
    {
      queryKey: EquipmentTypeQuery.GET_ALL_SECTOR_TYPES,
      api: FetchAllSectorTypes,
      setState: setSectorList,
    },
    {
      queryKey: EquipmentTypeQuery.GET_ALL_EQUIPMENT_TYPES,
      api: FetchAllEquipmentTypes,
      setState: setEquipmentList,
    },
  ])

  // 📌 Dependent Queries: Category → Manufacturer
  useQueriesFnWithId([
    {
      queryKey: EquipmentTypeQuery.GET_CATEGORIES_BY_SECTOR,
      api: FetchCategoryListBySectorTypeId,
      setState: setCategoryList,
      id: sectorId,
    },
    {
      queryKey: EquipmentTypeQuery.GET_MANUFACTURERS_BY_CATEGORY,
      api: FetchManufacturersByCategoryId,
      setState: setManufacturerList,
      id: categoryId,
    },
  ])

  // Map status for table display
  useEffect(() => {
    const modified = equipmentList.map((item) => ({
      ...item,
      status: item.status === 1 ? 'Active' : 'Inactive',
      manufacture: item.manufacture || item.manufacturer || '',
    }))
    setTableValue(modified)
  }, [equipmentList])

  // 📌 Mutations
  const postMutation = useMutationFn(
    AddNewEquipmentType,
    EquipmentTypeQuery.GET_ALL_EQUIPMENT_TYPES,
  )
  const putMutation = useMutationFn(
    UpdateEquipmentTypeById,
    EquipmentTypeQuery.GET_ALL_EQUIPMENT_TYPES,
  )

  // 📌 Submit Handler
  function onSubmit(data: z.infer<typeof EquipmentTypeSaveSchema>): void {
    const sector = sectorList.find((v) => v.sectorName === data.sectorName)
    const category = categoryList.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const manufacturer = manufacturerList.find(
      (v) => v.manufacture === data.manufacture,
    )

    const payload: Partial<EquipmentTypeSaveDTO> = {
      equipmentType: data.equipmentType || '',
      remarks: data.remarks || '',
      status: data.status === 'Active' ? 1 : 0,
      sectorTypeId: sector ? Number(sector.sectorTypeId) : 0,
      categoryId: category ? Number(category.categoryId) : 0,
      manufacturerId: manufacturer ? Number(manufacturer.manufacturerId) : 0,
    }

    postMutation.mutate(
      { equipmentType: payload },
      {
        onSuccess: () => {
          toast.success('Equipment Type added successfully!')
          handleClose()
        },
        onError: (error: any) =>
          toast.error(
            `Failed to add Equipment Type: ${error.message || error}`,
          ),
      },
    )
  }

  // 📌 Update Handler
  function onUpdate(data: EquipmentTypeUpdateDTO): void {
    const sector = sectorList.find((v) => v.sectorName === data.sectorName)
    const category = categoryList.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const manufacturer = manufacturerList.find(
      (v) => v.manufacture === data.manufacture,
    )

    const payload: EquipmentTypeUpdateDTO = {
      ...data,
      remarks: data.remarks || '',
      status: data.status === 'Active' ? 1 : 0,
      sectorTypeId: sector ? Number(sector.sectorTypeId) : 0,
      categoryId: category ? Number(category.categoryId) : 0,
      manufacturerId: manufacturer ? Number(manufacturer.manufacturerId) : 0,
    }

    putMutation.mutate(
      { equipmentTypeId: data.equipmentTypeId!, equipmentType: payload },
      {
        onSuccess: () => {
          toast.success('Equipment Type updated successfully!')
          handleClose()
        },
        onError: (error: any) =>
          toast.error(
            `Failed to update Equipment Type: ${error.message || error}`,
          ),
      },
    )
  }

  // 📌 Handlers for dependent dropdowns
  const handleSectorChange = (name: string, value: string) => {
    const selectedSector = sectorList.find((s) => s.sectorName === value)
    setSectorId(selectedSector?.sectorTypeId || null)
    setFormFields((prev: any) => ({
      ...prev,
      [name]: value,
      equipmentCategory: '',
      manufacture: '',
    }))
    setCategoryId(null)
  }

  const handleCategoryChange = (name: string, value: string) => {
    const selectedCategory = categoryList.find(
      (c) => c.equipmentCategory === value,
    )
    setCategoryId(selectedCategory?.categoryId || null)
    setFormFields((prev: any) => ({ ...prev, [name]: value, manufacture: '' }))
  }

  const handleManufacturerChange = (name: string, value: string) => {
    setFormFields((prev: any) => ({ ...prev, [name]: value }))
  }

  // 📌 Fields
  const fields: Array<Field> = [
    {
      name: 'equipmentType',
      label: 'Equipment model number*',
      placeholder: 'Equipment Type',
      type: 'text',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
    {
      name: 'sectorName',
      label: 'Sector Name *',
      placeholder: 'Sector Name',
      type: 'select',
      onChange: handleSectorChange,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
    {
      name: 'equipmentCategory',
      label: 'Equipment Category *',
      type: 'select',
      placeholder: 'Equipment Category',
      onChange: handleCategoryChange,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
    {
      name: 'manufacture',
      label: 'Manufacturer *',
      type: 'select',
      onChange: handleManufacturerChange,
      placeholder: 'Manufacturer',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
    {
      name: 'remarks',
      label: 'Remarks',
      type: 'text',
      placeholder: 'Remarks',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
    {
      name: 'status',
      label: 'Status *',
      type: 'select',
      placeholder: 'Active',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-700 dark:text-gray-300',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 ' +
          'focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
          'bg-white dark:bg-gray-800 text-black dark:text-white',
      },
    },
  ]

  const options = {
    sectorName: sectorList.map((s) => s.sectorName || ''),
    equipmentCategory: categoryList.map((c) => c.equipmentCategory || ''),
    manufacture: manufacturerList.map((m) => m.equipmentMakeName || ''),
    status: ['Active', 'Inactive'],
  }

  // 📌 Modal handlers
  const handleOpen = () => {
    setFormFields(defaultValues)
    setEdit(false)
    setSectorId(null)
    setCategoryId(null)
    setIsOpen(true)
  }
  const handleClose = () => {
    setIsOpen(false)
    setEdit(false)
    setFormFields(defaultValues)
    setSectorId(null)
    setCategoryId(null)
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      setFormFields({
        ...row,
        equipmentTypeId: row.equipmentTypeId ?? row.id,
      })
      const selectedSector = sectorList.find(
        (s) => s.sectorName === row.sectorName,
      )
      setSectorId(selectedSector?.sectorTypeId || null)
      const selectedCategory = categoryList.find(
        (c) => c.equipmentCategory === row.equipmentCategory,
      )
      setCategoryId(selectedCategory?.categoryId || null)

      setIsOpen(true)
      setEdit(true)
    }
  }

  const allFunctions = {
    addFn: handleOpen,
    optionHandler: (option: any, row: any) => handleOptionClick(option, row),
  }

  const tabs: Array<Tab> = [
    { label: 'Total Equipment Types', value: 'total' },
    { label: 'Active Types', value: 'active' },
    { label: 'Inactive Types', value: 'inactive' },
  ]

  return (
    <div className="m-2.5">
      <CustomTable
        headcells={headCells}
        rows={tableValue}
        pageName="Equipment Types"
        functions={allFunctions}
        tabsData={[]}
        access={{ hasCreateAccess: hasCreateAccess, hasUpdateAccess: hasUpdateAccess }}
        hide={{
          add: !hasCreateAccess,
          filter: false,
          hidden: false,
          download: false,
          uploadDownload: false,
          Delete: true,
        }}
      />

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
              styles={formStyles} // ✅ Pass dark-mode styles
              label={edit ? 'Update Equipment Type' : 'Add Equipment Type'}
              buttonLabel={edit ? 'Update' : 'Create'}
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
