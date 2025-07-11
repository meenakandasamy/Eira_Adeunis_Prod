// File: src/integrations/Services/equipmentconfigService.ts

import { baseUrl } from './baseUrl';
import type {
  EquipmentconfigDTOType,
  EquipmentconfigUpdateDTOType,
} from '@/Validation/Schema/Equipmentconfigshema';

export enum EquipmentConfigQuery {
  GET_ALL_SITE_LIST = 'getAllSiteListByUserId',
  GET_EQUIPMENT_BY_SITE_ID = 'getEquipmentListBySiteId',
  GET_ALL_STATUS_LIST = 'getAllStatusList',
    GET_ALL_EQUIOPMENT_DETAILS= 'getAllEquipmentdetails',

}

// ✅ API endpoints pulled from environment
const EquipmentConfigEndpoints = {
  getAllSiteList: import.meta.env.VITE_SITE_LIST_BASE_USERID,
  getEquipmentList: import.meta.env.VITE_EQUIPMENT_LIST_BY_SITEID,
  getStatusList: import.meta.env.VITE_STATUS_LIST,
  updateEquipment: import.meta.env.VITE_EQUIPMENT_UPDATE,
    getAllEquipmentdetails : import.meta.env.VITE_GETALL_EQUIPMENT_DEATILS,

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
// ✅ Fetch all sites by userId
export const FetchAllSitesByUserId = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(`${EquipmentConfigEndpoints.getAllSiteList}/${userId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching site list:', error.message);
    throw error;
  }
};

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


// ✅ PUT: Update equipment
export const UpdateEquipmentConfig = async (payload: EquipmentconfigUpdateDTOType) => {
  try {
    const response = await baseUrl.put(EquipmentConfigEndpoints.updateEquipment, payload);
    return response.data;
  } catch (error: any) {
    console.error('Error updating equipment configuration:', error.message);
    throw error;
  }
};

// ✅ Export service object
export const equipmentConfigService = {
  FetchAllSitesByUserId,
  FetchAllEquipmentsBySiteId,
  FetchAllStatusValues,
  UpdateEquipmentConfig,
  FetchAllEquipmentdetailss
};
