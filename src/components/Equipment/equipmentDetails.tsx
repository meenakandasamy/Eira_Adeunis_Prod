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
import { useQueryClient } from '@tanstack/react-query'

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
  FetchAllPrimaryEquipmentMap,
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
import {
  saveSelectedSite,
  getSelectedSiteName,
  getSelectedSiteId,
} from '@/utils/siteStorage'
import { base64FromFiles } from '@/base64converter'

interface Equipment extends BaseProps {}
export default function EquipmentDetails(props: Equipment): JSX.Element {
  const { hasCreateAccess, hasUpdateAccess, session } = props
  const queryClient = useQueryClient()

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
    categoryId?: number
  }
  interface EquipmentMap {
    equipmentTypeId: number
    equipmentType?: string
    categoryId?: number
    displayName?: string
    equipmentId: number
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
      label: 'AC Capacity (kW)',
      defaultView: true,
      view: true,
      filterable: true,
    },
    {
      id: 'dcCapacity',
      label: 'DC Capacity (kWp)',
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
      label: 'Serial Number',
      defaultView: true,
      view: true,
      filterable: true,
    },
    //  {
    //     id: 'isPrimaryEquipment',
    //     label: 'Primary Equipment',
    //     defaultView: true,
    //     view: true,
    //     filterable: true,
    //   },
    //       { id: 'primaryEquipmentMap',
    //         label: 'Primary Equipment Map',
    //          defaultView: true,
    //           view: true,
    //           filterable: true },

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
    acCapacity: '', // Not ''
    dcCapacity: '',
    installationDate: '',
    warrantyDate: '',
    remarks: '',
    serialNo: '',
    status: 'Active',
    // isPrimaryEquipment: '',
    // primaryEquipmentMap: '',
  }

  const [formFields, setFormFields] = useState<any>(defaultValues)
  const [equipmentcatrgory, setequipmentcatrgory] = useState<category[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [edit, setEdit] = useState<boolean>(false)
  const [Tableloading, setTableloading] = useState<boolean>(true)
  const [equipmentType, setEquipmentType] = useState<Array<EquipmentType>>([])
  const [equipmentMap, setEquipmentmap] = useState<Array<EquipmentMap>>([])
  const [equipmentdata, setEquipmentdata] = useState<Array<EquipmentType>>([])
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [siteId, setSiteId] = useState<number>(0)
  const [tableValue, setTableValue] = useState<Array<Row>>([])
  const [apicall, setisApicall] = useState<boolean>(false)
  const [Sitedata, setSitedata] = useState<Array<Site>>([])
  const [acUnits, setAcUnits] = useState<
    Array<{ unitId: number; unitName: string }>
  >([])
  const [dcUnits, setDcUnits] = useState<
    Array<{ unitId: number; unitName: string }>
  >([])

  useEffect(() => {
    if (
      formFields?.equipmentCategory &&
      equipmentcatrgory?.length &&
      equipmentType?.length
    ) {
      const selectedCategory = equipmentcatrgory.find(
        (data) => data.equipmentCategory === formFields?.equipmentCategory,
      )

      if (selectedCategory?.categoryId) {
        const selectedEquipment = equipmentType.filter(
          (data) => data.categoryId === selectedCategory?.categoryId,
        )
        setEquipmentdata(selectedEquipment)
      }
    }
  }, [formFields?.equipmentCategory, equipmentcatrgory, equipmentType])

  const [siteIddata, setSiteIddata] = useState<number | null>(
    getSelectedSiteId(),
  )
  const [status, setStatus] = useState<Array<status>>([])
  const [selectedRole, setSelectedRole] = useState(
    getSelectedSiteName() ||
      (Array.isArray(Sitedata) && Sitedata.length > 0
        ? Sitedata[0].siteName
        : ''),
  )
  useEffect(() => {
    if (Sitedata.length > 0 && !siteIddata) {
      setSiteIddata(Sitedata[0].siteId)
      setSelectedRole(Sitedata[0].siteName)
      saveSelectedSite(Sitedata[0].siteName, Sitedata[0].siteId)
    }
  }, [Sitedata, siteIddata])

  useQueriesFn([
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_TYPE_LIST,
      api: FetchAllEquipmentType,
      setState: setEquipmentType,
    },
    {
      queryKey: EquipmentdetailsQuery.GET_ALL_PRIMARY_EQUIPMENT_MAP,
      api: FetchAllPrimaryEquipmentMap,
      setState: setEquipmentmap,
      id: siteIddata,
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
        setTableloading(true)
        const modified = data.map((item) => ({
          ...item,
          equipmentType: item.equipmentType,
          remarks: item.remarks,
          serialNo: item.serialNo,
          status: item.status === 1 ? 'Active' : 'Inactive',
        }))
        setTableValue(modified)
        setTableloading(false)
      },
      id: siteIddata,
    },
  ]
  const { isLoading, isError } = useQueriesFnWithId(StateCallQuery)

  const putMutation = useMutationFn(
    UpdateEquipmentdetailsById,
  null
  )
  const postMutation = useMutationFn(
    AddNewEquipmentdetails,
  null
  )
  const handlechangeSite = (value: any) => {
    setSelectedRole(value)
    const SiteId = Sitedata?.find((da) => da?.siteName === value)

    if (SiteId) {
      const siteIdValue = Number(SiteId.siteId)
      setSiteIddata(siteIdValue)
      // Save selected site to localStorage for persistence across pages
      saveSelectedSite(value, siteIdValue)
    }
  }

  function onSubmit(data: EquipmentdetailsDTO): void {
    setisApicall(true)

    const siteIdObj = Sitedata.find((v) => v.siteName === data.siteName)
    const categoryIdObj = equipmentcatrgory.find(
      (v) => v.equipmentCategory === data.equipmentCategory,
    )
    const equipmentTypeObj = equipmentdata.find(
      (v) => v.equipmentType === data.equipmentType,
    )
    const statusdata = status.find((v) => v.label === String(data.status))
    const {
      equipmentType,
      equipmentCategory,
      equipmentId,
      siteName,
      serialNo,
      ...rest
    } = data

    const filteredData = {
      ...rest,
      ...(serialNo && serialNo.length > 0 ? { serialNo } : {}),
    }
    console.log(filteredData, 'filteredData')
    const payload: EquipmentdetailsDTO = {
      ...filteredData,
      equipmentId: data.equipmentId ? Number(data.equipmentId) : undefined,
      equipmentCategoryId: Number(categoryIdObj?.categoryId),
      equipmentTypeId: Number(equipmentTypeObj?.equipmentTypeId),
      siteId: Number(siteIdObj?.siteId),
      createdBy: Number(sessionStorage.getItem('userId')),
      warrantyDate: data.warrantyDate
        ? new Date(data.warrantyDate).toISOString().split('T')[0]
        : '',
      acUnits: 'kw',
      dcUnits: 'kwp',
      installationDate: data.installationDate
        ? new Date(data.installationDate).toISOString().split('T')[0]
        : '',
      acCapacity:
        data.acCapacity !== null && data.acCapacity !== ''
          ? Number(data.acCapacity)
          : null,
      dcCapacity:
        data.dcCapacity !== null && data.dcCapacity !== ''
          ? Number(data.dcCapacity)
          : null,
      status: Number(statusdata?.value),
      isPrimaryEquipment: 1,
    }
    console.log('Submit payload:', payload)

    postMutation.mutate(
      { equipmentDetails: payload },
      {
        onSuccess: async () => {
          toast.success('Site Equipment added successfully!')
          setIsOpen(false)

          const siteId = Number(siteIdObj?.siteId)
          const siteName = String(siteIdObj?.siteName)
          saveSelectedSite(siteName, siteId)
          setSiteIddata(siteId)
          setSelectedRole(siteName)
          setFormFields(defaultValues)
          setisApicall(false)

          await queryClient.invalidateQueries({
            queryKey: [EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS],
          })
        },

        onError: (error: any) => {
          setisApicall(false)
          console.log(error, 'error')

          toast.error(` ${error.response.data.statusDescription || error}`)
          setFormFields(defaultValues)
        },
      },
    )
  }
  function onUpdate(data: EquipmentdetailsUpdateDTO): void {
    setisApicall(true)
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
      equipmentCategoryId: Number(categoryIdObj?.categoryId),
      equipmentTypeId: Number(equipmentTypeObj?.equipmentTypeId),
      siteId: Number(siteIdObj?.siteId),
      lastUpdatedBy: Number(sessionStorage.getItem('userId')),
      warrantyDate: data.warrantyDate
        ? new Date(data.warrantyDate).toISOString().split('T')[0]
        : '',
      installationDate: data.installationDate
        ? new Date(data.installationDate).toISOString().split('T')[0]
        : '',
      acUnits: 'kw',
      dcUnits: 'kwp',
      acCapacity: Number(data.acCapacity) || 0,
      dcCapacity: Number(data.dcCapacity) || 0,
      status: Number(statusdata?.value),
      isPrimaryEquipment: String(data.isPrimaryEquipment) === 'Yes' ? 1 : 0,
      primaryMapEquip:
        String(data.isPrimaryEquipment) === 'Yes'
          ? null
          : data.primaryMapEquip
            ? Number(equipmentMapDisplay[data.primaryMapEquip])
            : null,
    }

    console.log('UPDATE PAYLOAD ===>', payload)

    putMutation.mutate(
      {
        EquipmentdetailsId: data.equipmentId?.toString() || '',
        Equipmentdetails: payload,
      },
      {
        onSuccess: () => {
          toast.success('Site Equipment updated successfully!')
          setIsOpen(false)
          setFormFields(defaultValues)
          setisApicall(false)

          queryClient.invalidateQueries({
            queryKey: [EquipmentdetailsQuery.GET_ALL_EQUIOPMENT_DETAILS],
          })
        },
        onError: (error: any) => {
          setisApicall(false)
          toast.error(`${error.message || error}`)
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
      required: true,
      disabled: edit,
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
      placeholder: 'Enter Equipment Name as set in Data Logger .daq file',
      disabled: edit,
      required: true,
      isPlaceholder: true,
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
      onChange: (name: string, value: any) => {
        setFormFields((prev: any) => ({ ...prev, [name]: value }))
      },
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-2 py-1 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm whitespace-nowrap placeholder:text-gray-400',
      },
    },
    {
      name: 'equipmentType',
      label: 'Equipment Model',
      type: 'select',
      placeholder: 'Equipment Type',
      disabled: !formFields.equipmentCategory,
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'acCapacity',
      label: 'AC Capacity (kW)',
      type: 'number',
      placeholder: 'AC Capacity',
      required: true,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]',
      },
    },
    {
      name: 'dcCapacity',
      label: 'DC Capacity (kWp)',
      type: 'number',
      required: true,
      placeholder: 'DC Capacity',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]',
      },
    },
    {
      name: 'installationDate',
      label: 'Installation Date',
      type: 'date',
      placeholder: 'Installation Date',
      required: false,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    {
      name: 'warrantyDate',
      label: 'Warranty Expiry Date',
      type: 'date',
      required: false,
      placeholder: 'Warranty Expiry Date',
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
    //      {
    //       name: 'isPrimaryEquipment',
    //       label: 'Primary Equipment',
    //       type: 'select',
    //       required: true,
    //       styles: {
    //         wrapper: 'flex flex-col gap-1',
    //         label: 'text-sm font-medium text-gray-500',
    //         input:
    //           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    //       },
    //       onChange: (name: string, value: any) => {
    //         // When changing isPrimaryEquipment, update the form fields
    //         setFormFields((prev: any) => ({
    //           ...prev,
    //           [name]: value,
    //           // Clear primaryEquipmentMap when Yes is selected
    //           primaryEquipmentMap: value === 'Yes' ? '' : prev.primaryEquipmentMap,
    //         }))
    //       },
    //     },
    //     // Only show Primary Equipment Map field when isPrimaryEquipment is 'No'
    //     ...(formFields.isPrimaryEquipment === 'No'
    //       ? [
    //           {
    //   name: 'primaryEquipmentMap',
    //   label: 'Primary Equipment Map',
    //   type: 'select',
    //   required: true,
    //      styles: {
    //         wrapper: 'flex flex-col gap-1',
    //         label: 'text-sm font-medium text-gray-500',
    //         input:
    //           'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
    //       },
    // }

    //         ]
    //       : []),
    {
      name: 'serialNo',
      label: 'Serial Number',
      type: 'text',
      required: false,
      placeholder: 'Serial Number',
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
      required: false,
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
      placeholder: 'Status',
      disabled: !edit,
      styles: {
        wrapper: 'flex flex-col gap-1',
        label: 'text-sm font-medium text-gray-500',
        input:
          'w-full h-9 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300',
      },
    },
  ]

  console.log(status)
  useEffect(() => {
    console.log('Fetched Equipment Map:', equipmentMap)
  }, [equipmentMap])

  const equipmentMapDisplay = equipmentMap.reduce(
    (acc, item) => {
      if (item.displayName) acc[item.displayName] = item.equipmentId
      return acc
    },
    {} as Record<string, number>,
  )

  const options = {
    status: status
      .map((state) => state.label)
      .filter((label): label is string => typeof label === 'string'),
    isPrimaryEquipment: ['Yes', 'No'],
    acUnits: ['kw'],
    dcUnits: ['kwp'],
    equipmentType: equipmentdata
      .map((type) => type.equipmentType)
      .filter((name): name is string => Boolean(name?.trim()))
      .sort((a, b) => a.localeCompare(b)),
    siteName: Sitedata.map((site) => site.siteName),
    equipmentCategory: equipmentcatrgory.map(
      (state) => state.equipmentCategory || '',
    ),
    primaryEquipmentMap: Object.keys(equipmentMapDisplay),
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

      const idToDisplayName = equipmentMap.reduce(
        (acc: Record<number, string>, item) => {
          if (item.displayName) acc[item.equipmentId] = item.displayName
          return acc
        },
        {} as Record<number, string>,
      )

      const transformedRow = {
        ...filteredValues,
        equipmentId:
          row.equipmentId ??
          row.id ??
          row.EquipmentId ??
          filteredValues.equipmentId,
        isPrimaryEquipment: row.isPrimaryEquipment === 1 ? 'Yes' : 'No',
        primaryEquipmentMap:
          typeof row.primaryMapEquip === 'number'
            ? (idToDisplayName[row.primaryMapEquip] ?? '')
            : typeof row.primaryEquipmentMap === 'number'
              ? (idToDisplayName[row.primaryEquipmentMap] ?? '')
              : filteredValues.primaryEquipmentMap,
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

  useEffect(() => {
    if (!siteIddata) return
    FetchAllPrimaryEquipmentMap(siteIddata)
      .then((res) => {
        console.log('✅ Equipment Map API response:', res)
        setEquipmentmap(Array.isArray(res) ? res : res?.data || [])
      })
  }, [siteIddata])

  return (
    <div className="m-2.5">
      {Tableloading ? (
        <div className="flex justify-center items-center h-[80vh]">
          <Loader />
        </div>
      ) : isError ? (
        toast.error('Failed to load Equipment!')
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Site Equipment"
          functions={allFunctions}
          tabsData={tabs}
          tablabel="Equipment"
          access={{
            hasCreateAccess: hasCreateAccess,
            hasUpdateAccess: hasUpdateAccess,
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
            add: !hasCreateAccess,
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
              isapicall={apicall}
              label={
                edit
                  ? 'Update Site Equipment Details'
                  : 'Create New Site Equipment'
              }
              buttonLabel={
                edit
                  ? apicall
                    ? 'Updating...'
                    : 'Update'
                  : apicall
                    ? 'Submitting...'
                    : 'Submit'
              }
            />
          </Modal>
        </div>
      )}
    </div>
  )
}
