import { baseUrl } from './baseUrl'

import {
  statusSaveSchema,
  statusUpdateSchema,
} from '@/Validation/Schema/Statusschema'
import type {
  statusDTOType,
  statusUpdateDTOType,
} from '@/Validation/Schema/Statusschema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum statusQuery {
  GET_ALL_STATUS = 'getAllstatus',
  GET_ALL_STATUS_VALUES = 'getAllStatusList',
}
enum statusEndpoints {
  getAllstatus = import.meta.env.VITE_GETALL_STATU_CONFIGURATION,
  getAllcustomerstatus = import.meta.env.VITE_GETALL_STATUS_CUSTOMERID_CONFIGURATION,
  getStatuscustomer = import.meta.env.VITE_GETALL_STATUS_BY_CUSTOMERID,
  updatestatus = import.meta.env.VITE_STATUS_CONFIG_UPDATE,
  addstatus = import.meta.env.VITE_STATUS_CONFIG_SAVE,
  getAllStatusValues = import.meta.env.VITE_GET_ALL_STATUS_LIST,
}

export const FetchAllstatuss = async (id: number) => {
  try {
    const response = await baseUrl.get(`${statusEndpoints.getAllstatus}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching statuss:', error.message)
    throw error
  }
}
export const FetchCustomerId = async (id: number) => {
  try {
    const response = await baseUrl.get(
      `${statusEndpoints.getStatuscustomer}/${id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching statuss:', error.message)
    throw error
  }
}
export const FetchAllStatusValues = async () => {
  try {
    const response = await baseUrl.get(`${statusEndpoints.getAllStatusValues}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching status values:', error.message)
    throw error
  }
}

export const UpdatestatusById = async (data: {
  StatusId: string
  Status: statusUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(statusUpdateSchema, data.Status)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${statusEndpoints.updatestatus}/${data.StatusId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating status:', error.message)
    throw error
  }
}

export const AddNewstatus = async (data: { Status: statusDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(statusSaveSchema, data.Status)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${statusEndpoints.addstatus}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding status:', error.message)
    throw error
  }
}

export const statusServices = {
  FetchAllstatuss,
  FetchAllStatusValues,
  AddNewstatus,
  UpdatestatusById,
}
