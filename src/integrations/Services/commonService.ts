import { baseUrl } from './baseUrl';
export enum commonQuery {
  GET_USER_BASE_SITE = 'getallsite',
 
}
enum commonEndpoints {
  getallsite = import.meta.env.VITE_SITE_LIST_BASE_USERID,
 

}
const Id=2
// const FetchAllSitelist = async () => {
// const Id=2

//   try {
//     const response = await baseUrl.get(
//       `${commonEndpoints.getallsite}${Id}`,
//     );
//     return response.data;
//   } catch (error: any) {
//     console.error('Error fetching vendor common:', error.message);
//     throw error;
//   }
// };
export const FetchAllSites = async () => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getallsite}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const commonServices = {
FetchAllSites
};