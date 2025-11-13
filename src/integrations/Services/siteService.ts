import { baseUrl } from './baseUrl'

import {
  SiteSaveSchema,
  SiteUpdateSchema,
} from '@/Validation/Schema/Siteschema'
import type {
  SiteDTOType,
  SiteUpdateDTOType,
} from '@/Validation/Schema/Siteschema'
import { Validator } from '@/Validation/Schema/ValidatorData'

export enum SiteQuery {
  GET_ALL_SITE = 'getAllSite',
  GET_ALL_SITE_TYPE = 'getAllSiteType',
  GET_ALL_SECTOR_TYPE = 'getAllSectorType',
  GET_ALL_TIME_ZONE = 'getAllTimeZone',
  GET_ALL_COUNTRY = 'getAllCountry',
  GET_ALL_STATE = 'getAllState',
GET_ALL_SITELIST='getsiteListcustomer',
  GET_Site_BY_ID = 'getSiteById',
  GET_ALL_CAPACITY_UNITS = 'getAllSiteCapacityUnits',
   GET_ALL_SITEMAP='getAllsiteMap'
}
enum SiteEndpoints {
  getAllcustomerId = import.meta.env.VITE_GETALL_SITE_CONFIGURATION,
    getCompanyById = import.meta.env.VITE_GETALL_SITE_COMPANY_BY_CONFIG,
  getAllSiteType = import.meta.env.VITE_GETALL_SITE_TYPE,
  getAllSectorType = import.meta.env.VITE_GETALL_SITE_SECTOR_TYPE,
  getTimeZone = import.meta.env.VITE_GETALL_SITE_TIME_ZONE,
  getAllCountry = import.meta.env.VITE_GETALL_SITE_COUNTRY_LIST,
  getAllState = import.meta.env.VITE_GETALL_SITE_STATE,
  getSiteId = import.meta.env.VITE_GET_Site_BY_ID,
  deleteSite = import.meta.env.VITE_DELETE_Site_BY_ID,
  updateSite = import.meta.env.VITE_SITE_UPDATE,
  DeleteImage=import.meta.env.VITE_SITE_IMAGE_DELETE,
  addSite = import.meta.env.VITE_SITE_SAVE,
  getsiteListcustomer=import.meta.env.VITE_SITE_LIST_BY_CUSTOMERID,
  getAllSiteCapacityUnits = import.meta.env.VITE_SITE_CAPASITY_UNITS,
   getAllsiteMap= import.meta.env.VITE_SITE_MAP_LIST_COMPANYID,
}
const Id = sessionStorage.getItem("companyId");
export const FetchAllSites = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllcustomerId}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchSitebycompanyId = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getCompanyById}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchSitebycustomerId = async (Id:Number) => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getsiteListcustomer}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllSectorType = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllSectorType}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllSiteType = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllSiteType}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllTimeZone = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getTimeZone}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllUnits = async () => {
  try {
    const response = await baseUrl.get(
      `${SiteEndpoints.getAllSiteCapacityUnits}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}

export const FetchSiteContry = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllCountry}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}

export const FetchAllState = async () => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllState}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllSitemap = async (companyId:number) => {
  try {
    const response = await baseUrl.get(`${SiteEndpoints.getAllsiteMap}/${companyId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site Map:', error.message);
    throw error;
  }
};
export const UpdateSiteById = async (data: {
  siteId: string
  site: SiteUpdateDTOType
}) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(SiteUpdateSchema, data.site)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.put(
      `${SiteEndpoints.updateSite}/${data.siteId}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Site:', error.message)
    throw error
  }
}
export const DeleteSiteImage = async (data: {
  siteId: string
}) => {
  console.log(data)

  try {
    
    const response = await baseUrl.delete(
      `${SiteEndpoints.DeleteImage}/${data.siteId}`,
    
    )
    return response.data
  } catch (error: any) {
    console.error('Error updating Site:', error.message)
    throw error
  }
}

export const AddNewSite = async (data: { Site: SiteDTOType }) => {
  console.log(data)

  try {
    const parsedData = Validator.parse(SiteSaveSchema, data.Site)
    if (!parsedData.success) {
      throw new Error(parsedData.error)
    }
    const response = await baseUrl.post(
      `${SiteEndpoints.addSite}`,
      parsedData.data,
    )
    return response.data
  } catch (error: any) {
    console.error('Error adding Site:', error.message)
    throw error
  }
}
export const DeleteSiteById = async (data: { SiteId: string }) => {
  try {
    const response = await baseUrl.delete(
      `${SiteEndpoints.deleteSite}/${data.SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error deleting Site:', error.message)
    throw error
  }
}

export const siteServices = {
  FetchAllSites,
  FetchAllSectorType,
  FetchAllSiteType,
  FetchAllUnits,
  FetchAllTimeZone,
  FetchSiteContry,
  FetchAllState,
  AddNewSite,
  UpdateSiteById,
  DeleteSiteById,
  FetchSitebycustomerId,
  FetchAllSitemap
}