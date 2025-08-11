import { baseUrl,enerparc } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData'
import {
  DataloggerSaveSchema,
  DataloggerUpdateSchema,
} from '@/Validation/Schema/Dataloggerschema'
import type {DataloggerDTO, DataloggerUpdateDTO } from '@/modal/DataloggerDTO';
export enum DataloggerQuery {
  GET_ALL_DATALOGGER_LIST = 'getAlldataloggerlist',
  GET_ALL_DATALOGGER = 'getAllgetall',
   GET_ALL_EQUIPMENT_MAKE = 'getEquipmentmake',
  CREATE_DATALOGGER_SAVE = 'createdataloggerSave',
  UPDATE_DATALOGGER_UPDATE = 'updatedataloggerSave',

}

// API Endpoints
const DataloggerEndpoints = {
  getAlldataloggerlist: import.meta.env.VITE_DATALOGGER_LIST_GET_ALL,
  getAllgetall: import.meta.env.VITE_DATALOGGER_GET_ALL,
  getEquipmentmake: import.meta.env.VITE_GET_ALL_CATEGORY_LIST,
  createdataloggerSave: import.meta.env.VITE_DATALOGGER_SAVE,
  updatedataloggerSave: import.meta.env.VITE_DATALOGGER_UPDATE,
};

// Fetch all Equipment Makes
export const FetchAlldataloggerlist = async (siteId:any) => {
  try {
    const response = await baseUrl.get(`${DataloggerEndpoints.getAlldataloggerlist}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};

// Fetch all Category List
export const FetchAllgetAll = async (siteId:any) => {
  try {
    const response = await baseUrl.get(`${DataloggerEndpoints.getAllgetall}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};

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

export const dataloggerService = {
  FetchAllgetAll,
  FetchAlldataloggerlist,
  AddNewDatalogger,
  UpdateDataloggerById,
};
