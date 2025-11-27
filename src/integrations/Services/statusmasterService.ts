import { baseUrl } from './baseUrl'

import {
  statusmasterSaveSchema,
  statusmasterUpdateSchema,
} from '@/Validation/Schema/statusmasterShema'
import type {
  statusmasterDTOType,
  statusmasterUpdateDTOType,
} from '@/Validation/Schema/statusmasterShema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum statusQuery {
  GET_ALL_STATUS = 'getAllstatus',
  GET_ALL_STATUS_VALUES = 'getAllStatusList',
  GET_ALL_STATUS_MASTER = 'getAllstatusmaster',
}
enum statusEndpoints {
  getAllstatus = import.meta.env.VITE_STATUS_MASTER_GETALL,
  getAllstatusmaster = import.meta.env.VITE_GETALL_STATU_CONFIGURATION,
  getAllDrivedstatus = import.meta.env.VITE_STATUS_LIST_GETALL,
  updatestatus = import.meta.env.VITE_STATUS_MASTER_UPDATE,
  addstatus = import.meta.env.VITE_STATUS_MASTER_ADD,
  getAllStatusValues = import.meta.env.VITE_GET_ALL_STATUS_LIST,
}
export const FetchAllstatuss = async (statusmasterId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${statusEndpoints.getAllstatus}/${statusmasterId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const FetchAllMasters = async (id: number) => {
  try {
    const response = await baseUrl.get(
      `${statusEndpoints.getAllstatusmaster}/${id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching statuss:', error.message)
    throw error
  }
}
export const FetchAllDerivied = async () => {
  try {
    const response = await baseUrl.get(`${statusEndpoints.getAllDrivedstatus}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}

export const FetchAllStatusValues = async () => {
  try {
    const response = await baseUrl.get(`${statusEndpoints.getAllStatusValues}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching statusmaster values:', error.message)
    throw error
  }
}

export const UpdatestatusById = async (data: {
  StatusmasterId: string
  Statusmaster: statusmasterUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(
      statusmasterUpdateSchema,
      data.Statusmaster,
    )
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${statusEndpoints.updatestatus}/${data.StatusmasterId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating statusmaster:', error.message)
    throw error
  }
}

export const AddNewstatus = async (data: {
  Statusmaster: statusmasterDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(
      statusmasterSaveSchema,
      data.Statusmaster,
    )
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${statusEndpoints.addstatus}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding statusmaster:', error.message)
    throw error
  }
}

export const statusServices = {
  FetchAllstatuss,
  FetchAllStatusValues,
  AddNewstatus,
  UpdatestatusById,
  FetchAllDerivied,
  FetchAllMasters,
}
