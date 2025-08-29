import { useState, useEffect } from 'react'
import Modal from '@mui/material/Modal'
import { toast } from 'sonner'
import type { HeadCell, Row, Tab } from '@/types/table'
import type {
  EquipmentdetailsUpdateDTO,
  EquipmentdetailsDTO,
} from '@/modal/equipmentdetailsDTO'
import type { BaseProps } from '@/types/common'
import { z } from 'zod'
import { EquipmentdetailsSaveSchema } from '@/Validation/Schema/Equipmentdetailsshema'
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

import { FetchAllUnits } from '@/integrations/Services/siteService'
import {
  FetchAllEquipmentdetailss,
  AddNewEquipmentdetails,
  UpdateEquipmentdetailsById,
  FetchAllEquipmentType,
} from '@/integrations/Services/equipmentdetailsService'
//import { ConfirmationModal } from '@/utils/common/components/ConfirmationModal';
import { EquipmentdetailsQuery } from '@/integrations/Services/equipmentdetailsService'
import {
  commonQuery,
  commonServices,
} from '@/integrations/Services/commonService'
import { FetchSiteList } from '@/integrations/Services/commonService'
import {
  FetchAllCategories,
  categoryQuery,
} from '@/integrations/Services/CategoryService'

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
    value: number
    label?: string
  }
  const Id = sessionStorage.getItem('userId')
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
      id: 'installationDate',
      label: 'Installation Date',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'warrantyDate',
      label: 'Warranty Expiry',
      defaultView: true,
      view: true,
      filterable: true,
    },

    {
      id: 'serialNo',
      label: 'Serial No',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'remarks',
      label: 'Remark',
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

  const defaultValues: { [key: string]: any } = {
    equipmentId: undefined,
    siteName: '',
    displayName: '',
    equipmentCategory: '',
    equipmentType: '',
    acCapacity: 0, // Not ''
    dcCapacity: 0,
    installationDate: '',
    warrantyDate: '',
    remarks: '',
    serialNo: '',
    status: 1,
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
  const [acUnits, setAcUnits] = useState<
    Array<{ unitId: number; unitName: string }>
  >([])
  const [dcUnits, setDcUnits] = useState<
    Array<{ unitId: number; unitName: string }>
  >([])

  const [siteIddata, setSiteIddata] = useState<number | null>(null)
  const [status, setStatus] = useState<Array<status>>([])
  const [selectedRole, setSelectedRole] = useState(
    Array.isArray(Sitedata) && Sitedata.length > 0 ? Sitedata[0].siteName : '',
  )
  console.log(siteIddata)
  useEffect(() => {
    if (Sitedata.length > 0) {
      setSiteIddata(Sitedata[0].siteId)
    }
  }, [Sitedata])

  useQueriesFn([
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_TYPE_LIST,
      api: FetchAllEquipmentType,
      setState: setEquipmentType,
    },
    {
      queryKey: commonQuery.GET_ALL_STATUS,
      api: commonServices.FetchStatusList,
      setState: setStatus,
    },
    {
      queryKey: categoryQuery.GET_ALL_CATEGORY,
      api: FetchAllCategories,
      setState: setequipmentcatrgory,
      id: siteId,
    },
  ])
  const StateCallQuery = [
    {
      queryKey: commonQuery.GET_USER_BASE_SITE,
      api: FetchSiteList,
      setState: setSitedata,
      id: Id,
    },
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_UNIT_LIST,
      api: FetchAllUnits,
      setState: setAcUnits,
    },
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_UNIT_LIST,
      api: FetchAllUnits,
      setState: setDcUnits,
    },
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
      api: FetchAllEquipmentdetailss,
      setState: (data: Array<Row>) => {
        const modified = data.map((item) => ({
          ...item,
          equipmentType: item.equipmentType || '',
          installationDate: item.installationDate
            ? new Date(item.installationDate).toLocaleDateString()
            : '',
          warrantyDate: item.warrantyDate
            ? new Date(item.warrantyDate).toLocaleDateString()
            : '',
          remarks: item.remarks || '',
          serialNo: item.serialNo || '',
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
      },
      id: siteIddata ?? '',
    },
  ]
  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdateEquipmentdetailsById,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )
  const postMutation = useMutationFn(
    AddNewEquipmentdetails,
    EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS,
  )
  const handlechangeSite = (value: any) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)

    setSiteIddata(Number(SiteId?.siteId))
  }
  function onSubmit(data: z.infer<typeof EquipmentdetailsSaveSchema>): void {
    // Derive related values using optional fields
    const site = Sitedata.find((v) => v.siteName === data.siteName)
    const category = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypeObj = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const statusItem = status.find((v) => v.label === String(data.status))

    // Construct payload with available fields in the schema
    const payload: Partial<EquipmentdetailsDTO> = {
      equipmentId: data.equipmentId ? Number(data.equipmentId) : undefined,
      acCapacity: Number(data.acCapacity) || 0,
      dcCapacity: Number(data.dcCapacity) || 0,
      remarks: data.remarks || '',
      status: statusItem
        ? Number(statusItem.value)
        : typeof data.status === 'number'
          ? data.status
          : 1,
      displayName: data.displayName || '',
      serialNo: data.serialNo || '',
      installationDate: data.installationDate
        ? new Date(data.installationDate).toISOString().split('T')[0]
        : '',
      warrantyDate: data.warrantyDate
        ? new Date(data.warrantyDate).toISOString().split('T')[0]
        : '',
      siteId: site ? Number(site.siteId) : 0,
      equipmentCategoryId: category ? Number(category.categoryId) : 0,
      equipmentTypeId: equipmentTypeObj
        ? Number(equipmentTypeObj.equipmentTypeId)
        : 0,
      // createdBy is not in EquipmentdetailsDTO, so do not include it here
    }

    console.log('Payload:', payload)

    postMutation.mutate(
      { equipmentDetails: payload },
      {
        onSuccess: () => {
          toast.success('Equipment Detail added successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
        },
        onError: (error: any) => {
          toast.error(
            `Failed to add equipment details: ${error.message || error}`,
          )
          setFormFields(defaultValues)
        },
      },
    )
  }

  function onUpdate(data: EquipmentdetailsUpdateDTO): void {
    const siteIdObj = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryIdObj = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypeObj = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const statusdata = status.find((v) => v.label === String(data.status))

    const { equipmentType, equipmentCategory, siteName, ...filteredData } = data

    const payload: EquipmentdetailsUpdateDTO = {
      ...filteredData,
      equipmentId: data.equipmentId ? Number(data.equipmentId) : undefined,
      equipmentCategoryId: categoryIdObj ? categoryIdObj.categoryId : 0,
      equipmentTypeId: equipmentTypeObj ? equipmentTypeObj.equipmentTypeId : 0,
      siteId: siteIdObj ? siteIdObj.siteId : 0,
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
      warrantyDate: data.warrantyDate
        ? new Date(data.warrantyDate).toISOString().split('T')[0]
        : '',
      installationDate: data.installationDate
        ? new Date(data.installationDate).toISOString().split('T')[0]
        : '',
      acCapacity: Number(data.acCapacity) || 0,
      dcCapacity: Number(data.dcCapacity) || 0,
      status: statusdata
        ? Number(statusdata.value)
        : typeof data.status === 'number'
          ? data.status
          : 1,
    }

    console.log('UPDATE PAYLOAD ===>', payload)

    putMutation.mutate(
      {
        EquipmentdetailsId: data.equipmentId?.toString() || '',
        Equipmentdetails: payload,
      },
      {
        onSuccess: () => {
          toast.success('Equipment Detail updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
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
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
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
      placeholder: 'Equipment Category',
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
      placeholder: 'Equipment Type',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'acCapacity',
      label: 'AC Capacity',
      type: 'number',
      placeholder: 'AC Capacity',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'dcCapacity',
      label: 'DC Capacity',
      type: 'number',
      placeholder: 'DC Capacity',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'installationDate',
      label: 'Installation Date',
      type: 'date',
      placeholder: 'Installation Date',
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
      placeholder: 'Warranty Date',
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
      name: 'serialNo',
      label: 'Serial Number',
      type: 'text',
      placeholder: 'Serial No',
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

  console.log(status)

  const options = {
    status: status
      .map((state) => state.label)
      .filter((label): label is string => typeof label === 'string'),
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
    label: 'text-mm font-bold text-black dark:text-[var(--foreground)]',
    container:
      'flex items-center justify-center min-h-screen p-4 overflow-auto max-w-screen-xl mx-auto bg-transparent dark:bg-transparent ',
    form: 'w-[60%] max-h-[100vh] border rounded-xl backdrop-blur-md p-5 shadow-xl flex flex-col bg-white dark:bg-[var(--background)] ',
    submitButton:
      'border bg-blue-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-blue-600 hover:text-white dark:bg-[var(--primary)] dark:hover:bg-[var(--primary)] dark:text-[var(--primary-foreground)]',
    cancelButton:
      'border bg-red-500 text-white py-1 px-2 rounded cursor-pointer hover:bg-red-600 hover:text-white dark:bg-[var(--destructive)] dark:hover:bg-red-500 dark:text-[var(--destructive-foreground)]',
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

      const filteredValues: any = {}
      Object.keys(defaultValues).forEach((key) => {
        filteredValues[key] = row[key] ?? defaultValues[key]
      })
      console.log(row.status)

      const transformedRow = {
        ...filteredValues,
        equipmentId:
          row.equipmentId ??
          row.id ??
          row.EquipmentId ??
          filteredValues.equipmentId,
      }

      setFormFields(transformedRow)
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
          tabsData={tabs}
          tablabel="Equipment"
          access={{
            hasCreateAccess: true,
            hasUpdateAccess: true,
          }}
          customSelectOptions={{
            options: Sitedata.map((site) => site.siteName),
            selectedValue: selectedRole,
            onChange: (value) => handlechangeSite(value),
          }}
            isdropdown={true}
            labeldata="Site:"
            details={[]}
        
            hide={{
              filter: false,
              hidden: false,
              download: false,
              Delete:true,
              uploadDownload:true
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
