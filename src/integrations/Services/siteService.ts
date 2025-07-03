import { baseUrl } from './baseUrl';

import {
  SiteSaveSchema,
  SiteUpdateSchema,
  

} from '@/Validation/Schema/Siteschema';
import type {
  SiteDTOType,
  SiteUpdateDTOType,
} from '@/Validation/Schema/Siteschema';
import { Validator } from '@/Validation/Schema/ValidatorData';

export enum SiteQuery {
  GET_ALL_SITE = 'getAllSite',
  GET_Site_BY_ID = 'getSiteById',
}
enum SiteEndpoints {
  getAllSite = import.meta.env.VITE_GETALL_SITE_CONFIGURATION,
  getSiteId = import.meta.env.VITE_GET_Site_BY_ID,
  deleteSite = import.meta.env.VITE_DELETE_Site_BY_ID,
  updateSite = import.meta.env.VITE_UPDATE_WAREHOUES_BY_ID,
  addSite = import.meta.env.VITE_ADD_Site,

}
const id =2
export const FetchAllSites = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllSite}/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message);
    throw error;
  }
};
export const FetchSiteOrderById = async (data: { SiteId: string }) => {
  try {
    const response = await baseUrl.get(
      `${SiteEndpoints.getSiteId}/${data.SiteId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site by id:', error.message);
    throw error;
  }
};
export const UpdateSiteById = async (data: {
  
  
  SiteId: string;
  Site: SiteUpdateDTOType;
}) => {
 
  
  
  try {
    const parsedData = Validator.parse(SiteUpdateSchema, data.Site);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.put(
      `${SiteEndpoints.updateSite}/${data.SiteId}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error updating Site:', error.message);
    throw error;
  }
};

export const AddNewSite = async (data: { Site: SiteDTOType}) => {
  try {
    const parsedData = Validator.parse(SiteSaveSchema, data.Site);
    if (!parsedData.success) {
      throw new Error(parsedData.error);
    }
    const response = await baseUrl.post(
      `${SiteEndpoints.addSite}`,
      parsedData.data,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};
export const DeleteSiteById = async (data: { SiteId: string }) => {
  try {
    const response = await baseUrl.delete(
      `${SiteEndpoints.deleteSite}/${data.SiteId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error deleting Site:', error.message);
    throw error;
  }
};

export const siteServices = {
  FetchAllSites,
  FetchSiteOrderById,
  AddNewSite,
  UpdateSiteById,
  DeleteSiteById,

};