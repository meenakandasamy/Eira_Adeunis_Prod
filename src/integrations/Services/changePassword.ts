import { baseUrl } from './baseUrl';


export enum AlarmQuery {
  GET_CHNAGE_PASSWORD = 'getchangePassword',

}
const SiteDetailsEndpoints = {
     getchangePassword:import.meta.env.VITE_UPDATE_PASSWORD,
      getall:import.meta.env.VITE_CHANGE_PASSWORD,

};


export const UpdateChangepassword  = async (payload:any) => {
  try {
    const response = await baseUrl.put(
      `${SiteDetailsEndpoints.getchangePassword}/${payload.changepasswordId}`,
      payload.changepassword
    );
    return response.data;
  } catch (error: any) {
    throw error;
  }
};

export const AlarmService = {
 
UpdateChangepassword
};
