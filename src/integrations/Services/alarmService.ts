import { baseUrl } from './baseUrl';

export enum AlarmQuery {
  GET_ALL_SITE_DETAILS = 'getAllSiteDetails',
  GET_ALL_SITE_ERROR_LIST = 'getAllSiteErrorList',
  GET_USEDEFINE_ALERT='getAllUserdefine',
  GET_ACTIVE_ALARMS='getActivealarms'
}

// API Endpoints
const SiteDetailsEndpoints = {
  getAllSiteDetails: import.meta.env.VITE_GET_ALL_sitedetails,
  getAllSiteErrorList: import.meta.env.VITE_GET_ALL_siteList_LIST, 
  getAllUserdefine:import.meta.env.VITE_USER_DEFINE_GETALL,
   getActivealarms:import.meta.env.VITE_ACTIVE_ALARMS_GET,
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

export const FetchErrorListBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(`${SiteDetailsEndpoints.getAllSiteErrorList}/${siteId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error fetching Error List by SiteId:', error.message);
    throw error;
  }
};
export const FetchAllUserDefine = async (SiteId: string | number,userId:string|number) => {
    console.log(userId,SiteId);
    
  try {
    const response = await baseUrl.get(
      `${SiteDetailsEndpoints.getAllUserdefine}=${SiteId}&userId=${userId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}

export const FetchAllActive = async ( ) => {

    
  try {
    const response = await baseUrl.get(
      `${SiteDetailsEndpoints.getActivealarms}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const AlarmService = {
  FetchAllSiteDetails,
  FetchErrorListBySiteId,
  FetchAllUserDefine,
  FetchAllActive
};
