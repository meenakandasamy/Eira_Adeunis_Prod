import { baseUrl } from './baseUrl';
export enum commonQuery {
  GET_USER_BASE_SITE = 'getallsite',
    GET_ALL_CUSTOMER = 'getallsite',
 
}
enum commonEndpoints {
  getallsite = import.meta.env.VITE_SITE_LIST_BASE_USERID,
    getallCustomer = import.meta.env.VITE_CUSTOMER_LIST_BASE_COMPANYID,
 

}

const Id = sessionStorage.getItem("customerId");

export const FetchAllSites = async () => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getallsite}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllCustomerr = async () => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getallCustomer}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const commonServices = {
FetchAllSites,
FetchAllCustomerr
};