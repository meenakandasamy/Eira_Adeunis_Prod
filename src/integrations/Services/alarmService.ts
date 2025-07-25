import { baseUrl } from './baseUrl';

export enum SiteDetailsQuery {
  GET_ALL_SITE_DETAILS = 'getAllSiteDetails',
  GET_ALL_SITE_ERROR_LIST = 'getAllSiteErrorList',
}

// API Endpoints
const SiteDetailsEndpoints = {
  getAllSiteDetails: import.meta.env.VITE_GET_ALL_sitedetails,  // /sitedetails/findSiteListByUserId
  getAllSiteErrorList: import.meta.env.VITE_GET_ALL_siteList_LIST, // /siteList/findErrorListBySiteId
};

// Fetch all Site Details by UserId
export const FetchAllSiteDetails = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(`${SiteDetailsEndpoints.getAllSiteDetails}/${userId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Site Details:', error.message);
    throw error;
  }
};

// Fetch all Error List by SiteId
export const FetchErrorListBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(`${SiteDetailsEndpoints.getAllSiteErrorList}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Error List by SiteId:', error.message);
    throw error;
  }
};

export const siteDetailsService = {
  FetchAllSiteDetails,
  FetchErrorListBySiteId,
};
