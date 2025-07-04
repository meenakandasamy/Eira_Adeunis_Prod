import { baseUrl } from './baseUrl';
export enum dropdownQuery {
  GET_COUNTRY_BASE_STATE = 'getallstate',
 
}
enum dropdownEndpoints {
  getallstate = import.meta.env.VITE_COUNTRY_BASE_STATE,
 

}

const FetchAllState = async (vendorId: string | number) => {
  console.log(vendorId);
  
  try {
    const response = await baseUrl.get(
      `${dropdownEndpoints.getallstate}/${vendorId}`,
    );
    return response.data;
  } catch (error: any) {
    console.error('Error fetching vendor dropdown:', error.message);
    throw error;
  }
};
export const dropdownServices = {
  FetchAllState
};