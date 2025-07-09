import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'

import { CustomTable } from '@/components/table/customTable'
import Loader from '@/utils/common/components/loader'
import type { HeadCell, Row } from '@/types/table'
import type { BaseProps } from '@/types/common'
import { createFileRoute } from '@tanstack/react-router'

import {
  FetchAllEquipmentTypeList,
  FetchErrorCodesByEquipmentType,
} from '@/integrations/Services/errorcodeService'

interface Props extends BaseProps {}

export const Route = createFileRoute('/user/errorCode')({
  component: ErrorCode,
})

export default function ErrorCode(props: Props): JSX.Element {
  const router = useRouter()
  const { hasCreateAccess, hasUpdateAccess } = props

  const [selectedEquipmentTypeId, setSelectedEquipmentTypeId] = useState<
    number | null
  >(null)

  const {
    data: equipmentTypeList = [],
    isLoading: isEquipLoading,
    isError: isEquipError,
  } = useQuery({
    queryKey: ['equipmentTypes'],
    queryFn: FetchAllEquipmentTypeList,
  })

  const {
    data: errorCodes = [],
    isLoading: isCodesLoading,
    isError: isCodesError,
  } = useQuery({
    queryKey: ['errorCodesByEquipType', selectedEquipmentTypeId],
    queryFn: () =>
      selectedEquipmentTypeId !== null
        ? FetchErrorCodesByEquipmentType(selectedEquipmentTypeId)
        : Promise.resolve([]),
    enabled: selectedEquipmentTypeId !== null,
  })

  const tableValue: Row[] =
    errorCodes?.map((item: any, index: number) => ({
      id: index,
      errorCode: item.errorCode,
      customerName: item.customerName,
      equipmentCategory: item.equipmentCategory,
      equipmentType: item.equipmentType,
      Description: item.description,
      ErrorMessage: item.errorMessage,
      ErrorType: item.errorType,
      Priority: item.priority,
      ApprovedBy: item.approvedBy,
      status: item.status,
    })) ?? []

  const handleOpen = () => {
    router.navigate({ to: '/user/new-error-code' })
  }

  const handleOptionClick = (option: string, row: any) => {
    if (option === 'Edit') {
      // Add logic if needed
    }
  }

  const handleEquipmentTypeChange = (
    e: React.ChangeEvent<HTMLSelectElement>,
  ) => {
    const value = parseInt(e.target.value, 10)
    setSelectedEquipmentTypeId(value)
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

  return (
    <div className="m-4">
      {isEquipLoading || isCodesLoading ? (
        <Loader />
      ) : isEquipError || isCodesError ? (
        <p className="text-red-600">Failed to load data</p>
      ) : (
        <CustomTable
          headcells={headCells}
          rows={tableValue}
          pageName="Error Code"
          functions={allFunctions}
          access={{
            hasCreateAccess,
            hasUpdateAccess,
          }}
          labeldata="Equipment Type:"
          customSelectOptions={{
            options: equipmentTypeList.map(
              (equipmentType) => equipmentType.equipmentType,
            ), 
            onChange: (value) => handleEquipmentTypeChange(value),
          }}
          hide={{
            filter: false,
            hidden: false,
            download: false,
          }}
        />
      )}
    </div>
  )
}
