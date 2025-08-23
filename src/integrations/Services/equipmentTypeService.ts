import { baseUrl } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData';
import {
  EquipmentTypeSaveSchema,
  EquipmentTypeUpdateSchema
} from '@/Validation/Schema/equipmentTypeSchema';
import type { EquipmentTypeSaveDTO, EquipmentTypeUpdateDTO } from '@/modal/equipmentTypeDTO';

export enum EquipmentTypeQuery {
  GET_ALL_EQUIPMENT_TYPES = 'getAllEquipmentTypes',
  GET_ALL_EQUIPMENT_TYPES_BY_CUSTOMER = 'getAllEquipmentTypesByCustomer',
  ADD_EQUIPMENT_TYPE = 'addEquipmentType',
  UPDATE_EQUIPMENT_TYPE = 'updateEquipmentType',
  DELETE_EQUIPMENT_TYPE = 'deleteEquipmentType',
}

enum EquipmentTypeEndpoints {
  getAllEquipmentTypes = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST,
  getAllEquipmentTypesByCustomer = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST,
  addEquipmentType = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST, // Using same endpoint for now
  updateEquipmentType = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST, // Using same endpoint for now
  deleteEquipmentType = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST, // Using same endpoint for now
}

const customerId = 2; // Default customer ID

export const FetchAllEquipmentTypes = async () => {
  try {
    const response = await baseUrl.get(EquipmentTypeEndpoints.getAllEquipmentTypes);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching equipment types:', error.message);
    throw error;
  }
};

export const FetchEquipmentTypesByCustomerId = async (customerId: number) => {
  try {
    const response = await baseUrl.get(
      `${EquipmentTypeEndpoints.getAllEquipmentTypesByCustomer}/${customerId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching equipment types by customer:', error.message);
    throw error;
  }
};

export const AddEquipmentType = async (data: { equipmentType: EquipmentTypeSaveDTO }) => {
  try {
    const parsedData = Validator.parse(EquipmentTypeSaveSchema, data.equipmentType);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    
    const response = await baseUrl.post(
      EquipmentTypeEndpoints.addEquipmentType,
      [parsedData.data],
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding equipment type:', error.message);
    throw error;
  }
};

export const UpdateEquipmentType = async (data: {
  equipmentTypeId: number;
  equipmentType: EquipmentTypeUpdateDTO;
}) => {
  try {
    const parsedData = Validator.parse(EquipmentTypeUpdateSchema, data.equipmentType);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    
    const response = await baseUrl.put(
      `${EquipmentTypeEndpoints.updateEquipmentType}/${data.equipmentTypeId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating equipment type:', error.message);
    throw error;
  }
};

export const DeleteEquipmentType = async (equipmentTypeId: number) => {
  try {
    const response = await baseUrl.delete(
      `${EquipmentTypeEndpoints.deleteEquipmentType}/${equipmentTypeId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error deleting equipment type:', error.message);
    throw error;
  }
};

export const equipmentTypeServices = {
  FetchAllEquipmentTypes,
  FetchEquipmentTypesByCustomerId,
  AddEquipmentType,
  UpdateEquipmentType,
  DeleteEquipmentType,
};
