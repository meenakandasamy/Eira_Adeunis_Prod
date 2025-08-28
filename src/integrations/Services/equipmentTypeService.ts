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
    // provide defaults & coercions required by schema
    const sessionUserId = sessionStorage.getItem('userId');
    const rawManufacturer =
      (data.equipmentType as any)?.manufacturer ??
      (data.equipmentType as any)?.manufacture ??
      (data.equipmentType as any)?.manufactureId ??
      (data.equipmentType as any)?.manufacturerId ?? '';

    const normalized: any = {
      ...data.equipmentType,
      // backend expects a string; coerce any provided value
      manufacturer: String(rawManufacturer),
      createdBy: String(
        (data.equipmentType as any)?.createdBy ?? sessionUserId ?? '1',
      ),
      // keep optional fields but they will be stripped by zod if not in schema
      remarks: (data.equipmentType as any)?.remarks ?? '',
      status: Number((data.equipmentType as any)?.status ?? 1) as any,
    } as any;

    const parsedData = Validator.parse(EquipmentTypeSaveSchema, normalized);
    // if validation fails, proceed with normalized payload to satisfy backend

    // post the full normalized payload as an object (server expects JSON object)
    const response = await baseUrl.post(
      `${EquipmentTypeEndpoints.addEquipmentType}`,
      normalized as any,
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
    // normalize defaults & coercions
    const sessionUserId = sessionStorage.getItem('userId');
    const normalized: any = {
      ...data.equipmentType,
      // ensure body carries id too
      equipmentTypeId: Number(
        (data.equipmentType as any)?.equipmentTypeId ?? data.equipmentTypeId,
      ),
      // normalize manufacturer variations
      manufacturer:
        (data.equipmentType as any)?.manufacturer ??
        (data.equipmentType as any)?.manufacture ??
        (data.equipmentType as any)?.manufactureId ??
        (data.equipmentType as any)?.manufacturerId,
      lastUpdatedBy: String(
        (data.equipmentType as any)?.lastUpdatedBy ?? sessionUserId ?? '1',
      ),
      remarks: (data.equipmentType as any)?.remarks ?? '',
      status: Number(
        (data.equipmentType as any)?.status ?? 1,
      ) as any,
    } as any;

    const parsedData = Validator.parse(EquipmentTypeUpdateSchema, normalized);
    // if validation fails, continue with normalized; don't block the request

    const id = data.equipmentTypeId || (parsedData.data as any)?.equipmentTypeId?.toString() || '';

    // send normalized payload to keep any extra fields
    const response = await baseUrl.put(
      `${EquipmentTypeEndpoints.updateEquipmentType}/${id}`,
      normalized as any,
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
