import { baseUrl } from './baseUrl'
export enum commonQuery {
  GET_USER_BASE_SITE = 'getallsite',
  GET_ALL_CUSTOMER = 'getallCustomer',
  GET_ALL_STATUS = 'getallStatuslist',
  GET_EQUIPMENT_BY_SITE_ID = 'getEquipmentList',
  GET_ALL_USER = 'getalluser',
  GET_ALL_EQUIPMENT = 'getAllEquipmentlist',
}
enum commonEndpoints {
  getallsite = import.meta.env.VITE_SITE_LIST_BASE_USERID,
  getallCustomer = import.meta.env.VITE_CUSTOMER_LIST_BASE_COMPANYID,
  getallCustomerr = import.meta.env.VITE_CUSTOMER_FINDALLLIST_BASE_COMPANYID,
  getalluser = import.meta.env.VITE_USER_LIST_COMPANYID,
  getallStatuslist = import.meta.env.VITE_GET_ALL_STATUS_LIST,
  getEquipmentList = import.meta.env.VITE_EQUIPMENT_DROPDOWN,
  getAllEquipmentlist = import.meta.env.VITE_GETALL_EQUIPMENT_COMMOM,
}

export const FetchSiteList = async (Id: any) => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getallsite}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}

export const FetchAllEquipmentsBySiteId = async (siteId: string | number) => {
  try {
    const response = await baseUrl.get(
      `${commonEndpoints.getEquipmentList}/${siteId}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching equipment list:', error.message)
    throw error
  }
}
export const FetchStatusList = async () => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getallStatuslist}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllCustomerr = async (Id: string | number) => {
  try {
    const response = await baseUrl.get(
      `${commonEndpoints.getallCustomer}/${Id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchfindAllCustomer = async (Id: string | number) => {
  try {
    const response = await baseUrl.get(
      `${commonEndpoints.getallCustomerr}/${Id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllequipmentList = async (Id: any) => {
  try {
    const response = await baseUrl.get(
      `${commonEndpoints.getAllEquipmentlist}=${Id}`,
    )
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const FetchAllUser = async (Id: string | number) => {
  try {
    const response = await baseUrl.get(`${commonEndpoints.getalluser}/${Id}`)
    return response.data
  } catch (error: any) {
    console.error('Error fetching Sites:', error.message)
    throw error
  }
}
export const commonServices = {
  FetchSiteList,
  FetchAllCustomerr,
  FetchStatusList,
  FetchAllUser,
  FetchAllEquipmentsBySiteId,
  FetchAllequipmentList,
  FetchfindAllCustomer
}
