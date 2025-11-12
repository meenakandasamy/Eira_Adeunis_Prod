import { baseUrl,enerparc,FTPurl } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData'
import {
  DefmasterSaveSchema,
  DefmasterUpdateSchema,
  ParameterMappingSaveSchema,
  ParameterMappingUpdateSchema
} from '@/Validation/Schema/Defmasterschema'
import type {DefmasterDTO, DefmasterUpdateDTO,ParameterMappingDTO,ParameterMappingUpdateDTO } from '@/modal/defmasterDTO';

export enum DefmasterQuery {
  GET_ALL_DEFMASTER_LIST = 'getAllDefmasterlist',
  GET_ALL_MASTER_LIST = 'getAllMasterList',
   GET_ALL_EQUIPMENT_MAKE = 'getEquipmentmake',
      GET_ALL_MASTER_LOGGER_DROPDOWN = 'getmasterlogger',
      GET_ALL_DROPDOWN_STDPARAMETER='getstdparameter',
  GET_MAPPING_PARAMETER='getmappingparameter',
  GET_FILE_PATH='getfilepath',
    GET_FILE_DIRECTORY='getfiledirectopry'

}

// API Endpoints
const DefmasterEndpoints = {
  getAllMasterList: import.meta.env.VITE_GET_ALL_DEF_MASTER_LIST,
getmasterlogger:import.meta.env.VITE_MASTER_LOGGER_DROPDOWN,
  getEquipmentmake: import.meta.env.VITE_EQUIPMENT_MAKE,
  createDefmasterSave: import.meta.env.VITE_GET_ALL_DEF_MASTER_SAVE,
  createdataloggermapping:import.meta.env.VITE_DATALOGGER_MAPPING_SAVE,
   updatedataloggermapping:import.meta.env.VITE_DATALOGGER_MAPPING_UPDATE,
  updateDefmasterSave: import.meta.env.VITE_GET_ALL_DEF_MASTER_UPDATE,
  getfilepath: import.meta.env.VITE_DEF_FILE_PATH,
  getstdparameter:import.meta.env.VITE_STANDARD_PARAMETER_GETALL,
  getMappingparameter:import.meta.env.VITE_DATALOGGER_MAPPING_GET,
  getfiledirectopry:import.meta.env.VITE_DEF_DIRECTORY_PATH

};


export const FetchAllmasterloggerlist = async () => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getAllMasterList}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};
export const FetchAllMappingoggerlist = async (Id:any) => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getMappingparameter}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};
export const Fetchmasterloggerdropdown = async () => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getmasterlogger}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};
export const FetchAllgetfilapath = async (directory:any) => {
  try {
    const response = await FTPurl.get(`${DefmasterEndpoints.getfilepath}${directory}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};
export const FetchAllgetfiledirectory = async (filepath: any, directory: any) => {
  try {
    const cleanFilePath = String(filepath).trim();
    const cleanDirectory = String(directory).trim();

    const response = await FTPurl.get(
      `${DefmasterEndpoints.getfiledirectopry}${cleanFilePath}&fileName=${cleanDirectory}`
    );

    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};




export const FetchAllEquipmentMake = async () => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getEquipmentmake}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};
export const FetchAllFile = async () => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getEquipmentmake}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};
export const AddNewDefmaster = async (data: { defmaster: DefmasterDTO }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(DefmasterSaveSchema, data.defmaster)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${DefmasterEndpoints.createDefmasterSave}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Reports:', error.message)
    throw error
  }
}
export const AddNewDataloggerMapping = async (data: { datalogger: ParameterMappingDTO }) => {
  console.log(data.datalogger)

  try {
    const parsedData = Validator.parse(ParameterMappingSaveSchema, data.datalogger)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${DefmasterEndpoints.createdataloggermapping}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Reports:', error.message)
    throw error
  }
}
export const UpdateParameterMapping = async (data: {

  dataLogger: ParameterMappingUpdateDTO
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(ParameterMappingUpdateSchema, data.dataLogger)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${DefmasterEndpoints.updatedataloggermapping}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}
export const UpdateDefmasterById = async (data: {
  defMasterId: string
  defMaster: DefmasterUpdateDTO
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(DefmasterUpdateSchema, data.defMaster)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${DefmasterEndpoints.updateDefmasterSave}/${data.defMasterId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Reports:', error.message)
    throw error
  }
}
export const FetchAllStandard = async () => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getstdparameter}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};

export const DefmasterService = {

  AddNewDefmaster,
  UpdateDefmasterById,
  FetchAllEquipmentMake,
  FetchAllgetfilapath,
  FetchAllmasterloggerlist,
  FetchAllMappingoggerlist,
  Fetchmasterloggerdropdown,
  FetchAllStandard,
  FetchAllgetfiledirectory

};
