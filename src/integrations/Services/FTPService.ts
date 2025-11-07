import { baseUrl ,FTPurl,Webdyn,BaseURLcommon} from './baseUrl'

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
  GET_ALL_FTP_TYPE = 'getAllFiletype',
  GET_ALL_FTP_Mode='getfilemode',

}
enum FtpEndpoints {
  getAllFtp = import.meta.env.VITE_GET_ALL_FTP,
  getAllFiletype = import.meta.env.VITE_GET_FILE_TYPE,
  getfilemode = import.meta.env.VITE_GET_FILE_MODE,
  getSave=import.meta.env.VITE_GET_FTP_SAVE,
  updateFtp=import.meta.env.VITE_GET_FTP_UPDATE,
  getFtpsite=import.meta.env.VITE_GET_FTP_BASED_SITEIDS,
    // getFileContentByDirectory= import.meta.env.VITE_READ_FILE_CONTENT_BY_DIRECTORY,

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
export const FetchFtpsite = async (Id:Number) => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getFtpsite}=${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Ftp:', error.message)
    throw error
  }
}
export const UpdateFtp = async (Id:Number) => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getFtpsite}=${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Ftp:', error.message)
    throw error
  }
}

export const FetchAllMode = async () => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getfilemode}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Ftp:', error.message)
    throw error
  }
}
export const FetchAllType= async () => {
  try {
    const response = await baseUrl.get(`${FtpEndpoints.getAllFiletype}`)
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
    const response = await FTPurl.post(
      `${FtpEndpoints.getSave}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Ftp:', error.message)
    throw error
  }
}


export const FtpServices = {
  FetchAllFtp,
  FetchAllMode,
FetchAllType,
  AddNewFtp,
  UpdateFtpById,
  FetchFtpsite,

}