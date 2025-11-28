
import { baseUrl } from './baseUrl';
import type {
  EquipmentconfigUpdateDTOType,
} from '@/Validation/Schema/Equipmentconfigshema';
import {EquipmentconfigUpdateSchema}from '@/Validation/Schema/Equipmentconfigshema'
import { Validator } from '@/Validation/Schema/ValidatorData';
export enum EquipmentConfigQuery {
  GET_ALL_SITE_LIST = 'getAllSiteListByUserId',
  GET_EQUIPMENT_BY_SITE_ID = 'getEquipmentList',
  GET_ALL_STATUS_LIST = 'getAllStatusList',
    GET_ALL_EQUIOPMENT_DETAILS= 'getAllEquipmentdetails',
     GET_DATALOGGER_LIST_BY_SITE_ID = 'getDataloggerListBySiteId',
  GET_STATUS_LIST_BY_COMPANY_ID = 'getStatusListByCompanyId',
  GET_STATUS_LIST_BY_CUSTOMERID='getStatusListByCustomerId'

}

// ✅ API endpoints pulled from environment
const EquipmentConfigEndpoints = {
  getAllSiteList: import.meta.env.VITE_SITE_LIST_BASE_USERID,
  getEquipmentList: import.meta.env.VITE_GET_EQUIPMENT_LIST,
  getStatusList: import.meta.env.VITE_STATUS_LIST,
  updateEquipment: import.meta.env.VITE_EQUIPMENT_CONFIG_UPDATE,
    getAllEquipmentdetails : import.meta.env.VITE_GETALL_EQUIPMENT_DEATILS,
    getDataloggerListBySiteId: import.meta.env.VITE_GET_DATALOGGER_LIST_BY_SITEID,
  getStatusListByCompanyId: import.meta.env.VITE_GET_STATUS_MASTER_BY_COMPANYID,
    getStatusListByCustomerId: import.meta.env.VITE_GET_STATUS_MASTER_BY_CUSTOMERID
};
export const FetchAllEquipmentdetailss = async (SiteId:string|number) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getAllEquipmentdetails}/${SiteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message);
    throw error;
  }
};
export const FetchAllSitesByUserId = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getAllSiteList}/${userId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching site list:', error.message);
    throw error;
  }
};
// ✅ Fetch datalogger list by siteId
export const FetchDataLoggerListBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getDataloggerListBySiteId}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching datalogger list:', error.message);
    throw error;
  }
}

// ✅ Fetch status list by companyId
export const FetchStatusListByCompanyId = async (Id:any) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getStatusListByCompanyId}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching status list by companyId:', error.message);
    throw error;
  }
}
export const FetchStatusListBycustomerId = async (Id:any) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getStatusListByCustomerId}/${Id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching status list by companyId:', error.message);
    throw error;
  }
}

// ✅ Fetch all equipment by siteId
export const FetchAllEquipmentsBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getEquipmentList}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching equipment list:', error.message);
    throw error;
  }
};

// ✅ Fetch all status values
export const FetchAllStatusValues = async () => {
  try {
    const response = await baseUrl.get(EquipmentConfigEndpoints.getStatusList);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching status list:', error.message);
    throw error;
  }
};

export const UpdateEquipmentConfig = async ({
  EquipmentId,
  Equipmentconfig,
}: {
  EquipmentId: string;
  Equipmentconfig: EquipmentconfigUpdateDTOType;
}) => {
  try {
    const response = await baseUrl.put(
      `${EquipmentConfigEndpoints.updateEquipment}/${EquipmentId}`,
      Equipmentconfig
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating equipment configuration:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Validation failed');
  }
};
export const UpdateEquipmentdetailsById = async (data: {
  EquipmentId: string;
  Equipmentconfig: EquipmentconfigUpdateDTOType;
}) => {
  try {
    const parsedData = Validator.parse(EquipmentconfigUpdateSchema, data.Equipmentdetails);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${EquipmentConfigEndpoints.updateEquipment}/${data.EquipmentId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Equipmentdetails:', error.message);
    throw error;
  }
};
export const equipmentConfigService = {
  FetchAllSitesByUserId,
  FetchAllEquipmentsBySiteId,
  FetchAllStatusValues,
  UpdateEquipmentConfig,
  FetchAllEquipmentdetailss,
  FetchDataLoggerListBySiteId,       // ✅ new
  FetchStatusListByCompanyId ,
  FetchStatusListBycustomerId
};