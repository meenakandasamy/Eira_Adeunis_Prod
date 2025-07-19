
import { baseUrl } from './baseUrl';
import { Validator } from '@/Validation/Schema/ValidatorData';
import {
ErrorSaveSchema ,
 ErrorUpdateSchema

 
 
} from '@/Validation/Schema/ErrorcodeShema';
import type { ErrorCodeSaveDTO,ErrorcodeupdateDTO } from '@/Validation/Schema/ErrorcodeShema';
export enum ErrorCodeQuery {
  GET_ALL_ERROR_CODES = 'getAllErrorCodesByCustomerId',
  GET_ALL_CATEGORIES = 'getAllCategoryListByCustomerId',
  GET_ALL_EQUIPMENT_TYPES = 'getAllEquipmentTypeList',
    GET_ALL_ERROR_STATUS_LIST = 'getAllErrorStatusList', // ✅ Add this
    ADD_ERROR_CODE = 'addErrorCode',
     GET_ERROR_CODES_BY_EQUIP_TYPE = 'getErrorCodesByEquipType',

}

enum ErrorCodeEndpoints {
  getAllErrorCodesByCustomerId = import.meta.env.VITE_GET_ALL_CUSTOMERS_BY_COMPANY_ID,
  getAllCategoryListByCustomerId = import.meta.env.VITE_GET_ALL_CATEGORY_BY_CUSTOMER_ID,
  getAllEquipmentTypeList = import.meta.env.VITE_GET_ALL_EQUIPMENT_TYPE_LIST,
    getAllErrorStatusList = import.meta.env.VITE_GET_ALL_STATUS_LIST, 
      addErrorCode = import.meta.env.VITE_ADD_ERROR_CODE, // ✅ NEW
      updateErrorDetail=import.meta.env.VITE_UPDATE_ERROR_CODE,
        getErrorCodesByEquipType = import.meta.env.VITE_GET_ERROR_CODE_BY_EQUIP_TYPE,
 


}

const customerId = 2;

export const FetchAllErrorCodes = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllErrorCodesByCustomerId}/${customerId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching error codes:', error.message);
    throw error;
  }
};
export const FetchErrorCodesByEquipmentType = async (equipmentTypeId: number) => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getErrorCodesByEquipType}/${equipmentTypeId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching error codes by equipment type:', error.message);
    throw error;
  }
};


export const FetchCategoryListByCustomerId = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllCategoryListByCustomerId}/${customerId}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching category list:', error.message);
    throw error;
  }
};


export const FetchAllEquipmentTypeList = async () => {
  try {
    const response = await baseUrl.get(
      `${ErrorCodeEndpoints.getAllEquipmentTypeList}`
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching equipment types:', error.message);
    throw error;
  }
};
export const FetchAllErrorStatusList = async () => {
  try {
    const response = await baseUrl.get(`${ErrorCodeEndpoints.getAllErrorStatusList}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching error status list:', error.message);
    throw error;
  }
};

export const AddErrorCode = async (data: { error: ErrorCodeSaveDTO}) => {
  console.log(data,"equipmentDetails");
  
  try {
    const parsedData = Validator.parse(ErrorSaveSchema, data.error);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    console.log(parsedData.data);
    
    const response = await baseUrl.post(
      `${ErrorCodeEndpoints.addErrorCode}`,
      [parsedData.data],
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};
export const UpdateErrorById = async (data: {
  

  
  ErrorId: Number;
  Errordata: ErrorcodeupdateDTO;
}) => {
 
  console.log(data);
  
  try {
    const parsedData = Validator.parse(ErrorUpdateSchema, data.Errordata);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${ErrorCodeEndpoints.updateErrorDetail}/${data.ErrorId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Equipmentdetails:', error.message);
    throw error;
  }
};

export const errorCodeServices = {
  FetchAllErrorCodes,
  FetchCategoryListByCustomerId,
  FetchAllEquipmentTypeList,
  FetchAllErrorStatusList,
  AddErrorCode,
  FetchErrorCodesByEquipmentType,
  UpdateErrorById
};
