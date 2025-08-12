import { baseUrl,enerparc } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData'
import {
  DefmasterSaveSchema,
  DefmasterUpdateSchema,
} from '@/Validation/Schema/Defmasterschema'
import type {DefmasterDTO, DefmasterUpdateDTO } from '@/modal/defmasterDTO';

export enum DefmasterQuery {
  GET_ALL_DEFMASTER_LIST = 'getAllDefmasterlist',
  GET_ALL_MASTER_LIST = 'getAllMasterList',
   GET_ALL_EQUIPMENT_MAKE = 'getEquipmentmake',


}

// API Endpoints
const DefmasterEndpoints = {
  getAllMasterList: import.meta.env.VITE_GET_ALL_DEF_MASTER_LIST,

  getEquipmentmake: import.meta.env.VITE_EQUIPMENT_MAKE,
  createDefmasterSave: import.meta.env.VITE_GET_ALL_DEF_MASTER_SAVE,
  updateDefmasterSave: import.meta.env.VITE_GET_ALL_DEF_MASTER_UPDATE,
  getfilepath: import.meta.env.VITE_Defmaster_FILE_PATH,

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
export const FetchAllgetfilapath = async (DefmasterId:any) => {
  try {
    const response = await baseUrl.get(`${DefmasterEndpoints.getfilepath}/${DefmasterId}`);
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

export const DefmasterService = {

  AddNewDefmaster,
  UpdateDefmasterById,
  FetchAllEquipmentMake,
  FetchAllgetfilapath,
  FetchAllmasterloggerlist

};
