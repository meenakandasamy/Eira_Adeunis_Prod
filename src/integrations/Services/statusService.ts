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
 
}
enum statusEndpoints {
  getAllstatus = import.meta.env.VITE_GETALL_STATU_CONFIGURATION,
  updatestatus = import.meta.env.VITE_STATUS_CONFIG_UPDATE,
  addstatus = import.meta.env.VITE_STATUS_CONFIG_SAVE,
  
}
const id = 1
export const FetchAllstatuss = async () => {
  try {
    const response = await baseUrl.get(`${statusEndpoints.getAllstatus}/${id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching statuss:', error.message)
    throw error
  }
}



export const UpdatestatusById = async (data: {
  statusId: string
  status: statusUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(statusUpdateSchema, data.status)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${statusEndpoints.updatestatus}/${data.statusId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating status:', error.message)
    throw error
  }
}

export const AddNewstatus = async (data: { status: statusDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(statusSaveSchema, data.status)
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

  AddNewstatus,
  UpdatestatusById,

}
