import { baseUrl } from './baseUrl';
import { ZodError } from "zod";

import type {
  EquipmentdetailsDTO,
  EquipmentdetailsUpdateDTO,
} from '@/modal/equipmentdetailsDTO';
import {
  EquipmentdetailsSaveSchema,
  EquipmentdetailsUpdateSchema,
} from '@/Validation/Schema/Equipmentdetailsshema';
import { Validator } from '@/Validation/Schema/ValidatorData';

export enum EquipmentdetailsQuery {
  GET_ALL_EQUIOPMENT_DETAILS = 'getAllEquipmentdetails',
  GET_ALL_EQUIOPMENT_TYPE_LIST = 'getAllEquipmentType',
  GET_ALL_UNIT_LIST = 'getAllUnitList',
}

enum EquipmentdetailsEndpoints {
  getAllEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DEATILS,
  updateEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DETAILS_UPDATE,
  addEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DETAILS_ADD,
  getAllEquipmentType = import.meta.env.VITE_EQUIPMENT_TYPE_LIST,
  getAllUnits = import.meta.env.VITE_UNITLIST_GETALL,
}

export const FetchAllEquipmentdetailss = async (siteId: string | number) => {
  const res = await baseUrl.get(`${EquipmentdetailsEndpoints.getAllEquipmentdetails}/${siteId}`);
  return res.data;
};

export const FetchAllEquipmentType = async () => {
  const res = await baseUrl.get(`${EquipmentdetailsEndpoints.getAllEquipmentType}`);         
  return res.data;
};

export const FetchAllUnits = async () => {
  const res = await baseUrl.get(`${EquipmentdetailsEndpoints.getAllUnits}`);
  return res.data;
};

export const AddNewEquipmentdetails = async (data: { equipmentDetails: EquipmentdetailsDTO }) => {
  console.log(data, 'equipmentDetaqmqmqmils');
  const parsedData = Validator.parse(EquipmentdetailsSaveSchema, data.equipmentDetails);
  if (!parsedData.success) throw new Error(JSON.stringify(parsedData.error));

  const response = await baseUrl.post(
    `${EquipmentdetailsEndpoints.addEquipmentdetails}`,
    [parsedData.data], // must be in array
  );
  return response.data;
};

export const UpdateEquipmentdetailsById = async (data: {
  EquipmentdetailsId: string
  Equipmentdetails: EquipmentdetailsUpdateDTO
}) => {
  console.log('🟡 Final payload before validation:', data.Equipmentdetails)

  try {
    const parsedData = Validator.parse(EquipmentdetailsUpdateSchema, data.Equipmentdetails)

    if (!parsedData.success) {
      console.error('❌ Equipment Validation Error:', parsedData.error)
      throw new Error('Validation failed')
    }

    const response = await baseUrl.put(
      `${EquipmentdetailsEndpoints.updateEquipmentdetails}/${data.EquipmentdetailsId}`,
      parsedData.data,
    )

    return response.data
  } catch (error: any) {
    console.error('❌ Failed to update Equipment:', error.message || error)
    throw error
  }
}

export const EquipmentService = {
  FetchAllEquipmentdetailss,
  FetchAllEquipmentType,
  FetchAllUnits,
  AddNewEquipmentdetails,
  UpdateEquipmentdetailsById,
};

