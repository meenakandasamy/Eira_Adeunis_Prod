import { baseUrl } from './baseUrl';
import { ZodError } from 'zod';

import type {
  EquipmentTypeSaveDTO,
  EquipmentTypeUpdateDTO,
} from '@/modal/equipmentTypeDTO';
import {
  EquipmentTypeSaveSchema,
  EquipmentTypeUpdateSchema,
} from '@/Validation/Schema/equipmentTypeSchema';
import { Validator } from '@/Validation/Schema/ValidatorData';

export enum EquipmentTypeQuery {
  GET_ALL_EQUIPMENT_TYPES = 'getAllEquipmentTypes',
  ADD_EQUIPMENT_TYPE = 'addEquipmentType',
  UPDATE_EQUIPMENT_TYPE = 'updateEquipmentType',
  GET_ALL_SECTOR_TYPES = 'getAllSectorTypes',
  GET_CATEGORIES_BY_SECTOR = 'getCategoriesBySector',
  GET_MANUFACTURERS_BY_CATEGORY = 'getManufacturersByCategory',
}

enum EquipmentTypeEndpoints {
  getAllEquipmentTypes = import.meta.env.VITE_FETCH_ALL_EQUIPMENT_TYPE,
  addEquipmentType = import.meta.env.VITE_ADD_EQUIPMENT_TYPE,
  updateEquipmentType = import.meta.env.VITE_UPDATE_EQUIPMENT_TYPE,
  getAllSectorTypes = import.meta.env.VITE_FETCH_ALL_SECTOR_TYPE,
  getCategoriesBySector = import.meta.env.VITE_FETCH_CATEGORY_BY_SECTOR_ID,
  getManufacturersByCategory = import.meta.env.VITE_FETCH_ALL_MANUFACTURERS,
}

/**
 * Fetch All Equipment Types
 */
export const FetchAllEquipmentTypes = async () => {
  const res = await baseUrl.get(`${EquipmentTypeEndpoints.getAllEquipmentTypes}`);
  return res.data;
};

/**
 * Add New Equipment Type
 */
export const AddNewEquipmentType = async (data: { equipmentType: EquipmentTypeSaveDTO }) => {
  try {
    // provide defaults if required
    const normalized: EquipmentTypeSaveDTO = {
      ...data.equipmentType,
      createdBy:
        (data.equipmentType as any)?.createdBy ??
        (Number(sessionStorage.getItem('userId')) || 0),
      remarks: (data.equipmentType as any)?.remarks ?? '',
    } as any;

    const parsedData = Validator.parse(EquipmentTypeSaveSchema, normalized);
    if (!parsedData.success) throw new Error(JSON.stringify(parsedData.error));

    const response = await baseUrl.post(
      `${EquipmentTypeEndpoints.addEquipmentType}`,
      [parsedData.data], // must be array
    );

    return response.data;
  } catch (error: any) {
    console.error('❌ Failed to add Equipment Type:', error.message || error);
    throw error;
  }
};

/**
 * Update Equipment Type
 */
export const UpdateEquipmentTypeById = async (data: {
  equipmentTypeId: number | string;
  equipmentType: EquipmentTypeUpdateDTO;
}) => {
  try {
    // normalize defaults
    const normalized: EquipmentTypeUpdateDTO = {
      ...data.equipmentType,
      remarks: (data.equipmentType as any)?.remarks ?? '',
    } as any;

    const parsedData = Validator.parse(EquipmentTypeUpdateSchema, normalized);

    if (!parsedData.success) {
      console.error('❌ EquipmentType Validation Error:', parsedData.error);
      throw new Error('Validation failed');
    }

    const id = data.equipmentTypeId || (parsedData.data as any)?.equipmentTypeId?.toString() || '';

    const response = await baseUrl.put(
      `${EquipmentTypeEndpoints.updateEquipmentType}/${id}`,
      parsedData.data as any,
    );

    return response.data;
  } catch (error: any) {
    console.error('❌ Failed to update Equipment Type:', error.message || error);
    throw error;
  }
};

/**
 * Dependent Services
 */
export const FetchAllSectorTypes = async () => {
  const res = await baseUrl.get(`${EquipmentTypeEndpoints.getAllSectorTypes}`);
  return res.data;
};

export const FetchCategoryListBySectorTypeId = async (sectorTypeId: string | number) => {
  const res = await baseUrl.get(`${EquipmentTypeEndpoints.getCategoriesBySector}/${sectorTypeId}`);
  return res.data;
};

export const FetchManufacturersByCategoryId = async (categoryId: string | number) => {
  const res = await baseUrl.get(`${EquipmentTypeEndpoints.getManufacturersByCategory}/${categoryId}`);
  return res.data;
};

export const EquipmentTypeService = {
  FetchAllEquipmentTypes,
  AddNewEquipmentType,
  UpdateEquipmentTypeById,
  FetchAllSectorTypes,
  FetchCategoryListBySectorTypeId,
  FetchManufacturersByCategoryId,
};
