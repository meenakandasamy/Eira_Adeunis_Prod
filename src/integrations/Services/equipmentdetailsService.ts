import { baseUrl } from './baseUrl';
import type {
  EquipmentdetailsUpdateDTO,
  EquipmentdetailsDTO,
} from '@/modal/equipmentdetailsDTO';
import {
  EquipmentdetailsSaveSchema,
  EquipmentdetailsUpdateSchema,
 
 
} from '@/Validation/Schema/Equipmentdetailsshema';
import { Validator } from '@/Validation/Schema/ValidatorData';
import { number } from 'zod';

export enum EquipmentdetailsQuery {
  GET_ALL_EQUIOPMENT_DETAILS= 'getAllEquipmentdetails',
    GET_ALL_EQUIOPMENT_TYPE_LIST= 'getAllEquipmentType'
 
}
enum EquipmentdetailsEndpoints {
  getAllEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DEATILS,
  updateEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DETAILS_UPDATE,
  addEquipmentdetails = import.meta.env.VITE_GETALL_EQUIPMENT_DETAILS_ADD,
  getAllEquipmentType = import.meta.env.VITE_EQUIPMENT_TYPE_LIST,
  

}

export const FetchAllEquipmentdetailss = async (SiteId:string|number) => {
  try {
    const response = await baseUrl.get(`${EquipmentdetailsEndpoints.getAllEquipmentdetails}/${SiteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message);
    throw error;
  }
};
export const FetchAllEquipmentType = async (SiteId:string|number) => {
  try {
    const response = await baseUrl.get(`${EquipmentdetailsEndpoints.getAllEquipmentType}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message);
    throw error;
  }
};



export const UpdateEquipmentdetailsById = async (data: {
  
  
  EquipmentdetailsId: string;
  Equipmentdetails: EquipmentdetailsUpdateDTO;
}) => {
 
  
  
  try {
    const parsedData = Validator.parse(EquipmentdetailsUpdateSchema, data.Equipmentdetails);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${EquipmentdetailsEndpoints.updateEquipmentdetails}/${data.EquipmentdetailsId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Equipmentdetails:', error.message);
    throw error;
  }
};


export const AddNewEquipmentdetails = async (data: { equipmentDetails: EquipmentdetailsDTO}) => {
  console.log(data,"equipmentDetails");
  
  try {
    const parsedData = Validator.parse(EquipmentdetailsSaveSchema, data.equipmentDetails);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    console.log(parsedData.data);
    
    const response = await baseUrl.post(
      `${EquipmentdetailsEndpoints.addEquipmentdetails}`,
      [parsedData.data],
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};


export const customerServices = {
  FetchAllEquipmentdetailss,

  AddNewEquipmentdetails,
  UpdateEquipmentdetailsById,
  FetchAllEquipmentType,



};