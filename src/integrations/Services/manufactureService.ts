import { baseUrl } from './baseUrl';

export enum EquipmentMakeQuery {
  GET_ALL_EQUIPMENT_MAKE = 'getAllEquipmentMake',
  GET_ALL_CATEGORY_LIST = 'getAllCategoryList',
  CREATE_EQUIPMENT_MAKE = 'createEquipmentMake',
  UPDATE_EQUIPMENT_MAKE = 'updateEquipmentMake',
}

// API Endpoints
const EquipmentMakeEndpoints = {
  getAllEquipmentMake: import.meta.env.VITE_GET_ALL_EQUIPMENT_MAKE,
  getAllCategoryList: import.meta.env.VITE_GET_ALL_CATEGORY_LIST,
  createEquipmentMake: import.meta.env.VITE_CREATE_EQUIPMENT_MAKE,
  updateEquipmentMake: import.meta.env.VITE_UPDATE_EQUIPMENT_MAKE,
};

// Fetch all Equipment Makes
export const FetchAllEquipmentMake = async () => {
  try {
    const response = await baseUrl.get(EquipmentMakeEndpoints.getAllEquipmentMake);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipment Make:', error.message);
    throw error;
  }
};

// Fetch all Category List
export const FetchAllCategoryList = async () => {
  try {
    const response = await baseUrl.get(EquipmentMakeEndpoints.getAllCategoryList);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Category List:', error.message);
    throw error;
  }
};

// Add New Equipment Make
export const AddNewEquipmentMake = async (data: { equipmentMakeName: string; equipmentCategoryIds: number[] }) => {
  try {
    const response = await baseUrl.post(EquipmentMakeEndpoints.createEquipmentMake, data);
    return response.data;
  } catch (error: any) {
    console.error('Error adding Equipment Make:', error.message);
    throw error;
  }
};

// Update Equipment Make
export const UpdateEquipmentMake = async (data: { equipmentMakeId: number; equipmentMakeName: string; equipmentCategoryIds: number[] }) => {
  try {
    const response = await baseUrl.put(
      `${EquipmentMakeEndpoints.updateEquipmentMake}/${data.equipmentMakeId}`,
      data
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Equipment Make:', error.message);
    throw error;
  }
};

export const equipmentMakeService = {
  FetchAllEquipmentMake,
  FetchAllCategoryList,
  AddNewEquipmentMake,
  UpdateEquipmentMake,
};
