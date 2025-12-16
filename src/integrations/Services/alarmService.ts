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
  getAllUserdefine:import.meta.env.VITE_GET_ALL_ALARMS_SITEID,
   getActivealarms:import.meta.env.VITE_ACTIVE_ALARMS_GET,
     getUpdate:import.meta.env.VITE_ALARMS_ACKNOWLEDGE,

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

export const UpdateAcknowledge  = async (payload:any) => {
  console.log(payload);
  
  try {
    const response = await baseUrl.put(
      `${SiteDetailsEndpoints.getUpdate}=${payload.alertFlag}`,
      payload.error
    );
  console.log( response.data);
  
    return response.data;
  } catch (error: any) {
    throw error;
  }
};
export const FetchErrorListBySiteId = async (fromdate:any,todate:any,siteId:any ) => {
  try {
    const response = await baseUrl.get(`${SiteDetailsEndpoints.getAllSiteErrorList}=${fromdate}&toDate=${todate}&siteId=${siteId}`);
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



export const FetchAllActive = async ( fromdate:any,todate:any,siteId:any ) => {
  console.log(fromdate,todate,siteId,"siteId");
  
  try {
    const response = await baseUrl.get(
      `${SiteDetailsEndpoints.getActivealarms}=${fromdate}&toDate=${todate}&siteId=${siteId}`,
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
  FetchAllActive,
  UpdateAcknowledge
};
