import { baseUrl } from './baseUrl'

import {
  FtpSaveSchema,
  FtpUpdateSchema,
} from '@/Validation/Schema/Ftpschema'
import type {
  FtpDTOType,
  FtpUpdateDTOType,
} from '@/Validation/Schema/Ftpschema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum FtpQuery {
  GET_ALL_FTP = 'getAllFtp',
  GET_ALL_Ftp_TYPE = 'getAllFtpType',
  GET_ALL_SECTOR_TYPE = 'getAllSectorType',
  GET_ALL_TIME_ZONE = 'getAllTimeZone',
  GET_ALL_COUNTRY = 'getAllCountry',
  GET_ALL_STATE = 'getAllState',
  GET_Ftp_BY_ID = 'getFtpById',
  GET_ALL_CAPACITY_UNITS = 'getAllFtpCapacityUnits',
}
enum FtpEndpoints {
  getAllFtp = import.meta.env.VITE_GET_ALL_FTP,
  getAllFiletype = import.meta.env.VITE_GET_FILE_TYPE,
  getfilemode = import.meta.env.VITE_GET_FILE_MODE,
  updateFtp = import.meta.env.VITE_Ftp_UPDATE,
  addFtp = import.meta.env.VITE_Ftp_SAVE,
  getAllFtpCapacityUnits = import.meta.env.VITE_Ftp_CAPASITY_UNITS,
}
const Id = sessionStorage.getItem("companyId");
export const FetchAllFtp = async () => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getAllFtp}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Ftp:', error.message)
    throw error
  }
}
export const FetchAllSectorType = async () => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getAllSectorType}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Ftp:', error.message)
    throw error
  }
}

export const UpdateFtpById = async (data: {
  FtpId: string
  Ftp: FtpUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(FtpUpdateSchema, data.Ftp)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${FtpEndpoints.updateFtp}/${data.FtpId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Ftp:', error.message)
    throw error
  }
}

export const AddNewFtp = async (data: { Ftp: FtpDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(FtpSaveSchema, data.Ftp)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${FtpEndpoints.addFtp}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Ftp:', error.message)
    throw error
  }
}


export const Ftpervices = {
  FetchAllFtp,
  FetchAllSectorType,

  AddNewFtp,
  UpdateFtpById,

}