import { baseUrl,Datacollect } from './baseUrl'

import { number } from 'zod'

export enum SiteoverviewQuery {
  GET_ALL_SITE_DETAILS = 'getAllSitedetails',
  GET_ALL_METER = 'getAllMeters',
  GET_ALL_STRING = 'getAllString',
  GET_ALL_INVERTER = 'getAllInverter',
  GET_ALL_EQUIPMENT = 'getEquipment',
  GET_ALL_SENSORS='getAllsensors',
  GET_INVERTER_STATUS='getIverterstatus'
}
enum SiteoverviewEndpoints {
  getAllSitedetails = import.meta.env.VITE_SITE_DETAILS,
  getIverterstatus=import.meta.env.VITE_INVERTER_STATUS,
  getAllInverter = import.meta.env.VITE_SITE_BASE_INVERTER,
  getAllString = import.meta.env.VITE_SITE_BASE_STRING,
   getAllsensors = import.meta.env.VITE_SITE_BASE_SENSORS,
  getEquipment = import.meta.env.VITE_EQUIPMENT_DROPDOWN,
  getAllMeters = import.meta.env.VITE_SITE_BASE_METER,
}

export const FetchAllInverter = async (SiteId: string | number,irradiation:string|number) => {
    console.log(irradiation,SiteId);
    
  try {
    const response = await baseUrl.get(
      `${SiteoverviewEndpoints.getAllInverter}/${SiteId}/${irradiation}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
// export const postAllInverterstatus = async (EquipmentId: any ) => {
//   try {
//     const response = await baseUrl.post(
//       `${SiteoverviewEndpoints.getIverterstatus}/${EquipmentId}`,
//     )
//     return response.data
//   } catch (error: any) {
//     throw error
//   }
// }

export const postAllInverterstatus = async (data: { status: any}) => {

  
  try {
   
    
    const response = await Datacollect.post(
      `${SiteoverviewEndpoints.getIverterstatus}`,
      data.status,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error adding Site:', error.message);
    throw error;
  }
};
export const FetchAllMeter = async (SiteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${SiteoverviewEndpoints.getAllMeters}/${SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const FetchAllSiteDetails = async (SiteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${SiteoverviewEndpoints.getAllSitedetails}/${SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const FetchAllString = async (SiteId: string | number) => {
  try {
    const response = await Datacollect.get(
      `${SiteoverviewEndpoints.getAllString}=${SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const FetchAllSensors = async (SiteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${SiteoverviewEndpoints.getAllsensors}/${SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}
export const FetchAllEquipement = async (SiteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${SiteoverviewEndpoints.getEquipment}/${SiteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Equipmentdetailss:', error.message)
    throw error
  }
}

export const SiteOverviewService = {
  FetchAllSiteDetails,
  FetchAllString,
  FetchAllMeter,
  FetchAllEquipement,
  FetchAllInverter,
  FetchAllSensors,
  postAllInverterstatus,

}
