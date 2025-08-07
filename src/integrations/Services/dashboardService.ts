import { baseUrl ,Datacollection} from './baseUrl';

export enum DashboardQuery {
  GET_DASHBOARD_DETAILS = 'getDashboardDetails',
  GET_GLOBAL_SITE_DETAILS = 'getGlobalSiteDetails',
}

export enum SiteQuery {
  GET_SITE_LIST_MAP = 'getSiteListMap',
  VITE_GET_GLOBALSITEDETAILS = 'getGlobalSiteDetails',
}

const DASHBOARD_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DashboardEndpoints = {
  getDashboardData: import.meta.env.VITE_GET_DASHBOARD_DETAILS,
  getSiteListMap: import.meta.env.VITE_MAP_SITE_LIST_BY_USERID,
  getGlobalSiteDetails: import.meta.env.VITE_GET_GLOBALSITEDETAILS,
};

// ✅ Dashboard Data
export const FetchDashboardDetailsByUserId = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${DASHBOARD_BASE_URL}${DashboardEndpoints.getDashboardData}/${userId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching dashboard data:', error.message);
    throw error;
  }
};

// ✅ Site List for Map
export const FetchMapSiteListByUserId = async (userId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${DASHBOARD_BASE_URL}${DashboardEndpoints.getSiteListMap}/${userId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching site list for map:', error.message);
    throw error;
  }
};

export const FetchGlobalSiteDetails = async (payload:any) => {
  console.log(payload);
  
  try {
    const response = await Datacollection.post(
      `${DashboardEndpoints.getGlobalSiteDetails}`,
      payload.data
    );
  console.log( response.data);
  
    return response.data;
  } catch (error: any) {
    throw error;
  }
};
export const dashboardService = {
  FetchDashboardDetailsByUserId,
  FetchMapSiteListByUserId,
  FetchGlobalSiteDetails,
};
