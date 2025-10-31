import { baseUrl, enerparc, FTPurl } from './baseUrl'
import { Validator } from '@/Validation/Schema/ValidatorData'
import {
  DataloggerSaveSchema,
  DataloggerUpdateSchema,
  ParameterMappingSaveSchema,
  ParameterMappingUpdateSchema,
} from '@/Validation/Schema/Dataloggerschema'
import type {
  DataloggerDTO,
  DataloggerUpdateDTO,
  ParameterMappingDTO,
  ParameterMappingUpdateDTO,
} from '@/modal/DataloggerDTO'
import { Import } from 'lucide-react'
export enum DataloggerQuery {
  GET_ALL_DATALOGGER_LIST = 'getAlldataloggerlist',
  GET_ALL_DATALOGGER = 'getAllgetall',
  GET_ALL_EQUIPMENT_MAKE = 'getEquipmentmake',
  GET_ALL_FILE_PATH = 'getfilepath',
  CREATE_DATALOGGER_SAVE = 'createdataloggerSave',
  UPDATE_DATALOGGER_UPDATE = 'updatedataloggerSave',
  GET_ALL_PARAMETER = 'getparameter',
  GET_ALL_STANDARD_PARAMETER = 'getstdparameter',
  GET_ALL_EQUIPMENT_MAKE_PARAMETERLIS = 'getmakeparameter',
  GET_MAPPING_PARAMETER = 'getmappingparameter',
  GET_DEF_PARAMETER_MAPPING = 'getdefparameter',
  GET_FILES_BY_DIRECTORY = 'getFilePathByDirectory',
}

// API Endpoints
const DataloggerEndpoints = {
  getAlldataloggerlist: import.meta.env.VITE_DATALOGGER_LIST_GET_ALL,
  getAllgetall: import.meta.env.VITE_DATALOGGER_GET_ALL,
  getEquipmentmake: import.meta.env.VITE_EQUIPMENT_MAKE,
  createdataloggerSave: import.meta.env.VITE_DATALOGGER_SAVE,
  updatedataloggerSave: import.meta.env.VITE_DATALOGGER_UPDATE,
  getfilepath: import.meta.env.VITE_DATALOGGER_FILE_PATH,
  getFilePathByDirectory: import.meta.env.VITE_FILE_PATH_BY_DIRECTORY,
  getFileContentByDirectory: import.meta.env
    .VITE_READ_FILE_CONTENT_BY_DIRECTORY,
  getparameter: import.meta.env.VITE_DATALOGGER_STANDARD_PARAMETER,
  getmakeparameter: import.meta.env.VITE_EQUIPMENT_MAKE_PARAMETER,
  getstdparameter: import.meta.env.VITE_STANDARD_PARAMETER_GETALL,
  adddataloggerMapping: import.meta.env.VITE_PARAMETER_MAPPING_SAVE,
  UpdateParameterMapping: import.meta.env.VITE_PARAMETER_MAPPING_UPDATE,
  getMappingparameter: import.meta.env.VITE_DATALOGGER_MAPPING_GET,
  getdefparameter: import.meta.env.VITE_DATALOGGER_MAPPING_GET,
}

export const FetchAlldataloggerlist = async (siteId: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getAlldataloggerlist}/${siteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message)
    throw error
  }
}
export const FetchAllMappingoggerlist = async (Id: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getMappingparameter}/${Id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message)
    throw error
  }
}

export const FetchAllStandard = async () => {
  try {
    const response = await baseUrl.get(`${DataloggerEndpoints.getstdparameter}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message)
    throw error
  }
}
export const FetchAllgetfilapath = async (dataLoggerId: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getfilepath}/${dataLoggerId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message)
    throw error
  }
}
export const FetchFilePathByDirectory = async (directory: string) => {
  try {
    const response = await FTPurl.get(
      `${DataloggerEndpoints.getFilePathByDirectory}/${directory}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching directory file path:', error.message)
    throw error
  }
}
export const FetchFileContentByDirectory = async (directory: string) => {
  try {
    const response = await FTPurl.get(
      `${DataloggerEndpoints.getFileContentByDirectory}/${directory}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching directory file content:', error.message)
    throw error
  }
}
export const FetchAllparameter = async (siteId: any, dataLoggerId: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getparameter}/${siteId}/${dataLoggerId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message)
    throw error
  }
}

export const FetchAllmakeparameter = async (makeId: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getmakeparameter}/${makeId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message)
    throw error
  }
}

export const FetchAllgetAll = async (siteId: any) => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getAllgetall}/${siteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message)
    throw error
  }
}

export const FetchAllEquipmentMake = async () => {
  try {
    const response = await baseUrl.get(
      `${DataloggerEndpoints.getEquipmentmake}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message)
    throw error
  }
}
export const AddNewDatalogger = async (data: { datalogger: DataloggerDTO }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(DataloggerSaveSchema, data.datalogger)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${DataloggerEndpoints.createdataloggerSave}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Reports:', error.message)
    throw error
  }
}
export const AddNewDataloggerMapping = async (data: {
  datalogger: ParameterMappingDTO
}) => {
  console.log(data, 'data')

  try {
    const parsedData = Validator.parse(
      ParameterMappingSaveSchema,
      data.datalogger,
    )
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${DataloggerEndpoints.adddataloggerMapping}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Reports:', error.message)
    throw error
  }
}
export const UpdateDataloggerById = async (data: {
  dataLoggerId: string
  dataLogger: DataloggerUpdateDTO
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(DataloggerUpdateSchema, data.dataLogger)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${DataloggerEndpoints.updatedataloggerSave}/${data.dataLoggerId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}

export const UpdateDataloggerMapppingById = async (data: {
  dataLogger: ParameterMappingUpdateDTO
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(
      ParameterMappingUpdateSchema,
      data.dataLogger,
    )
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${DataloggerEndpoints.UpdateParameterMapping}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}
export const dataloggerService = {
  FetchAllgetAll,
  FetchAlldataloggerlist,
  AddNewDatalogger,
  UpdateDataloggerById,
  FetchAllEquipmentMake,
  FetchAllgetfilapath,
  FetchAllStandard,
  FetchAllparameter,
  FetchAllmakeparameter,
  FetchAllMappingoggerlist,
  FetchFilePathByDirectory,
  FetchFileContentByDirectory,
}
