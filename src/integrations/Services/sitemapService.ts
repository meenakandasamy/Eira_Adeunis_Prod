import { baseUrl } from './baseUrl';
import {
  sitemapSaveSchema,

} from '@/Validation/Schema/sitemapshema'
import type {
  SitemapDTOType,
  SitemapUpdateDTOType,
} from '@/Validation/Schema/sitemapshema';
import { Validator } from '@/Validation/Schema/ValidatorData'
export enum SiteMapQuery {
  GET_ALL_SITE_MAP = 'getAllsiteMap',
  GET_ALL_SITE_LIST = 'getAllsiteList',
  CREATE_SITE_MAP = 'createSitemap',
  GET_ALL_USER_LIST='Userlist',
  UPDATE_EQUIPMENT_MAKE = 'updateEquipmentMake',
  GET_CUSTOMER_LIST="getCustomerlist"
}

// API Endpoints
const siteMapEndpoints = {
  getAllsiteMap: import.meta.env.VITE_SITE_MAP_LIST_COMPANYID,
  getAllsiteList: import.meta.env.VITE_SITE_LIST_COMPANYID,
  getAlluserList:import.meta.env.VITE_USER_LIST_COMPANYID,
    getcustomeruserlist:import.meta.env.VITE_USER_LIST_BY_CUSTOMERID,
  getCustomerlist:import.meta.env.VITE_CUSTOMER_LIST_BASE_COMPANYID,
  createSitemap: import.meta.env.VITE_SITE_MAP_POST,
  updateEquipmentMake: import.meta.env.VITE_UPDATE_EQUIPMENT_MAKE,
   DeleteUser: import.meta.env.VITE_USER_DELETE,
};
export const FetchAllSitemap = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${siteMapEndpoints.getAllsiteMap}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site Map:', error.message);
    throw error;
  }
};

export const FetchAllUserList = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${siteMapEndpoints.getAlluserList}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching User List:', error.message);
    throw error;
  }
};
export const FetchuserlistCustomer = async (customerId:number) => {
  try {
    const response = await baseUrl.get(`${siteMapEndpoints.getcustomeruserlist}/${customerId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching User List:', error.message);
    throw error;
  }
};
export const FetchAllcustomerList = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${siteMapEndpoints.getCustomerlist}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Customer List:', error.message);
    throw error;
  }
};
export const FetchAllsiteList = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${siteMapEndpoints.getAllsiteList}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site List:', error.message);
    throw error;
  }
};
export const DeleteUser = async (User:any) => {
  try {
        const userId = User.User.UserId;; 
    const response = await baseUrl.delete(`${siteMapEndpoints.DeleteUser}=${userId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error Delete User:', error.message);
    throw error;
  }
};
export const DeleteUsersite = async (User:any) => {
  try {
        const userId = User.User.UserId;
         const siteId = User.User.siteId; 
    const response = await baseUrl.delete(`${siteMapEndpoints.DeleteUser}=${userId}&siteId=${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fDelete User Site List:', error.message);
    throw error;
  }
};

export const AddNewSiteMap = async (data: { siteMap: SitemapDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(sitemapSaveSchema, data.siteMap)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${siteMapEndpoints.createSitemap}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding status:', error.message)
    throw error
  }
}

export const UpdateEquipmentMake = async (data: { equipmentMakeId: number; equipmentMakeName: string; equipmentCategoryIds: number[] }) => {
  try {
    const response = await baseUrl.put(
      `${siteMapEndpoints.updateEquipmentMake}/${data.equipmentMakeId}`,
      data
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Equipment Make:', error.message);
    throw error;
  }
};

export const siteMapService = {
  FetchAllsiteList,
  FetchAllSitemap,
  AddNewSiteMap,
  UpdateEquipmentMake,
  FetchAllUserList,
  FetchAllcustomerList,
  FetchuserlistCustomer
};
