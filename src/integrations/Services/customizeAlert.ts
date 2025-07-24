import { baseUrl,Datacollect } from './baseUrl';
import type {
  CustomizeAlertUpdateDTO,
  CustomizeAlertDTO,
} from '@/modal/AlertDto';
import {
  CustomizeAlertSaveSchema,
  CustomizeAlertUpdateSchema,
} from '@/Validation/Schema/Alertshema';
import { Validator } from '@/Validation/Schema/ValidatorData';

export enum CustomizeAlertQuery {
  GET_ALL_CUSTOMIZE_ALERT= 'getCustomizeAlert',
    GET_ALL_EQUIOPMENT_TYPE_LIST= 'getAllCustomizeAlertType',
    GET_ALL_PARAMETER="getParameter"
 
}
interface datalogger{
  dataloggerId:string
}

enum CustomizeAlertEndpoints {
  getCustomizeAlert = import.meta.env.VITE_CUTOMIZE_ALERT_GETALL,
  updateCustomizeAlert = import.meta.env.VITE_CUTOMIZE_CustomizeAlert_UPDATE,
  addCustomizeAlert = import.meta.env.VITE_CUTOMIZE_CustomizeAlert_ADD,
  getAllCustomizeAlertType = import.meta.env.VITE_CustomizeAlert_TYPE_LIST,
  getParameter=import.meta.env.VITE_GET_PARAMS_USING_DATALOGGERID
}
const id = sessionStorage.getItem("userId");

export const FetchAllCustomizeAlerts = async () => {
  try {
    const response = await Datacollect.get(`${CustomizeAlertEndpoints.getCustomizeAlert}=${id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching CustomizeAlerts:', error.message);
    throw error;
  }
};
export const UpdateCustomizeAlertById = async (data: {
  CustomizeAlertId: string;
  CustomizeAlert: CustomizeAlertUpdateDTO;
}) => {
  try {
    const parsedData = Validator.parse(CustomizeAlertUpdateSchema, data.CustomizeAlert);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${CustomizeAlertEndpoints.updateCustomizeAlert}/${data.CustomizeAlertId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating CustomizeAlert:', error.message);
    throw error;
  }
};


export const AddNewCustomizeAlert = async (data: { CustomizeAlert: CustomizeAlertDTO}) => {
  try {
    const parsedData = Validator.parse(CustomizeAlertSaveSchema, data.CustomizeAlert);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    console.log(parsedData.data);
    
    const response = await baseUrl.post(
      `${CustomizeAlertEndpoints.addCustomizeAlert}`,
      [parsedData.data],
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};
// const getparams = async (payload: {
//   dataloggerId: Array<number>
// }): Promise<Array<datalogger> | null> => {
//   try {
//     const response = await baseUrl.post(
//       `${CustomizeAlertEndpoints.getParameter}`,
//       payload,
//     )
//     return response.data
//   } catch (error: any) {
//     throw new Error(
//       error.response?.data?.message ||
//         'Failed to fetch params using datalogger id',
//     )
//   }
// }
export const getParams = async (data: { datalogger: any }) => {
  try {
    const response = await baseUrl.post(
      `${CustomizeAlertEndpoints.getParameter}`,
      data.datalogger
    );
    console.log(response);
    console.log(response.data);
    
    
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};


export const customerServices = {
  FetchAllCustomizeAlerts,
  AddNewCustomizeAlert,
  UpdateCustomizeAlertById,
  getParams
  
};