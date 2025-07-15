import { baseUrl } from './baseUrl';

export enum DashboardQuery {
  GET_DASHBOARD_DETAILS = 'getDashboardDetails',
}

export enum SiteQuery {
  GET_SITE_LIST_MAP = 'getSiteListMap',
}

const DASHBOARD_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const DashboardEndpoints = {
  getDashboardData: import.meta.env.VITE_GET_DASHBOARD_DETAILS,
  getSiteListMap: import.meta.env.VITE_MAP_SITE_LIST_BY_USERID,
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

export const dashboardService = {
  FetchDashboardDetailsByUserId,
  FetchMapSiteListByUserId,
};
